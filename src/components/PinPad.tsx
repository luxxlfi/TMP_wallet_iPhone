import { Delete, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Sheet } from './Sheet'

export const PIN_LENGTH = 6

type PinPadProps = {
  onComplete: (pin: string) => void | Promise<void>
  busy?: boolean
  error?: string | null
  /** Ubah nilai ini untuk mengosongkan isian (mis. setelah PIN salah). */
  resetKey?: number
  dark?: boolean
}

export function PinPad({ onComplete, busy, error, resetKey, dark }: PinPadProps) {
  const [pin, setPin] = useState('')

  useEffect(() => setPin(''), [resetKey])

  const press = (d: string) => {
    if (busy || pin.length >= PIN_LENGTH) return
    const next = pin + d
    setPin(next)
    if (next.length === PIN_LENGTH) void onComplete(next)
  }

  const keyCls = dark
    ? 'bg-white/12 text-white ring-1 ring-white/20 active:bg-white/25'
    : 'bg-merah-50 text-tinta ring-1 ring-merah-100 active:bg-merah-100'
  const keyBase =
    'flex h-[72px] w-[72px] items-center justify-center rounded-full text-[30px] font-bold leading-none transition active:scale-95 select-none'

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-3 flex gap-4" aria-label="PIN">
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <span
            key={i}
            className={`h-4 w-4 rounded-full border-2 transition ${
              i < pin.length
                ? dark
                  ? 'scale-110 border-white bg-white'
                  : 'scale-110 border-merah-600 bg-merah-600'
                : dark
                  ? 'border-white/60'
                  : 'border-merah-300'
            }`}
          />
        ))}
      </div>
      <div className={`mb-4 flex h-5 items-center text-sm font-semibold ${dark ? 'text-merah-100' : 'text-merah-600'}`}>
        {busy ? <Loader2 className="animate-spin" size={18} /> : error}
      </div>
      <div className="grid w-full max-w-[312px] grid-cols-3 place-items-center gap-x-6 gap-y-3.5">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} onClick={() => press(d)} className={`${keyBase} ${keyCls}`}>
            {d}
          </button>
        ))}
        <span />
        <button onClick={() => press('0')} className={`${keyBase} ${keyCls}`}>
          0
        </button>
        <button
          onClick={() => !busy && setPin((p) => p.slice(0, -1))}
          className={`flex h-[72px] w-[72px] items-center justify-center rounded-full transition active:scale-95 ${
            dark ? 'text-white active:bg-white/15' : 'text-redup active:bg-merah-50'
          }`}
          aria-label="Hapus"
        >
          <Delete size={30} />
        </button>
      </div>
    </div>
  )
}

type PinSheetProps = {
  open: boolean
  title: string
  subtitle?: string
  onCancel: () => void
  onSubmit: (pin: string) => Promise<void>
}

/** Minta PIN untuk mengonfirmasi transaksi. Lempar error dari onSubmit untuk menampilkan pesannya. */
export function PinSheet({ open, title, subtitle, onCancel, onSubmit }: PinSheetProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    if (open) {
      setError(null)
      setBusy(false)
      setResetKey((k) => k + 1)
    }
  }, [open])

  return (
    <Sheet open={open} onClose={onCancel} title={title} dismissable={!busy}>
      {subtitle && <p className="-mt-1 mb-4 text-sm text-redup">{subtitle}</p>}
      <PinPad
        busy={busy}
        error={error}
        resetKey={resetKey}
        onComplete={async (pin) => {
          setBusy(true)
          setError(null)
          try {
            await onSubmit(pin)
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Gagal.')
            setResetKey((k) => k + 1)
          } finally {
            setBusy(false)
          }
        }}
      />
    </Sheet>
  )
}
