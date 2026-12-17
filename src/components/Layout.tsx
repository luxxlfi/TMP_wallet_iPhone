import { ArrowDownLeft, ArrowLeft, ArrowUpRight, BarChart3, CalendarClock, FileText, Home, Lock, User } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { goBack } from '../lib/back'
import { Coin } from './Art'
import { Sheet } from './Sheet'

type PageProps = {
  title?: string
  back?: boolean
  right?: ReactNode
  /** Header besar untuk Beranda (diisi sendiri lewat `header`). */
  header?: ReactNode
  /** Tinggi area merah di bawah judul yang ditumpangi kartu pertama. */
  overlap?: number
  nav?: boolean
  children: ReactNode
}

export function Page({ title, back, right, header, overlap = 56, nav = true, children }: PageProps) {
  const navigate = useNavigate()
  return (
    <div className="app-frame flex flex-col">
      <div className="header-flag pt-safe relative">
        {header ?? (
          <div className="flex h-14 items-center justify-between px-3">
            <div className="w-10">
              {back && (
                <button onClick={() => goBack(navigate)} className="rounded-full p-2 text-white active:bg-white/15" aria-label="Kembali">
                  <ArrowLeft size={22} />
                </button>
              )}
            </div>
            <h1 className="truncate text-center text-[19px] font-extrabold tracking-tight text-white drop-shadow-sm">{title}</h1>
            <div className="flex w-10 justify-end">{right}</div>
          </div>
        )}
        <div style={{ height: overlap }} />
      </div>
      <main className={`relative z-10 flex-1 rounded-t-[26px] bg-[#fbfbfc] px-4 pt-4 ${nav ? 'pb-28' : 'pb-8'}`} style={{ marginTop: -overlap + 20 }}>
        {children}
      </main>
      {nav && <BottomNav />}
    </div>
  )
}

function NavItem({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center gap-0.5 pt-2 text-[11px] font-semibold ${isActive ? 'text-merah-600' : 'text-redup'}`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  )
}

export function BottomNav() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const go = (to: string) => {
    setOpen(false)
    navigate(to)
  }
  return (
    <>
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] rounded-t-3xl bg-white shadow-[0_-6px_24px_rgba(0,0,0,0.08)]">
        <div className="relative flex h-16 items-stretch px-2">
          <NavItem to="/" icon={<Home size={22} />} label="Beranda" />
          <NavItem to="/aset" icon={<BarChart3 size={22} />} label="Aset" />
          <div className="flex flex-1 justify-center">
            <button
              onClick={() => setOpen(true)}
              aria-label="Aksi TMP"
              className="-mt-7 flex h-[66px] w-[66px] items-center justify-center rounded-full bg-gradient-to-b from-merah-500 to-merah-800 shadow-[0_8px_20px_rgba(200,16,46,0.45)] ring-[5px] ring-white active:scale-95"
            >
              <Coin className="h-[50px] w-[50px]" />
            </button>
          </div>
          <NavItem to="/aktivitas" icon={<FileText size={22} />} label="Aktivitas" />
          <NavItem to="/profil" icon={<User size={22} />} label="Profil" />
        </div>
      </nav>
      <Sheet open={open} onClose={() => setOpen(false)} title="Aksi TMP">
        <div className="grid grid-cols-2 gap-3">
          <ActionTile icon={<ArrowUpRight />} label="Kirim TMP" desc="Ke alamat penguji lain" onClick={() => go('/kirim')} />
          <ActionTile icon={<ArrowDownLeft />} label="Terima TMP" desc="Alamat & kode QR" onClick={() => go('/terima')} />
          <ActionTile icon={<Lock />} label="Stake TMP" desc="Naikkan tier akun" onClick={() => go('/stake')} />
          <ActionTile icon={<CalendarClock />} label="Token Terkunci" desc="Jadwal buka kunci" onClick={() => go('/terkunci')} />
        </div>
      </Sheet>
    </>
  )
}

function ActionTile({ icon, label, desc, onClick }: { icon: ReactNode; label: string; desc: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card-pink flex flex-col items-start gap-2 p-4 text-left active:scale-[0.98]">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-merah-600 shadow-sm">{icon}</span>
      <span className="text-[15px] font-bold text-tinta">{label}</span>
      <span className="-mt-1.5 text-xs text-redup">{desc}</span>
    </button>
  )
}

/** Judul bagian dengan tautan opsional di kanan. */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-6 flex items-center justify-between">
      <h2 className="text-[17px] font-extrabold tracking-tight text-tinta">{children}</h2>
      {action}
    </div>
  )
}

/** Pita peringatan kecil "token uji". */
export function TestnetNote({ className = '' }: { className?: string }) {
  return (
    <p className={`rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-amber-200 ${className}`}>
      Token uji coba di BSC Testnet: tidak memiliki nilai dan tidak dapat diperjualbelikan.
    </p>
  )
}
