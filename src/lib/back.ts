import { useEffect, useRef } from 'react'
import type { NavigateFunction } from 'react-router-dom'

/**
 * Tumpukan penangan tombol "kembali" Android. Penangan yang terakhir didaftarkan
 * (mis. panel bawah yang sedang terbuka) mendapat giliran pertama.
 */
type Handler = () => void
const stack: Handler[] = []

export function runBackHandlers(): boolean {
  const top = stack[stack.length - 1]
  if (!top) return false
  top()
  return true
}

/** Daftarkan penangan tombol kembali selama `active` bernilai true. */
export function useBackHandler(active: boolean, handler: Handler) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    if (!active) return
    const h: Handler = () => ref.current()
    stack.push(h)
    return () => {
      const i = stack.lastIndexOf(h)
      if (i >= 0) stack.splice(i, 1)
    }
  }, [active])
}

/** Kembali ke halaman sebelumnya; bila tidak ada riwayat, ke Beranda. */
export function goBack(navigate: NavigateFunction) {
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  if (idx > 0) navigate(-1)
  else navigate('/', { replace: true })
}
