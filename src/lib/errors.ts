export function isRejected(error: unknown): boolean {
  const e = error as { code?: number; message?: string; shortMessage?: string; cause?: { code?: number } } | undefined
  const msg = `${e?.shortMessage ?? ''} ${e?.message ?? ''}`.toLowerCase()
  return e?.code === 4001 || e?.cause?.code === 4001 || msg.includes('user rejected') || msg.includes('user denied')
}

const KNOWN: Record<string, string> = {
  HandleTaken: 'That handle was just taken.',
  AlreadyHasHandle: 'This wallet already has a handle.',
  InvalidHandle: 'Handles are 3-20 characters: a-z, 0-9, underscore.',
  TipTooSmall: 'Minimum tip is $0.01.',
  SelfTip: "You can't tip yourself.",
  UnknownHandle: 'That handle does not exist.',
  TooLong: 'Text is too long.',
  NoHandle: 'Claim a handle first.',
}

export function parseError(error: unknown): string {
  const e = error as { message?: string; shortMessage?: string } | undefined
  const raw = `${e?.shortMessage ?? ''} ${e?.message ?? ''}`
  for (const [name, text] of Object.entries(KNOWN)) if (raw.includes(name)) return text
  const lower = raw.toLowerCase()
  if (lower.includes('insufficient funds') || lower.includes('exceeds balance')) return 'Not enough USDC for this and the network fee.'
  if (lower.includes('network') || lower.includes('timeout') || lower.includes('fetch')) return 'Network issue. Try again.'
  if (lower.includes('reverted')) return 'The transaction failed. Try again.'
  return 'Something went wrong. Try again.'
}
