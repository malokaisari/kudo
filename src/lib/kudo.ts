import { parseAbi, type Address } from 'viem'
import { arcTestnet } from 'viem/chains'
import { getUsdc, requireChain } from '@/onchain-facts'

export const CHAIN_ID = arcTestnet.id
export const CHAIN = requireChain(CHAIN_ID)
export const USDC_ADDRESS = (getUsdc(CHAIN_ID)?.address ?? '0x3600000000000000000000000000000000000000') as Address

const rawAddress = import.meta.env.VITE_KUDO_ADDRESS as string | undefined
export const KUDO_ADDRESS = (rawAddress && /^0x[0-9a-fA-F]{40}$/.test(rawAddress) ? rawAddress : undefined) as
  | Address
  | undefined
export const DEPLOY_BLOCK = BigInt((import.meta.env.VITE_KUDO_DEPLOY_BLOCK as string | undefined) ?? '0')

export const kudoAbi = parseAbi([
  'struct ProfileView { string handle; string name; string bio; address owner; uint8 theme; uint64 createdAt; uint256 received; uint256 tipCount; }',
  'function claim(string handle, string name, string bio, uint8 theme)',
  'function updateProfile(string name, string bio, uint8 theme)',
  'function tip(string handle, uint256 amount, string message)',
  'function isAvailable(string handle) view returns (bool)',
  'function profileByHandle(string handle) view returns (ProfileView)',
  'function profileByOwner(address owner) view returns (ProfileView)',
  'function top() view returns (ProfileView[])',
  'function latest(uint256 n) view returns (ProfileView[])',
  'function handleCount() view returns (uint256)',
  'function totalVolume() view returns (uint256)',
  'function totalTips() view returns (uint256)',
  'function sent(address) view returns (uint256)',
  'function MIN_TIP() view returns (uint256)',
  'event Claimed(bytes32 indexed key, address indexed owner, string handle)',
  'event Updated(bytes32 indexed key, address indexed owner)',
  'event Tipped(bytes32 indexed key, address indexed from, address indexed to, string handle, uint256 amount, string message)',
])

export interface Profile {
  handle: string
  name: string
  bio: string
  owner: Address
  theme: number
  createdAt: bigint
  received: bigint
  tipCount: bigint
}

export const ZERO = '0x0000000000000000000000000000000000000000'
export const exists = (p?: Profile | null): p is Profile => !!p && p.owner !== ZERO

export const HANDLE_RE = /^[a-z0-9_]{3,20}$/
export const normalizeHandle = (v: string) => v.trim().replace(/^@/, '').toLowerCase()
