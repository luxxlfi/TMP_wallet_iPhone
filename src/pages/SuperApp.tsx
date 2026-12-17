import { ChevronRight, Coffee, Gamepad2, LayoutGrid, Music4, ShoppingBag, Ticket, Tv, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArtConcert, ArtPhone, SuperAppLogo } from '../components/Art'
import { Page, SectionTitle } from '../components/Layout'

const layanan: { label: string; sub: string; icon: ReactNode; to: string }[] = [
  { label: 'TMP Wallet', sub: 'Aset & Reward', icon: <Wallet />, to: '/' },
  { label: 'TV Rakyat', sub: 'Jaringan TV Daerah', icon: <Tv />, to: '/tv' },
  { label: 'Kafe Rakyat', sub: 'F&B & UMKM', icon: <Coffee />, to: '/katalog/kafe' },
  { label: 'Event & Konser', sub: 'Hiburan Nasional', icon: <Music4 />, to: '/katalog/event' },
  { label: 'Voucher', sub: 'Wisata & Hiburan', icon: <Ticket />, to: '/katalog/voucher' },
  { label: 'Belanja', sub: 'Toko Resmi', icon: <ShoppingBag />, to: '/katalog/belanja' },
  { label: 'Game & Poin', sub: 'Main & Dapatkan Poin', icon: <Gamepad2 />, to: '/reward' },
  { label: 'Lainnya', sub: 'Layanan Tambahan', icon: <LayoutGrid />, to: '/bantuan' },
]

export default function SuperApp() {
  const header = (
    <div className="flex h-24 items-center gap-3 px-5">
      <SuperAppLogo className="h-14 w-14 drop-shadow" />
      <div>
        <div className="text-[24px] font-extrabold leading-tight text-white">SuperApp</div>
        <div className="text-[13px] font-medium text-white/90">Ekosistem Digital Rakyat</div>
      </div>
    </div>
  )
  return (
    <Page header={header} overlap={30}>
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-merah-600 to-merah-900 p-5 text-white shadow-[0_10px_26px_rgba(95,6,18,0.3)]">
        <div className="max-w-[60%] text-[21px] font-extrabold leading-snug">Satu Akun, Banyak Manfaat untuk Rakyat</div>
        <ArtPhone className="absolute -bottom-3 right-2 h-36 w-28" />
      </section>
      <div className="mt-2 flex justify-center gap-1.5">
        <span className="h-1.5 w-4 rounded-full bg-merah-600" />
        <span className="h-1.5 w-1.5 rounded-full bg-garis" />
        <span className="h-1.5 w-1.5 rounded-full bg-garis" />
        <span className="h-1.5 w-1.5 rounded-full bg-garis" />
      </div>

      <SectionTitle>Layanan Terintegrasi</SectionTitle>
      <div className="grid grid-cols-4 gap-2">
        {layanan.map((l) => (
          <Link key={l.label} to={l.to} className="card flex flex-col items-center gap-1 px-1 py-3 text-center">
            <span className="text-merah-600 [&>svg]:h-7 [&>svg]:w-7">{l.icon}</span>
            <span className="text-[11.5px] font-bold leading-tight">{l.label}</span>
            <span className="text-[9.5px] leading-tight text-redup">{l.sub}</span>
          </Link>
        ))}
      </div>

      <SectionTitle>Program Unggulan</SectionTitle>
      <Link to="/katalog/event" className="card flex items-center gap-3 overflow-hidden p-2.5">
        <ArtConcert className="h-20 w-28 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-extrabold">Konser Musik Rakyat</div>
          <div className="text-xs text-redup">Tukar TMP (dibakar) atau poin untuk tiket. Contoh program.</div>
        </div>
        <ChevronRight className="text-redup" />
      </Link>
    </Page>
  )
}
