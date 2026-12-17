/**
 * Jembatan ke fitur browser yang dipakai aplikasi: penyimpanan, papan klip, bagikan, dan buka tautan.
 * Semua memakai API web standar yang didukung Safari iPhone.
 */

/**
 * Awalan kunci localStorage. Dipertahankan dari versi sebelumnya agar dompet yang sudah dibuat
 * di perangkat penguji tetap terbaca setelah pembaruan.
 */
const PREFIX = 'CapacitorStorage.'

export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(PREFIX + key)
    } catch {
      return null
    }
  },
  set(key: string, value: string): void {
    localStorage.setItem(PREFIX + key, value)
  },
  remove(key: string): void {
    localStorage.removeItem(PREFIX + key)
  },
}

/** Salin teks ke papan klip. Butuh HTTPS (atau localhost). */
export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}

/** Baca teks dari papan klip. iPhone menampilkan tombol "Tempel" kecil untuk meminta izin. */
export async function readText(): Promise<string> {
  try {
    return await navigator.clipboard.readText()
  } catch {
    return ''
  }
}

/** Bagikan teks lewat lembar Bagikan sistem. Mengembalikan false bila tidak didukung, supaya pemanggil bisa menyalin saja. */
export async function shareText(title: string, text: string): Promise<boolean> {
  if (typeof navigator.share !== 'function') return false
  try {
    await navigator.share({ title, text })
    return true
  } catch {
    // Dibatalkan pengguna atau ditolak: tetap dianggap sudah ditangani.
    return true
  }
}

/** Buka tautan di tab baru. Dari aplikasi Layar Utama, iPhone membukanya di Safari. */
export function openUrl(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

/**
 * Pantau aplikasi aktif/di latar belakang. Memakai visibilitychange, yang di iPhone juga
 * terpicu saat aplikasi Layar Utama ditutup dan dibuka lagi.
 */
export function onAppActive(handler: (active: boolean) => void): () => void {
  const h = () => handler(document.visibilityState === 'visible')
  document.addEventListener('visibilitychange', h)
  return () => document.removeEventListener('visibilitychange', h)
}
