import { Info } from 'lucide-react'
import { Coin, FlagMark } from '../components/Art'
import { Page } from '../components/Layout'
import { TIER_NAMES } from '../config'
import { tmpId } from '../lib/format'
import { useWallet } from '../lib/wallet'

/** Warna kartu mengikuti tier akun (WP §6.6), tidak bisa dibeli. */
const TIER_CARD = [
  'from-merah-500 to-merah-800',
  'from-slate-500 to-slate-800',
  'from-amber-400 to-amber-700',
  'from-neutral-800 to-black',
]

export default function Card() {
  const { meta, snapshot } = useWallet()
  if (!meta) return null
  const tier = snapshot?.tier ?? 0
  return (
    <Page title="Kartu Keanggotaan" back overlap={44}>
      <div className={`relative aspect-[1.6] overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-xl ${TIER_CARD[tier]}`}>
        <svg className="absolute -right-8 -top-6 h-44 w-72 opacity-20" viewBox="0 0 300 160" aria-hidden>
          <path d="M0 70c60-50 120 30 180-10s90-50 120-40v40c-30-10-60 0-120 40S60 70 0 110z" fill="#fff" />
        </svg>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlagMark className="h-8 w-8" />
            <span className="text-[15px] font-extrabold">Kartu TMP</span>
          </div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">Tier {TIER_NAMES[tier]}</span>
        </div>
        <div className="relative mt-8 font-mono text-[17px] tracking-[0.18em]">{tmpId(meta.address).replace('TMP', 'TMP ')}</div>
        <div className="relative mt-4 flex items-end justify-between">
          <div>
            <div className="text-[10px] uppercase text-white/70">Nama</div>
            <div className="text-[15px] font-bold">{meta.name}</div>
          </div>
          <Coin className="h-12 w-12" />
        </div>
      </div>
      <section className="card mt-5 p-4 text-[13.5px] text-redup">
        <div className="mb-1.5 flex items-center gap-1.5 font-bold text-tinta">
          <Info size={16} className="text-merah-600" /> Tentang kartu
        </div>
        <p>Warna kartu mengikuti tier akun dan tidak bisa dibeli. Kartu fisik diterbitkan penerbit uang elektronik berizin dan saldonya selalu Rupiah.</p>
        <p className="mt-2">Fitur "isi kartu dari TMP" (TMP dibakar, saldo Rupiah bertambah) belum aktif di uji coba ini.</p>
      </section>
    </Page>
  )
}
