import { useEffect, useState } from 'react'
import { buildShareLink } from '@/lib/share'

/** Resolves the share-safe link once, so Copy/Share stay instant. */
export function useShareLink(path: string) {
  const [link, setLink] = useState<string>()
  useEffect(() => {
    let live = true
    void buildShareLink(path).then((l) => live && setLink(l))
    return () => {
      live = false
    }
  }, [path])
  return link
}
