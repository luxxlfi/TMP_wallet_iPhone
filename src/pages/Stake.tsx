import { AlertTriangle, Crown, Lock } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Page } from '../components/Layout'
import { PinSheet } from '../components/PinPad'
import { TxStatusSheet, type TxStage } from '../components/TxStatus'
import { CONTRACTS, DURATIONS, GAS_PRICE, MONTH_SECONDS, TIER_NAMES } from '../config'
import { chainNow, explainError, stakeTmp } from '../lib/chain'
import { fmtFee, fmtDate, fmtInt, fmtToken, formatAmountInput, parseAmountInput, weiToInput } from '../lib/format'
import { PinLockedError, WrongPinError } from '../lib/vault'
import { useWallet } from '../lib/wallet'

const WHOLE = 10n ** 18n
/** Perkiraan gas stakeWithPermit (lihat docs/TESTNET.md: ±250.000 gas). */
const STAKE_GAS = 300_000n

function tierFor(points: bigint, t: readonly [bigint, bigint, bigint]) {
  if (points >= t[2]) return 3
  if (points >= t[1]) return 2
  if (points >= t[0]) return 1
  return 0
}

export default function Stake() {
  const { snapshot, runTx } = useWallet()
  const [amountText, setAmountText] = useState('')
  const [durationId, setDurationId] = useState(0)
  const [pinOpen, setPinOpen] = useState(false)
  const [stage, setStage] = useState<TxStage>({ kind: 'idle' })

  const amount = parseAmountInput(amountText) ?? 0n
  const d = DURATIONS[durationId]
  const fee = STAKE_GAS * GAS_PRICE

  const preview = useMemo(() => {
    if (!snapshot) return null
    const add = (amount * BigInt(d.multiplier)) / WHOLE
    const after = snapshot.tierPoints + add
    return { add, after, tierAfter: tierFor(after, snapshot.thresholds) }
  }, [snapshot, amount, d])

  const unlockAt = Math.floor(chainNow(snapshot) + d.months * MONTH_SECONDS)

  let problem: string | null = null
  if (snapshot) {
    if (snapshot.stakingPaused) problem = 'Fitur staking sedang dihentikan sementara oleh pengelola.'
    else if (amount > snapshot.tmp) problem = 'Melebihi saldo TMP yang tersedia.'
    else if (snapshot.bnb < fee) problem = `Butuh sedikit tBNB untuk biaya (±${fmtFee(fee)}). Minta ke admin.`
  }
  const canSubmit = !!snapshot && amount > 0n && !problem

  const submit = async (pin: string) => {
    try {
      const res = await runTx(
        pin,
        (pk) => stakeTmp(pk, amount, durationId),
        { kind: 'stake', counterparty: CONTRACTS.stakingTier, amount: amount.toString(), durationId },
        (hash) => {
          setPinOpen(false)
          setStage({ kind: 'sent', hash })
        },
      )
      setStage({ kind: 'done', hash: res.hash, ok: res.ok })
      if (res.ok) setAmountText('')
    } catch (e) {
      if (e instanceof WrongPinError || e instanceof PinLockedError) throw e
      setPinOpen(false)
      setStage({ kind: 'error', message: explainError(e) })
    }
  }

  return (
    <Page title="Stake TMP" back overlap={44}>
      <section className="card p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-redup">Tier sekarang</div>
            <div className="flex items-center gap-1.5 text-[20px] font-extrabold">
              <Crown size={20} className="text-amber-500" /> {TIER_NAMES[snapshot?.tier ?? 0]}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-redup">Poin tier</div>
            <div className="text-[18px] font-extrabold">{fmtInt(snapshot?.tierPoints ?? 0n)}</div>
          </div>
        </div>
        {snapshot && (
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
            {[1, 2, 3].map((t) => (
              <div key={t} className={`rounded-xl px-1 py-2 ${snapshot.tier >= t ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200' : 'bg-garis/60 text-redup'}`}>
                <div className="font-extrabold">{TIER_NAMES[t]}</div>
                <div>≥ {fmtInt(snapshot.thresholds[t - 1])}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card mt-4 p-4">
        <label className="text-sm font-bold" htmlFor="jumlah">
          Jumlah yang di-stake
        </label>
        <div className="mt-2 flex items-center gap-2">
          <input
            id="jumlah"
            className="input text-lg font-bold"
            inputMode="decimal"
            placeholder="0"
            value={amountText}
            onChange={(e) => setAmountText(formatAmountInput(e.target.value))}
          />
          <span className="font-bold text-redup">TMP</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-redup">
          <span>Tersedia: {snapshot ? fmtToken(snapshot.tmp) : '…'} TMP</span>
          <button className="font-bold text-merah-600" onClick={() => snapshot && setAmountText(weiToInput(snapshot.tmp))}>
            Maks
          </button>
        </div>

        <div className="mt-4 text-sm font-bold">Lama kunci</div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {DURATIONS.map((x) => (
            <button
              key={x.id}
              onClick={() => setDurationId(x.id)}
              className={`rounded-2xl px-2 py-3 text-center ${durationId === x.id ? 'bg-merah-600 text-white shadow-md' : 'bg-merah-50 text-tinta ring-1 ring-merah-100'}`}
            >
              <div className="text-[15px] font-extrabold">{x.label}</div>
              <div className={`text-xs ${durationId === x.id ? 'text-white/85' : 'text-redup'}`}>bobot ×{x.multiplier}</div>
            </button>
          ))}
        </div>

        {preview && (
          <dl className="mt-4 divide-y divide-garis rounded-2xl bg-[#fafafb] px-3 text-[13.5px] ring-1 ring-garis">
            <div className="flex justify-between py-2.5">
              <dt className="text-redup">Tambahan poin tier</dt>
              <dd className="font-bold">+{fmtInt(preview.add)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-redup">Tier setelah stake</dt>
              <dd className="font-bold">{TIER_NAMES[preview.tierAfter]}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-redup">Terbuka kembali</dt>
              <dd className="font-bold">{fmtDate(unlockAt)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-redup">Perkiraan biaya</dt>
              <dd className="font-bold">±{fmtFee(fee)} tBNB</dd>
            </div>
          </dl>
        )}

        <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
          <AlertTriangle size={16} className="shrink-0" />
          Token terkunci sampai {fmtDate(unlockAt)} dan tidak bisa ditarik lebih awal oleh siapa pun. Staking memberi akses tier, bukan imbal hasil.
        </p>
        {problem && amount > 0n && <p className="mt-3 text-sm font-semibold text-merah-600">{problem}</p>}

        <button className="btn-merah btn-besar mt-4" disabled={!canSubmit} onClick={() => setPinOpen(true)}>
          <Lock size={18} /> Stake {amount > 0n ? `${fmtToken(amount)} TMP` : ''}
        </button>
      </section>

      <PinSheet
        open={pinOpen}
        title="Konfirmasi stake"
        subtitle={`${fmtToken(amount)} TMP dikunci ${d.label} (bobot ×${d.multiplier}).`}
        onCancel={() => setPinOpen(false)}
        onSubmit={submit}
      />
      <TxStatusSheet
        stage={stage}
        successTitle="Stake berhasil"
        successText="Poin tier dan tier akun Anda sudah diperbarui."
        onClose={() => setStage({ kind: 'idle' })}
      />
    </Page>
  )
}
