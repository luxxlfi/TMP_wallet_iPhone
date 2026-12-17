import { useState } from 'react'
import { Coin } from '../components/Art'
import { PinPad } from '../components/PinPad'
import { Sheet } from '../components/Sheet'
import { useWallet } from '../lib/wallet'

export default function Unlock({ onReset }: { onReset: () => void }) {
  const { meta, unlock, wipe } = useWallet()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const [forgot, setForgot] = useState(false)

  return (
    <div className="app-frame header-flag pt-safe pb-safe flex flex-col items-center px-6 text-white">
      <div className="mt-14 flex flex-col items-center text-center">
        <Coin className="h-24 w-24" />
        <h1 className="mt-4 text-[22px] font-extrabold">Halo, {meta?.name}</h1>
        <p className="mb-8 mt-1 text-sm text-white/85">Masukkan PIN untuk membuka dompet</p>
      </div>
      <PinPad
        dark
        busy={busy}
        error={error}
        resetKey={resetKey}
        onComplete={async (pin) => {
          setBusy(true)
          setError(null)
          try {
            await unlock(pin)
          } catch (e) {
            setError(e instanceof Error ? e.message : 'PIN salah.')
            setResetKey((k) => k + 1)
          } finally {
            setBusy(false)
          }
        }}
      />
      <button onClick={() => setForgot(true)} className="mt-6 text-sm font-semibold text-white/85 underline">
        Lupa PIN?
      </button>

      <Sheet open={forgot} onClose={() => setForgot(false)} title="Lupa PIN">
        <p className="text-[14px] text-redup">
          PIN tidak bisa direset. Anda bisa menghapus dompet dari HP ini lalu memulihkannya dengan kunci privat yang sudah dicadangkan. Tanpa
          kunci privat, token uji di dompet ini hilang.
        </p>
        <button
          className="btn-merah btn-besar mt-4"
          onClick={async () => {
            await wipe()
            setForgot(false)
            onReset()
          }}
        >
          Hapus & pulihkan dengan kunci privat
        </button>
      </Sheet>
    </div>
  )
}
