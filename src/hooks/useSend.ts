import { useCallback } from 'react'
import { usePublicClient, useWriteContract } from 'wagmi'
import type { Hash } from 'viem'
import { CHAIN_ID } from '@/lib/kudo'

type WriteParams = Parameters<ReturnType<typeof useWriteContract>['writeContractAsync']>[0]

/** Sends a contract write on Arc and resolves once the receipt confirms. */
export function useSend() {
  const { writeContractAsync } = useWriteContract()
  const client = usePublicClient({ chainId: CHAIN_ID })

  return useCallback(
    async (params: WriteParams): Promise<Hash> => {
      const hash = await writeContractAsync({ ...params, chainId: CHAIN_ID })
      if (!client) throw new Error('network')
      const receipt = await client.waitForTransactionReceipt({ hash })
      if (receipt.status !== 'success') throw new Error('reverted')
      return hash
    },
    [writeContractAsync, client],
  )
}
