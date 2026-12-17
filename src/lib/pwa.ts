/**
 * Pembantu untuk versi web di iPhone (PWA).
 * Safari menghapus data situs yang tidak dibuka 7 hari, dan penyimpanan tab Safari terpisah dari
 * aplikasi yang dipasang di Layar Utama. Jadi dompet sebaiknya dibuat setelah aplikasi dipasang.
 */
type NavStandalone = Navigator & { standalone?: boolean }

/** iPhone atau iPad (iPadOS menyamar sebagai Mac, jadi cek layar sentuh juga). */
export function isIos(): boolean {
  const ua = navigator.userAgent
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

/** Dibuka dari ikon Layar Utama (mode layar penuh), bukan dari tab browser. */
export function isStandalone(): boolean {
  return (navigator as NavStandalone).standalone === true || window.matchMedia('(display-mode: standalone)').matches
}

/** iPhone yang masih membuka lewat tab Safari: ajak pasang ke Layar Utama dulu. */
export const needsInstallHint = () => isIos() && !isStandalone()

/** Minta browser agar data situs (dompet terenkripsi) tidak dihapus otomatis. Aman diabaikan bila tidak didukung. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}
