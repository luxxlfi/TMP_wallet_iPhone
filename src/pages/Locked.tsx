import { CalendarDays, Info, Lock, LockOpen } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page } from '../components/Layout'
import { PinSheet } from '../components/PinPad'
import { TxStatusSheet, type TxStage } from '../components/TxStatus'
import { CONTRACTS, DURATIONS } from '../config'
import { chainNow, explainError, withdrawLocks } from '../lib/chain'
import { fmtDate, fmtToken } from '../lib/format'
import { WrongPinError, PinLockedError } from '../lib/vault'
import { useWallet } from '../lib/wallet'

export default function Locked() {
  const { snapshot, runTx } = useWallet()
  const navigate = useNavigate()
  const [pinOpen, setPinOpen] = useState(false)
  const [stage, setStage] = useState<TxStage>({ kind: 'idle' })
  const now = chainNow(snapshot)
  const locks = snapshot?.locks.filter((l) => !l.withdrawn) ?? []
  const ready = locks.filter((l) => l.unlockAt <= now)
  const readyAmount = ready.reduce((s, l) => s + l.amount, 0n)
  const next = locks.find((l) => l.unlockAt > now)

  const submit = async (pin: string) => {
    try {
      const res = await runTx(
        pin,
        (pk) => withdrawLocks(pk, ready.map((l) => l.id)),
        { kind: 'unstake', counterparty: CONTRACTS.stakingTier, amount: readyAmount.toString() },
        (hash) => {
          setPinOpen(false)
          setStage({ kind: 'sent', hash })
        },
      )
      setStage({ kind: 'done', hash: res.hash, ok: res.ok })
    } catch (e) {
      if (e instanceof WrongPinError || e instanceof PinLockedError) throw e
      setPinOpen(false)
      setStage({ kind: 'error', message: explainError(e) })
    }
  }

  return (
    <Page title="Token Terkunci" back overlap={44}>
      <section className="card-pink flex items-center gap-3 p-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-merah-600 shadow-sm">
          <CalendarDays size={26} />
        </span>
        <div>
          <div className="text-[13px] text-redup">{ready.length ? 'Siap ditarik sekarang' : 'Buka kunci berikutnya'}</div>
          <div className="text-[22px] font-extrabold leading-tight">
            {ready.length ? `${fmtToken(readyAmount)} TMP` : next ? fmtDate(next.unlockAt) : 'Belum ada'}
          </div>
        </div>
      </section>

      <section className="card mt-4 p-4">
        <h2 className="mb-2 text-[16px] font-extrabold">Detail Kunci</h2>
        <dl className="divide-y divide-garis text-[14px]">
          <div className="flex justify-between py-2.5">
            <dt className="text-redup">Total terkunci</dt>
            <dd className="font-bold">{fmtToken(snapshot?.staked ?? 0n)} TMP</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-redup">Jumlah kunci aktif</dt>
            <dd className="font-bold">{locks.length}</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-redup">Bisa ditarik sekarang</dt>
            <dd className="font-bold">{fmtToken(readyAmount)} TMP</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-redup">Status</dt>
            <dd className={`flex items-center gap-1 font-bold ${ready.length ? 'text-hijau' : 'text-merah-600'}`}>
              {ready.length ? <LockOpen size={16} /> : <Lock size={16} />}
              {ready.length ? 'Bisa ditarik' : locks.length ? 'Terkunci (Lock)' : '-'}
            </dd>
          </div>
        </dl>
      </section>

      {locks.length > 0 && (
        <ul className="mt-4 space-y-3">
          {locks.map((l) => {
            const open = l.unlockAt <= now
            const d = DURATIONS[l.durationId]
            return (
              <li key={l.id.toString()} className="card flex items-center gap-3 p-3.5">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${open ? 'bg-green-50 text-hijau' : 'bg-merah-50 text-merah-600'}`}>
                  {open ? <LockOpen size={22} /> : <Lock size={22} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-extrabold">{fmtToken(l.amount)} TMP</div>
                  <div className="text-xs text-redup">
                    {d?.label} · bobot ×{d?.multiplier} · dikunci {fmtDate(l.start)}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="text-redup">{open ? 'Terbuka sejak' : 'Terbuka'}</div>
                  <div className="font-bold">{fmtDate(l.unlockAt)}</div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <button
        className="btn-merah btn-besar mt-5"
        onClick={() => (ready.length ? setPinOpen(true) : navigate('/stake'))}
      >
        {ready.length ? <LockOpen size={20} /> : <Lock size={20} />}
        {ready.length ? 'Tarik ke Dompet' : 'Stake TMP'}
      </button>

      <section className="card mt-5 bg-[#fafafb] p-4 text-[13px] text-redup">
        <div className="mb-1.5 flex items-center gap-1.5 font-bold text-tinta">
          <Info size={16} className="text-merah-600" /> Catatan
        </div>
        <ul className="list-disc space-y-1 pl-5">
          <li>Token di-stake terkunci 3, 12, atau 36 bulan dan tidak dapat dipercepat oleh siapa pun.</li>
          <li>Setelah masa kunci selesai, token bisa ditarik kembali ke dompet kapan saja.</li>
          <li>TMP tidak dapat dicairkan ke Rupiah di aplikasi ini. Perdagangan hanya melalui pedagang aset kripto berizin OJK setelah peluncuran resmi.</li>
        </ul>
      </section>

      <PinSheet
        open={pinOpen}
        title="Konfirmasi tarik stake"
        subtitle={`${fmtToken(readyAmount)} TMP kembali ke dompet Anda.`}
        onCancel={() => setPinOpen(false)}
        onSubmit={submit}
      />
      <TxStatusSheet stage={stage} successTitle="Token sudah kembali ke dompet" onClose={() => setStage({ kind: 'idle' })} />
    </Page>
  )
}
