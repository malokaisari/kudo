import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAccount, useReadContract, useReadContracts, usePublicClient } from 'wagmi'
import { erc20Abi, keccak256, toBytes, type Address, type Hash, type Hex, type PublicClient } from 'viem'
import { CHAIN_ID, DEPLOY_BLOCK, HANDLE_RE, KUDO_ADDRESS, USDC_ADDRESS, exists, kudoAbi } from '@/lib/kudo'

const base = { address: KUDO_ADDRESS, abi: kudoAbi, chainId: CHAIN_ID } as const
const live = { refetchInterval: 6000 }

export function useStats() {
  const { data, isLoading } = useReadContracts({
    contracts: [
      { ...base, functionName: 'handleCount' },
      { ...base, functionName: 'totalVolume' },
      { ...base, functionName: 'totalTips' },
    ],
    query: { enabled: !!KUDO_ADDRESS, ...live },
  })
  return {
    isLoading,
    creators: data?.[0]?.result,
    volume: data?.[1]?.result,
    tips: data?.[2]?.result,
  }
}

export function useTop() {
  const { data, isLoading } = useReadContract({
    ...base,
    functionName: 'top',
    query: { enabled: !!KUDO_ADDRESS, ...live },
  })
  return { profiles: data, isLoading }
}

export function useLatest(n = 12) {
  const { data, isLoading } = useReadContract({
    ...base,
    functionName: 'latest',
    args: [BigInt(n)],
    query: { enabled: !!KUDO_ADDRESS, ...live },
  })
  return { profiles: data, isLoading }
}

export function useProfile(handle: string) {
  const valid = HANDLE_RE.test(handle)
  const { data, isLoading, refetch } = useReadContract({
    ...base,
    functionName: 'profileByHandle',
    args: [handle],
    query: { enabled: !!KUDO_ADDRESS && valid, ...live },
  })
  return { profile: exists(data) ? data : undefined, isLoading: valid && isLoading, refetch, valid }
}

export function useMyProfile() {
  const { address } = useAccount()
  const { data, isLoading, refetch } = useReadContract({
    ...base,
    functionName: 'profileByOwner',
    args: address ? [address] : undefined,
    query: { enabled: !!KUDO_ADDRESS && !!address, ...live },
  })
  return { profile: exists(data) ? data : undefined, isLoading: !!address && isLoading, refetch }
}

export function useAvailability(raw: string) {
  const [debounced, setDebounced] = useState(raw)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(raw), 280)
    return () => clearTimeout(t)
  }, [raw])
  const valid = HANDLE_RE.test(debounced)
  const { data, isFetching } = useReadContract({
    ...base,
    functionName: 'isAvailable',
    args: [debounced],
    query: { enabled: !!KUDO_ADDRESS && valid },
  })
  const pending = raw !== debounced || (valid && isFetching)
  return { available: valid ? data : undefined, pending, valid: HANDLE_RE.test(raw) }
}

export function useUsdc() {
  const { address } = useAccount()
  const balance = useReadContract({
    address: USDC_ADDRESS,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: CHAIN_ID,
    query: { enabled: !!address, refetchInterval: 8000 },
  })
  const allowance = useReadContract({
    address: USDC_ADDRESS,
    abi: erc20Abi,
    functionName: 'allowance',
    args: address && KUDO_ADDRESS ? [address, KUDO_ADDRESS] : undefined,
    chainId: CHAIN_ID,
    query: { enabled: !!address && !!KUDO_ADDRESS },
  })
  return {
    balance: balance.data,
    allowance: allowance.data,
    refetch: () => Promise.all([balance.refetch(), allowance.refetch()]),
  }
}

/* ---------- Tip history (event logs, scanned incrementally) ---------- */

export interface TipEvent {
  id: string
  handle: string
  from: Address
  to: Address
  amount: bigint
  message: string
  tx: Hash
  block: bigint
  index: number
  time?: number
}

// The Arc RPC rejects ranges of 10,000 blocks, so stay well under it.
const CHUNK = 5_000n
const PARALLEL = 6
const TIME_BATCH = 10
const TIME_LIMIT = 150

interface Scope {
  id: string
  args?: { key?: Hex; from?: Address }
  maxChunks: number
  enough: number
}

interface ScanState {
  events: Map<string, TipEvent>
  newest: bigint | null
}
const scans = new Map<string, ScanState>()
const blockTimes = new Map<bigint, number>()

async function scanRange(client: PublicClient, from: bigint, to: bigint, args: Scope['args'], depth = 0): Promise<TipEvent[]> {
  try {
    const logs = await client.getContractEvents({
      address: KUDO_ADDRESS,
      abi: kudoAbi,
      eventName: 'Tipped',
      args,
      fromBlock: from,
      toBlock: to,
    })
    return logs.map((l) => ({
      id: `${l.transactionHash}-${l.logIndex}`,
      handle: l.args.handle ?? '',
      from: l.args.from as Address,
      to: l.args.to as Address,
      amount: l.args.amount ?? 0n,
      message: l.args.message ?? '',
      tx: l.transactionHash,
      block: l.blockNumber,
      index: Number(l.logIndex),
    }))
  } catch (e) {
    // Provider refused the range: split it and retry instead of showing an empty feed.
    if (depth >= 4 || to - from < 200n) throw e
    const mid = from + (to - from) / 2n
    const left = await scanRange(client, from, mid, args, depth + 1)
    const right = await scanRange(client, mid + 1n, to, args, depth + 1)
    return [...left, ...right]
  }
}

async function fillTimes(client: PublicClient, events: TipEvent[]) {
  const blocks = Array.from(new Set(events.slice(0, TIME_LIMIT).map((e) => e.block))).filter((b) => !blockTimes.has(b))
  try {
    for (let i = 0; i < blocks.length; i += TIME_BATCH) {
      await Promise.all(
        blocks.slice(i, i + TIME_BATCH).map(async (blockNumber) => {
          const block = await client.getBlock({ blockNumber })
          blockTimes.set(blockNumber, Number(block.timestamp))
        }),
      )
    }
  } catch {
    // Times are cosmetic; keep going without them.
  }
  for (const e of events) e.time = blockTimes.get(e.block)
}

async function pollTips(client: PublicClient, scope: Scope): Promise<TipEvent[]> {
  const state: ScanState = scans.get(scope.id) ?? { events: new Map<string, TipEvent>(), newest: null }
  scans.set(scope.id, state)
  const head = await client.getBlockNumber()
  const add = (list: TipEvent[]) => list.forEach((e) => state.events.set(e.id, e))

  if (state.newest === null) {
    // First load: walk backwards from head to the deploy block, never from block 0.
    const ranges: Array<[bigint, bigint]> = []
    let to = head
    for (let i = 0; i < scope.maxChunks && to >= DEPLOY_BLOCK; i++) {
      const from = to - CHUNK + 1n > DEPLOY_BLOCK ? to - CHUNK + 1n : DEPLOY_BLOCK
      ranges.push([from, to])
      to = from - 1n
    }
    for (let i = 0; i < ranges.length && state.events.size < scope.enough; i += PARALLEL) {
      const batch = await Promise.all(ranges.slice(i, i + PARALLEL).map(([f, t]) => scanRange(client, f, t, scope.args)))
      batch.forEach(add)
    }
    state.newest = head
  } else if (head > state.newest) {
    let from = state.newest + 1n
    while (from <= head) {
      const to = from + CHUNK - 1n < head ? from + CHUNK - 1n : head
      add(await scanRange(client, from, to, scope.args))
      from = to + 1n
    }
    state.newest = head
  }

  const all: TipEvent[] = []
  state.events.forEach((e) => all.push(e))
  all.sort((a: TipEvent, b: TipEvent) => (a.block === b.block ? b.index - a.index : a.block > b.block ? -1 : 1))
  await fillTimes(client, all)
  return all
}

function useScopedTips(scope: Scope | undefined, want: number) {
  const client = usePublicClient({ chainId: CHAIN_ID })
  const q = useQuery({
    queryKey: ['tips', scope?.id],
    enabled: !!client && !!KUDO_ADDRESS && !!scope,
    refetchInterval: 5000,
    queryFn: () => pollTips(client as PublicClient, scope as Scope),
  })
  const all = q.data ?? []
  return { tips: all.slice(0, want), all, isLoading: q.isLoading }
}

/** Newest-first tips. Pass a handle for one creator, nothing for the whole app. */
export function useTips(handle?: string, want = 20) {
  // Global feed only needs fresh activity; one creator walks back to the deploy block.
  const scope: Scope = handle
    ? { id: `h:${handle}`, args: { key: keccak256(toBytes(handle)) }, maxChunks: 400, enough: 1000 }
    : { id: 'all', maxChunks: 40, enough: 100 }
  return useScopedTips(scope, want)
}

/** Tips sent by one wallet. Works for anyone, with or without a handle. */
export function useSentTips(address?: Address, want = 10) {
  const scope: Scope | undefined = address
    ? { id: `from:${address.toLowerCase()}`, args: { from: address }, maxChunks: 400, enough: 1000 }
    : undefined
  return useScopedTips(scope, want)
}

export interface Supporter {
  address: Address
  total: bigint
  count: number
}

export function topSupporters(events: TipEvent[], n = 5): Supporter[] {
  const m = new Map<string, Supporter>()
  for (const e of events) {
    const s = m.get(e.from) ?? { address: e.from, total: 0n, count: 0 }
    s.total += e.amount
    s.count += 1
    m.set(e.from, s)
  }
  const list: Supporter[] = []
  m.forEach((s) => list.push(s))
  list.sort((a, b) => (a.total === b.total ? 0 : a.total > b.total ? -1 : 1))
  return list.slice(0, n)
}

export interface Hot {
  handle: string
  total: bigint
  count: number
}

/** Creators with the most volume across the latest tips. */
export function trending(events: TipEvent[], n = 5): Hot[] {
  const m = new Map<string, Hot>()
  for (const e of events.slice(0, 150)) {
    const h = m.get(e.handle) ?? { handle: e.handle, total: 0n, count: 0 }
    h.total += e.amount
    h.count += 1
    m.set(e.handle, h)
  }
  const list: Hot[] = []
  m.forEach((h) => list.push(h))
  list.sort((a, b) => (a.total === b.total ? 0 : a.total > b.total ? -1 : 1))
  return list.slice(0, n)
}

/** Total a wallet has sent through Kudo. */
export function useSentTotal(address?: Address) {
  const { data } = useReadContract({
    ...base,
    functionName: 'sent',
    args: address ? [address] : undefined,
    query: { enabled: !!KUDO_ADDRESS && !!address, ...live },
  })
  return data
}

/** Creators ranked by volume since a unix time. Only tips with a known timestamp count. */
export function windowed(events: TipEvent[], sinceSec: number, n = 10): Hot[] {
  const m = new Map<string, Hot>()
  for (const e of events) {
    if (e.time === undefined || e.time < sinceSec) continue
    const h = m.get(e.handle) ?? { handle: e.handle, total: 0n, count: 0 }
    h.total += e.amount
    h.count += 1
    m.set(e.handle, h)
  }
  const list: Hot[] = []
  m.forEach((h) => list.push(h))
  list.sort((a, b) => (a.total === b.total ? 0 : a.total > b.total ? -1 : 1))
  return list.slice(0, n)
}
