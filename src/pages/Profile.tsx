import { ChevronRight, CircleHelp, CreditCard, Crown, Gift, History, Info, LogOut, Network, Settings, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Page } from '../components/Layout'
import { NETWORK_NAME, TIER_NAMES } from '../config'
import { initials, tmpId } from '../lib/format'
import { useWallet } from '../lib/wallet'

function Row({ icon, label, to, right }: { icon: ReactNode; label: string; to: string; right?: ReactNode }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-1 py-3.5 active:bg-merah-50">
      <span className="text-tinta [&>svg]:h-[22px] [&>svg]:w-[22px]">{icon}</span>
      <span className="flex-1 text-[15px] font-semibold">{label}</span>
      {right}
      <ChevronRight size={18} className="text-redup" />
    </Link>
  )
}

export default function Profile() {
  const { meta, snapshot, netError, lock } = useWallet()
  const navigate = useNavigate()
  if (!meta) return null
  const tier = snapshot?.tier ?? 0

  const header = (
    <div className="px-4 pb-2">
      <div className="flex h-14 items-center justify-between">
        <span className="w-10" />
        <h1 className="text-[19px] font-extrabold text-white">Profil Saya</h1>
        <button onClick={() => navigate('/keamanan')} className="rounded-full p-2 text-white active:bg-white/15" aria-label="Pengaturan">
          <Settings size={22} />
        </button>
      </div>
      <div className="flex items-center gap-4 py-2">
        <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white to-merah-100 text-2xl font-extrabold text-merah-700 ring-4 ring-white/70">
          {initials(meta.name)}
        </div>
        <div className="min-w-0">
          <div className="truncate text-[20px] font-extrabold leading-tight text-white">{meta.name}</div>
          <div className="text-[13px] font-medium text-white/90">ID TMP: {tmpId(meta.address)}</div>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold text-amber-950">
            <Crown size={14} /> Tier {TIER_NAMES[tier]}
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <Page header={header} overlap={26}>
      <section className="card divide-y divide-garis px-4 py-1">
        <Row icon={<ShieldCheck />} label="Akun & Keamanan" to="/keamanan" />
        <Row
          icon={<Network />}
          label={`Jaringan ${NETWORK_NAME}`}
          to="/tentang"
          right={<span className={`h-2.5 w-2.5 rounded-full ${netError ? 'bg-amber-400' : 'bg-hijau'}`} />}
        />
        <Row icon={<CreditCard />} label="Kartu Keanggotaan TMP" to="/kartu" />
        <Row icon={<History />} label="Riwayat Aktivitas" to="/aktivitas" />
        <Row icon={<Gift />} label="Reward & Poin" to="/reward" />
        <Row icon={<CircleHelp />} label="Pusat Bantuan" to="/bantuan" />
        <Row icon={<Info />} label="Tentang TMP" to="/tentang" />
      </section>

      <button onClick={lock} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-merah-50 py-3.5 text-[15px] font-bold text-merah-600 ring-1 ring-merah-100">
        <LogOut size={18} /> Keluar (kunci aplikasi)
      </button>
    </Page>
  )
}
