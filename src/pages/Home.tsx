import { Bell, CalendarDays, ChevronRight, Coffee, Eye, EyeOff, Gamepad2, Gift, LayoutGrid, Music4, ShoppingBag, Ticket, Tv, UserCircle2, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArtLake, Coin, FlagMark, SuperAppLogo } from '../components/Art'
import { Page } from '../components/Layout'
import { NETWORK_NAME } from '../config'
import { fmtBnb, fmtDate, fmtToken } from '../lib/format'
import { chainNow } from '../lib/chain'
import { useWallet } from '../lib/wallet'

const services: { label: string; icon: ReactNode; to: string }[] = [
  { label: 'Kafe Rakyat', icon: <Coffee />, to: '/katalog/kafe' },
  { label: 'Konser & Event', icon: <Music4 />, to: '/katalog/event' },
  { label: 'Voucher Hiburan', icon: <Ticket />, to: '/katalog/voucher' },
  { label: 'TV Rakyat', icon: <Tv />, to: '/tv' },
  { label: 'Belanja & Merchant', icon: <ShoppingBag />, to: '/katalog/belanja' },
  { label: 'Tukar Poin', icon: <Gift />, to: '/reward' },
  { label: 'Game & Reward', icon: <Gamepad2 />, to: '/reward' },
  { label: 'Lainnya', icon: <LayoutGrid />, to: '/superapp' },
]

export default function Home() {
  const { snapshot, hideBalance, toggleHide, netError } = useWallet()
  const navigate = useNavigate()
  const now = chainNow(snapshot)
  const nextUnlock = snapshot?.locks.find((l) => !l.withdrawn)
  const unlockedCount = snapshot?.locks.filter((l) => !l.withdrawn && l.unlockAt <= now).length ?? 0
  const hidden = (s: string) => (hideBalance ? '••••••' : s)

  const header = (
    <div className="flex h-16 items-center justify-between px-4">
      <div className="flex items-center gap-2">
        <FlagMark className="h-10 w-10" />
        <div className="text-[17px] font-extrabold leading-[1.05] text-white drop-shadow-sm">
          Token
          <br />
          Merah Putih
        </div>
      </div>
      <div className="flex items-center gap-1 text-white">
        <button className="rounded-full p-2 active:bg-white/15" aria-label="Notifikasi" onClick={() => navigate('/aktivitas')}>
          <Bell size={23} />
        </button>
        <button className="rounded-full p-2 active:bg-white/15" aria-label="Profil" onClick={() => navigate('/profil')}>
          <UserCircle2 size={27} />
        </button>
      </div>
    </div>
  )

  return (
    <Page header={header} overlap={12}>
      {/* Kartu dompet */}
      <section className="relative -mt-1 overflow-hidden rounded-3xl bg-gradient-to-br from-merah-600 via-merah-700 to-merah-900 p-4 text-white shadow-[0_12px_30px_rgba(165,13,34,0.35)]">
        <svg className="pointer-events-none absolute -right-10 -top-6 h-40 w-72 opacity-25" viewBox="0 0 300 160" aria-hidden>
          <path d="M0 70c60-50 120 30 180-10s90-50 120-40v40c-30-10-60 0-120 40S60 70 0 110z" fill="#fff" />
        </svg>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2 text-[15px] font-bold">
            <Wallet size={18} /> Dompet TMP
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold ring-1 ring-white/25">
            {NETWORK_NAME}
            <span className={`h-2 w-2 rounded-full ${netError ? 'bg-amber-300' : 'bg-green-400'}`} />
          </span>
        </div>
        <div className="relative mt-3 flex items-center gap-3">
          <Coin className="h-14 w-14" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[30px] font-extrabold leading-tight tracking-tight">
              {snapshot ? hidden(`${fmtToken(snapshot.tmp)} TMP`) : '…'}
            </div>
            <div className="text-[13px] font-medium text-white/85">Token uji · tidak bernilai</div>
          </div>
          <button onClick={toggleHide} className="rounded-full p-2 text-white/90 active:bg-white/15" aria-label="Sembunyikan saldo">
            {hideBalance ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <div className="relative mt-4 grid grid-cols-2 gap-3 border-t border-white/20 pt-3">
          <div>
            <div className="text-[11px] text-white/80">Saldo tBNB (biaya gas)</div>
            <div className="text-[15px] font-bold">{snapshot ? hidden(fmtBnb(snapshot.bnb)) : '…'}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-white/80">Terkunci di staking</div>
            <div className="text-[15px] font-bold">{snapshot ? hidden(`${fmtToken(snapshot.staked)} TMP`) : '…'}</div>
          </div>
        </div>
      </section>

      {netError && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">{netError}</p>}

      {/* Token terkunci (pengganti "Pencairan Token" di mockup) */}
      <section className="card mt-4 flex items-center gap-3 p-3.5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-merah-50 text-merah-600">
          <CalendarDays size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs text-redup">{unlockedCount ? 'Token siap ditarik' : 'Buka kunci berikutnya'}</div>
          <div className="truncate text-[17px] font-extrabold">
            {nextUnlock ? fmtDate(nextUnlock.unlockAt) : 'Belum ada stake'}
          </div>
        </div>
        <Link to={snapshot?.locks.length ? '/terkunci' : '/stake'} className="btn-merah px-4 py-2">
          {snapshot?.locks.length ? 'Lihat' : 'Stake'}
        </Link>
      </section>

      {/* Layanan */}
      <section className="mt-5 grid grid-cols-4 gap-x-2 gap-y-4">
        {services.map((s) => (
          <Link key={s.label} to={s.to} className="flex flex-col items-center gap-1.5 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-merah-600 shadow-[0_4px_14px_rgba(140,10,27,0.10)] ring-1 ring-merah-100 [&>svg]:h-7 [&>svg]:w-7">
              {s.icon}
            </span>
            <span className="text-[11.5px] font-semibold leading-tight text-tinta">{s.label}</span>
          </Link>
        ))}
      </section>

      {/* Banner TV */}
      <Link to="/tv" className="relative mt-6 block overflow-hidden rounded-2xl bg-merah-800 shadow-[0_10px_26px_rgba(95,6,18,0.3)]">
        <ArtLake className="absolute inset-y-0 right-0 h-full w-[62%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-merah-800 via-merah-800/90 to-transparent" />
        <div className="relative flex items-center gap-3 p-4">
          <SuperAppLogo className="h-12 w-12 shrink-0" />
          <div className="min-w-0">
            <span className="mb-1 inline-block rounded bg-merah-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">● LIVE</span>
            <div className="text-[16px] font-extrabold text-white">TV Rakyat Sulut</div>
            <div className="text-xs text-white/80">Jaringan TV Rakyat</div>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-merah-700">
              Tonton Sekarang <ChevronRight size={14} />
            </span>
          </div>
        </div>
      </Link>
    </Page>
  )
}
