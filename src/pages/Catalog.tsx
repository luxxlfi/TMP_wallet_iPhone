import { Flame } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { ArtCafe, ArtConcert, ArtMarket, ArtPark } from '../components/Art'
import { Page } from '../components/Layout'
import { InfoSheet } from '../components/Sheet'

type Item = { title: string; desc: string; tmp: string; art: ReactNode }

const CATALOG: Record<string, { title: string; items: Item[] }> = {
  kafe: {
    title: 'Kafe Rakyat',
    items: [
      { title: 'Voucher Kopi Susu', desc: 'Kafe Rakyat mitra', tmp: '50', art: <ArtCafe className="h-full w-full" /> },
      { title: 'Paket Sarapan UMKM', desc: 'Warung mitra terdaftar', tmp: '120', art: <ArtMarket className="h-full w-full" /> },
    ],
  },
  event: {
    title: 'Konser & Event',
    items: [
      { title: 'Tiket Konser Musik Rakyat', desc: 'Kategori Festival (contoh)', tmp: '500', art: <ArtConcert className="h-full w-full" /> },
      { title: 'Tiket Pentas Budaya', desc: 'Panggung seni daerah (contoh)', tmp: '200', art: <ArtConcert className="h-full w-full" /> },
    ],
  },
  voucher: {
    title: 'Voucher Hiburan',
    items: [
      { title: 'Voucher Taman Hiburan', desc: 'Tiket masuk 1 orang (contoh)', tmp: '2.000', art: <ArtPark className="h-full w-full" /> },
      { title: 'Voucher Wisata Pantai', desc: 'Tiket masuk 1 orang (contoh)', tmp: '1.500', art: <ArtPark className="h-full w-full" /> },
    ],
  },
  belanja: {
    title: 'Belanja & Merchant',
    items: [
      { title: 'Diskon Toko Resmi', desc: 'Potongan belanja mitra (contoh)', tmp: '300', art: <ArtMarket className="h-full w-full" /> },
      { title: 'Isi Kartu TMP', desc: 'TMP dibakar, saldo Rupiah kartu bertambah', tmp: '—', art: <ArtMarket className="h-full w-full" /> },
    ],
  },
}

export default function Catalog() {
  const { kategori = 'kafe' } = useParams()
  const cat = CATALOG[kategori] ?? CATALOG.kafe
  const [info, setInfo] = useState(false)
  return (
    <Page title={cat.title} back overlap={44}>
      <p className="mb-3 rounded-xl bg-merah-50 px-3 py-2 text-[12.5px] text-merah-800 ring-1 ring-merah-100">
        TMP bukan alat pembayaran. Benefit didapat dengan <b>menukar</b> TMP yang lalu <b>dibakar</b>; mitra menerima Rupiah.
      </p>
      <ul className="space-y-3">
        {cat.items.map((it) => (
          <li key={it.title} className="card flex items-center gap-3 p-2.5">
            <span className="h-[74px] w-[100px] shrink-0 overflow-hidden rounded-xl">{it.art}</span>
            <div className="min-w-0 flex-1">
              <div className="text-[14.5px] font-extrabold leading-snug">{it.title}</div>
              <div className="text-xs text-redup">{it.desc}</div>
              <div className="mt-1 text-[13px] font-bold text-merah-600">{it.tmp === '—' ? 'Sesuai kuota' : `Tukar ${it.tmp} TMP`}</div>
            </div>
            <button className="btn-merah rounded-lg px-3 py-1.5 text-[13px]" onClick={() => setInfo(true)}>
              <Flame size={14} /> Tukar
            </button>
          </li>
        ))}
      </ul>
      <InfoSheet open={info} onClose={() => setInfo(false)} title="Penukaran benefit">
        <p>Penukaran memakai kontrak RedeemBurn: TMP Anda dibakar permanen dan mitra menerima Rupiah dari PT.</p>
        <p>Setiap penukaran membutuhkan penawaran bertanda tangan dari server TMP. Server itu belum aktif di uji coba tahap ini.</p>
        <p className="font-semibold text-tinta">Fitur tukar aktif di tahap berikutnya. Item dan angka di halaman ini masih contoh.</p>
      </InfoSheet>
    </Page>
  )
}
