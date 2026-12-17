import { formatUnits, parseUnits } from 'viem'
import { TOKEN_DECIMALS } from '../config'

const groupThousands = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

/** 12500000000000000000000n -> "12.500" (format Indonesia, desimal dipotong, nol di belakang dibuang). */
export function fmtToken(wei: bigint, maxFrac = 2): string {
  const neg = wei < 0n
  const s = formatUnits(neg ? -wei : wei, TOKEN_DECIMALS)
  const [i, f = ''] = s.split('.')
  const frac = f.slice(0, maxFrac).replace(/0+$/, '')
  return `${neg ? '-' : ''}${groupThousands(i)}${frac ? `,${frac}` : ''}`
}

export const fmtBnb = (wei: bigint) => fmtToken(wei, 5)

/** Biaya jaringan sangat kecil (mis. 0,000005 tBNB): tampilkan sampai 8 desimal agar tidak terbaca 0. */
export const fmtFee = (wei: bigint) => fmtToken(wei, 8)

export function fmtInt(n: bigint | number): string {
  return groupThousands(BigInt(n).toString())
}

/** Ketikan pengguna -> tampilan rapi: hanya angka & satu koma, titik ribuan otomatis, maks 6 desimal. */
export function formatAmountInput(typed: string): string {
  // Keyboard angka di HP sering memakai titik untuk desimal. Titik di akhir ketikan tidak mungkin berasal dari
  // pemisah ribuan otomatis, jadi dianggap koma desimal (mis. "0." lalu "002" menjadi "0,002").
  const typedDec = typed.endsWith('.') && !typed.includes(',') ? `${typed.slice(0, -1)},` : typed
  const raw = typedDec.replace(/[^0-9,]/g, '')
  const comma = raw.indexOf(',')
  let int = comma >= 0 ? raw.slice(0, comma) : raw
  const dec = comma >= 0 ? raw.slice(comma + 1).replace(/,/g, '').slice(0, 6) : null
  int = int.replace(/^0+(?=\d)/, '')
  const intFmt = groupThousands(int)
  return dec !== null ? `${intFmt || '0'},${dec}` : intFmt
}

/** Tampilan input -> wei. Mengembalikan null bila kosong/tidak valid. */
export function parseAmountInput(display: string): bigint | null {
  const raw = display.replace(/\./g, '').replace(',', '.')
  if (!/^\d+(\.\d{0,18})?$/.test(raw)) return null
  try {
    return parseUnits(raw, TOKEN_DECIMALS)
  } catch {
    return null
  }
}

/** wei -> teks input (dipotong ke bawah, maks 6 desimal) untuk tombol "Maks". */
export function weiToInput(wei: bigint): string {
  const s = formatUnits(wei, TOKEN_DECIMALS)
  const [i, f = ''] = s.split('.')
  const frac = f.slice(0, 6).replace(/0+$/, '')
  return formatAmountInput(frac ? `${i},${frac}` : i)
}

export const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const dateTimeFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export const fmtDate = (sec: number) => dateFmt.format(new Date(sec * 1000))
export const fmtMonth = (sec: number) => monthFmt.format(new Date(sec * 1000))
export const fmtDateTime = (sec: number) => dateTimeFmt.format(new Date(sec * 1000)).replace('.', ':')

/** ID tampilan dari alamat dompet, mis. "TMP482913". Hanya label, bukan identitas resmi. */
export function tmpId(address: string): string {
  const n = (parseInt(address.slice(2, 10), 16) % 900_000) + 100_000
  return `TMP${n}`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'T'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/** Persentase perubahan dengan 2 desimal, format Indonesia. */
export function fmtPercent(from: bigint, to: bigint): { text: string; dir: 'up' | 'down' | 'flat' } {
  if (from === 0n) return { text: to === 0n ? '0%' : 'baru', dir: to === 0n ? 'flat' : 'up' }
  const bp = ((to - from) * 10_000n) / from // basis poin
  if (bp === 0n) return { text: '0%', dir: 'flat' }
  const abs = bp < 0n ? -bp : bp
  const text = `${bp > 0n ? '+' : '-'}${fmtInt(abs / 100n)},${(abs % 100n).toString().padStart(2, '0')}%`
  return { text, dir: bp > 0n ? 'up' : 'down' }
}
