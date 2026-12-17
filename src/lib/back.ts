import type { NavigateFunction } from 'react-router-dom'

/** Kembali ke halaman sebelumnya; bila tidak ada riwayat (mis. dibuka langsung dari ikon), ke Beranda. */
export function goBack(navigate: NavigateFunction) {
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  if (idx > 0) navigate(-1)
  else navigate('/', { replace: true })
}
