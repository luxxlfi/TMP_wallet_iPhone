import { BadgeCheck, Compass, Maximize, Newspaper, Play, Radio, RadioTower, SkipForward, Tv as TvIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { ArtCulture, ArtLake, ArtMarket } from '../components/Art'
import { Page, SectionTitle } from '../components/Layout'
import { InfoSheet } from '../components/Sheet'

const tabs: { label: string; icon: ReactNode }[] = [
  { label: 'Live TV', icon: <Radio /> },
  { label: 'Berita', icon: <Newspaper /> },
  { label: 'Program', icon: <TvIcon /> },
  { label: 'Jelajah Daerah', icon: <Compass /> },
]

const programs = [
  { title: 'Potensi Ekonomi Daerah', meta: 'Episode 12 • 24:16', art: <ArtLake className="h-full w-full" /> },
  { title: 'UMKM Naik Kelas Bersama Rakyat', meta: 'Episode 11 • 18:09', art: <ArtMarket className="h-full w-full" /> },
  { title: 'Ragam Budaya Nusantara', meta: 'Episode 7 • 21:40', art: <ArtCulture className="h-full w-full" /> },
]

export default function Tv() {
  const [tab, setTab] = useState(0)
  const [info, setInfo] = useState(false)
  const header = (
    <div className="flex h-16 flex-col items-center justify-center">
      <div className="flex items-center gap-1.5 text-[19px] font-extrabold text-white">
        TV Rakyat Sulut <BadgeCheck size={18} />
      </div>
      <div className="text-xs text-white/85">Jaringan TV Rakyat</div>
    </div>
  )
  return (
    <Page header={header} overlap={36}>
      <button onClick={() => setInfo(true)} className="relative block aspect-video w-full overflow-hidden rounded-2xl shadow-lg">
        <ArtLake className="h-full w-full" />
        <span className="absolute left-3 top-3 rounded bg-merah-600 px-2 py-0.5 text-[11px] font-extrabold text-white">● LIVE</span>
        <span className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur">
          <Play size={34} className="ml-1" fill="currentColor" />
        </span>
        <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/60 to-transparent px-3 py-2 text-xs font-semibold text-white">
          <SkipForward size={16} /> <span className="text-merah-300">● PRATINJAU</span>
          <span className="flex-1" />
          <Maximize size={16} />
        </span>
      </button>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            onClick={() => setTab(i)}
            className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-[11.5px] font-bold ${tab === i ? 'bg-gradient-to-b from-merah-500 to-merah-700 text-white shadow-md' : 'card text-tinta'}`}
          >
            <span className="[&>svg]:h-6 [&>svg]:w-6">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      <SectionTitle action={<span className="text-[13px] font-bold text-merah-600">Lihat Semua ›</span>}>Program Pilihan</SectionTitle>
      <ul className="space-y-3">
        {programs.map((p) => (
          <li key={p.title}>
            <button onClick={() => setInfo(true)} className="card flex w-full items-center gap-3 p-2.5 text-left">
              <span className="h-[70px] w-[110px] shrink-0 overflow-hidden rounded-xl">{p.art}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-extrabold leading-snug">{p.title}</span>
                <span className="block text-xs text-redup">{p.meta}</span>
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-merah-50 text-merah-600">
                <Play size={15} fill="currentColor" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-merah-600 to-merah-800 p-4 text-white shadow-[0_10px_26px_rgba(95,6,18,0.3)]">
        <RadioTower size={34} />
        <div>
          <div className="text-[17px] font-extrabold">Jaringan TV Rakyat</div>
          <div className="text-[13px] text-white/90">Hadir di Seluruh Indonesia</div>
        </div>
      </div>

      <InfoSheet open={info} onClose={() => setInfo(false)} title="Siaran TV Rakyat">
        <p>Pemutar video belum tersambung di aplikasi uji coba ini. Halaman ini menampilkan tata letak saja.</p>
        <p>Di produk akhir, skor atensi dihitung saat Anda menonton dengan aplikasi aktif di layar, lalu menjadi dasar pembagian reward dari pool per periode.</p>
      </InfoSheet>
    </Page>
  )
}
