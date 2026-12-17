import { ArrowDown, ArrowUp, Crown, Info, Minus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Coin } from '../components/Art'
import { Page } from '../components/Layout'
import { TIER_NAMES } from '../config'
import { signedDelta } from '../lib/activity'
import { fmtInt, fmtPercent, fmtToken } from '../lib/format'
import { chainNow } from '../lib/chain'
import { useWallet } from '../lib/wallet'

const PERIODS = [
  { id: '24j', label: '24 Jam', sec: 24 * 3600 },
  { id: '7h', label: '7 Hari', sec: 7 * 86400 },
  { id: '30h', label: '30 Hari', sec: 30 * 86400 },
  { id: '1t', label: '1 Tahun', sec: 365 * 86400 },
] as const


export default function Assets() {
  const { snapshot, activity } = useWallet()
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(PERIODS[0])
  const total = snapshot ? snapshot.tmp + snapshot.staked : 0n

  const series = useMemo(() => {
    const now = Math.floor(chainNow(snapshot))
    const start = now - period.sec
    const confirmed = activity.filter((a) => a.status === 'confirmed').sort((a, b) => b.time - a.time)
    const points: { t: number; v: bigint }[] = [{ t: now, v: total }]
    let bal = total
    let volume = 0n
    for (const it of confirmed) {
      if (it.time < start) break
      points.push({ t: it.time, v: bal })
      const d = signedDelta(it)
      bal -= d
      points.push({ t: it.time - 1, v: bal })
      if (it.kind !== 'stake' && it.kind !== 'unstake') volume += BigInt(it.amount)
    }
    points.push({ t: start, v: bal })
    points.reverse()
    const values = points.map((p) => p.v)
    const max = values.reduce((a, b) => (b > a ? b : a), 0n)
    const min = values.reduce((a, b) => (b < a ? b : a), values[0] ?? 0n)
    return { points, start, now, max, min, volume, first: bal }
  }, [activity, total, period, snapshot])

  const change = fmtPercent(series.first, total)

  // Koordinat grafik (SVG 320x130)
  const W = 320
  const H = 130
  const span = series.max - series.min
  const toX = (t: number) => ((t - series.start) / (series.now - series.start)) * W
  const toY = (v: bigint) => {
    if (span === 0n) return H * 0.55
    return 12 + (H - 24) * (1 - Number(((v - series.min) * 1000n) / span) / 1000)
  }
  const line = series.points.map((p, i) => `${i ? 'L' : 'M'}${toX(p.t).toFixed(1)},${toY(p.v).toFixed(1)}`).join(' ')
  const area = `${line} L${W},${H} L0,${H} Z`
  const last = series.points[series.points.length - 1]

  const tier = snapshot?.tier ?? 0
  const nextThreshold = snapshot && tier < 3 ? snapshot.thresholds[tier] : null
  const points = snapshot?.tierPoints ?? 0n
  const progress = nextThreshold ? Math.min(100, Number((points * 100n) / nextThreshold)) : 100

  return (
    <Page title="Aset Saya" overlap={44}>
      <section className="card p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-redup">Total Aset TMP</div>
            <div className="truncate text-[28px] font-extrabold leading-tight tracking-tight">{snapshot ? fmtToken(total) : '…'} TMP</div>
            <div className={`mt-0.5 flex items-center gap-1 text-[13px] font-bold ${change.dir === 'up' ? 'text-hijau' : change.dir === 'down' ? 'text-merah-600' : 'text-redup'}`}>
              {change.dir === 'up' ? <ArrowUp size={14} /> : change.dir === 'down' ? <ArrowDown size={14} /> : <Minus size={14} />}
              {change.text} <span className="font-medium text-redup">({period.label})</span>
            </div>
          </div>
          <Coin className="h-16 w-16 shrink-0" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="card-pink p-3">
            <div className="text-xs text-redup">Tersedia</div>
            <div className="truncate text-[16px] font-extrabold">{snapshot ? fmtToken(snapshot.tmp) : '…'} TMP</div>
          </div>
          <div className="card-pink p-3">
            <div className="text-xs text-redup">Terkunci (stake)</div>
            <div className="truncate text-[16px] font-extrabold">{snapshot ? fmtToken(snapshot.staked) : '…'} TMP</div>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p)}
              className={`flex-1 rounded-full py-1.5 text-[12.5px] font-bold ${period.id === p.id ? 'bg-merah-600 text-white' : 'bg-garis/70 text-tinta'}`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-36 w-full" preserveAspectRatio="none" aria-label="Grafik saldo TMP">
          <defs>
            <linearGradient id="as-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#22c55e" stopOpacity=".35" />
              <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="#eeeef2" strokeDasharray="3 4" />
          ))}
          <path d={area} fill="url(#as-area)" />
          <path d={line} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {last && <circle cx={toX(last.t)} cy={toY(last.v)} r="4.5" fill="#16a34a" stroke="#fff" strokeWidth="2" />}
        </svg>

        <div className="mt-2 grid grid-cols-3 gap-2 border-t border-garis pt-3 text-center">
          <div>
            <div className="text-[11px] text-redup">Tertinggi</div>
            <div className="truncate text-[13.5px] font-extrabold">{fmtToken(series.max, 0)}</div>
          </div>
          <div>
            <div className="text-[11px] text-redup">Terendah</div>
            <div className="truncate text-[13.5px] font-extrabold">{fmtToken(series.min, 0)}</div>
          </div>
          <div>
            <div className="text-[11px] text-redup">Volume ({period.label})</div>
            <div className="truncate text-[13.5px] font-extrabold">{fmtToken(series.volume, 0)}</div>
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] text-redup">Grafik saldo TMP Anda (bukan harga). Token uji tidak memiliki harga.</p>
      </section>

      <Link to="/stake" className="card mt-4 flex items-center gap-3 p-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Crown size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs text-redup">Tier akun · {fmtInt(points)} poin tier</div>
          <div className="text-[18px] font-extrabold">{TIER_NAMES[tier]}</div>
          {nextThreshold && (
            <div className="mt-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-garis">
                <div className="h-full rounded-full bg-gradient-to-r from-merah-500 to-merah-700" style={{ width: `${progress}%` }} />
              </div>
              <div className="mt-1 text-[11px] text-redup">
                {fmtInt(nextThreshold)} poin untuk {TIER_NAMES[tier + 1]}
              </div>
            </div>
          )}
        </div>
        <Info size={20} className="text-redup" />
      </Link>
      {snapshot && snapshot.tmp === 0n && snapshot.staked === 0n && (
        <p className="mt-3 text-center text-xs text-redup">Saldo masih 0. Bagikan alamat Anda (menu Terima) ke admin untuk menerima token uji.</p>
      )}
    </Page>
  )
}
