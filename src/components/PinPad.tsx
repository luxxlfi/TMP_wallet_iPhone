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
    ? 'bg-white/10 text-white active:bg-white/20'
    : 'bg-merah-50 text-tinta active:bg-merah-100'

  return (
    <div className="flex flex-col items-center">
      <div className="mb-2 flex gap-3" aria-label="PIN">
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <span
            key={i}
            className={`h-3.5 w-3.5 rounded-full border-2 transition ${
              i < pin.length
                ? dark
                  ? 'border-white bg-white'
                  : 'border-merah-600 bg-merah-600'
                : dark
                  ? 'border-white/60'
                  : 'border-merah-300'
            }`}
          />
        ))}
      </div>
      <div className={`mb-3 h-5 text-sm font-semibold ${dark ? 'text-merah-100' : 'text-merah-600'}`}>
        {busy ? <Loader2 className="animate-spin" size={18} /> : error}
      </div>
      <div className="grid w-full max-w-[300px] grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} onClick={() => press(d)} className={`h-14 rounded-2xl text-2xl font-bold ${keyCls}`}>
            {d}
          </button>
        ))}
        <span />
        <button onClick={() => press('0')} className={`h-14 rounded-2xl text-2xl font-bold ${keyCls}`}>
          0
        </button>
        <button
          onClick={() => !busy && setPin((p) => p.slice(0, -1))}
          className={`flex h-14 items-center justify-center rounded-2xl ${dark ? 'text-white' : 'text-redup'}`}
          aria-label="Hapus"
        >
          <Delete size={24} />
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
