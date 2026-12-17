import { ArrowDownLeft, ArrowUpRight, Award, ChevronRight, ExternalLink, Flame, Fuel, Gift, Lock, LockOpen, RefreshCw, Send, Sparkles } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Page } from '../components/Layout'
import { openExplorer } from '../components/TxStatus'
import { CONTRACTS, DURATIONS } from '../config'
import { isIncoming, kindLabel, type ActItem, type ActKind } from '../lib/activity'
import { fmtDateTime, fmtFee, fmtToken, shortAddr } from '../lib/format'
import { useWallet } from '../lib/wallet'

type Tab = 'semua' | 'transaksi' | 'stake' | 'reward'
const TABS: { id: Tab; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'transaksi', label: 'Transaksi' },
  { id: 'stake', label: 'Stake' },
  { id: 'reward', label: 'Reward' },
]

const inTab = (tab: Tab, k: ActKind) =>
  tab === 'semua' ||
  (tab === 'transaksi' && ['in', 'out', 'outBnb', 'master', 'burn', 'redeem', 'card'].includes(k)) ||
  (tab === 'stake' && (k === 'stake' || k === 'unstake')) ||
  (tab === 'reward' && (k === 'reward' || k === 'airdrop'))

const tile: Record<ActKind, { icon: ReactNode; cls: string }> = {
  in: { icon: <ArrowDownLeft />, cls: 'from-emerald-500 to-emerald-700' },
  master: { icon: <Gift />, cls: 'from-merah-500 to-merah-800' },
  out: { icon: <Send />, cls: 'from-slate-600 to-slate-800' },
  outBnb: { icon: <Fuel />, cls: 'from-amber-400 to-amber-600' },
  stake: { icon: <Lock />, cls: 'from-amber-500 to-orange-700' },
  unstake: { icon: <LockOpen />, cls: 'from-sky-500 to-sky-700' },
  reward: { icon: <Award />, cls: 'from-violet-500 to-violet-800' },
  airdrop: { icon: <Sparkles />, cls: 'from-fuchsia-500 to-fuchsia-800' },
  burn: { icon: <Flame />, cls: 'from-orange-500 to-red-700' },
  redeem: { icon: <Flame />, cls: 'from-orange-500 to-red-700' },
  card: { icon: <ArrowUpRight />, cls: 'from-orange-500 to-red-700' },
}

function subtitle(it: ActItem): string {
  switch (it.kind) {
    case 'in':
      return `Dari ${shortAddr(it.counterparty)}`
    case 'out':
      return `Ke ${shortAddr(it.counterparty)}`
    case 'outBnb':
      return `Ke ${shortAddr(it.counterparty)} · untuk biaya gas`
    case 'stake':
      return it.durationId !== undefined ? `Dikunci ${DURATIONS[it.durationId]?.label} di kontrak staking` : 'Dikunci di kontrak staking'
    case 'unstake':
      return 'Masa kunci selesai, kembali ke dompet'
    case 'master':
      return 'Pembagian token uji untuk penguji'
    default:
      return shortAddr(it.counterparty)
  }
}

export default function Activity() {
  const { activity, scan, refresh, meta } = useWallet()
  const [tab, setTab] = useState<Tab>('semua')
  const [limit, setLimit] = useState(20)
  const list = useMemo(() => activity.filter((a) => inTab(tab, a.kind)), [activity, tab])

  return (
    <Page
      title="Aktivitas TMP"
      back
      overlap={44}
      right={
        <button onClick={() => void refresh()} className="rounded-full p-2 text-white active:bg-white/15" aria-label="Muat ulang">
          <RefreshCw size={20} className={scan.active ? 'animate-spin' : ''} />
        </button>
      }
    >
      <div className="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`pill shrink-0 ${tab === t.id ? 'bg-merah-600 text-white shadow' : 'bg-white text-tinta ring-1 ring-garis'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {scan.active && (
        <p className="mb-3 text-xs text-redup">
          Memuat riwayat dari testnet{scan.total ? ` (${Math.round((scan.done / scan.total) * 100)}%)` : ''}…
        </p>
      )}
      {scan.incomplete && !scan.active && (
        <div className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">
          Sebagian riwayat lama belum termuat karena server publik testnet tidak selalu menyimpan riwayat lama. Saldo dan stake tetap akurat,
          dan aplikasi mencoba lagi otomatis.
          {meta && (
            <button
              onClick={() => openExplorer(`/token/${CONTRACTS.token}?a=${meta.address}`)}
              className="mt-1 flex items-center gap-1 font-bold text-amber-900 underline"
            >
              Lihat riwayat lengkap di BscScan <ExternalLink size={13} />
            </button>
          )}
        </div>
      )}

      {list.length === 0 && scan.active ? (
        <div className="card mt-6 p-6 text-center text-sm text-redup">Sedang memuat riwayat transaksi…</div>
      ) : list.length === 0 ? (
        <div className="card mt-6 p-6 text-center">
          <p className="font-bold">Belum ada aktivitas</p>
          <p className="mt-1 text-sm text-redup">Minta token uji ke admin dengan membagikan alamat dompet Anda (menu Terima).</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.slice(0, limit).map((it) => {
            const t = tile[it.kind]
            const plus = isIncoming(it.kind)
            return (
              <li key={it.id}>
                <button onClick={() => openExplorer(`/tx/${it.hash}`)} className="card flex w-full items-center gap-3 p-3 text-left active:scale-[0.99]">
                  <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white ${t.cls}`}>
                    {t.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-bold">{kindLabel(it)}</span>
                    <span className="block truncate text-xs text-redup">{subtitle(it)}</span>
                    <span className="mt-0.5 block text-[11px] text-redup">
                      {it.status === 'pending' ? 'Menunggu konfirmasi…' : it.status === 'failed' ? 'Gagal' : fmtDateTime(it.time)}
                    </span>
                  </span>
                  <span className={`shrink-0 text-right text-[14px] font-extrabold ${it.status === 'failed' ? 'text-redup line-through' : plus ? 'text-hijau' : 'text-merah-600'}`}>
                    {it.kind === 'stake' || it.kind === 'unstake' ? '' : plus ? '+ ' : '- '}
                    {it.kind === 'outBnb' ? `${fmtFee(BigInt(it.amount))} tBNB` : `${fmtToken(BigInt(it.amount))} TMP`}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {list.length > limit && (
        <button onClick={() => setLimit((l) => l + 20)} className="mt-4 flex w-full items-center justify-center gap-1 rounded-2xl bg-merah-50 py-3.5 text-sm font-bold text-merah-600">
          Lihat Aktivitas Lainnya <ChevronRight size={16} />
        </button>
      )}
    </Page>
  )
}
