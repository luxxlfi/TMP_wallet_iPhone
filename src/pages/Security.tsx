import { Clipboard } from '@capacitor/clipboard'
import { AlertTriangle, Copy, KeyRound, PencilLine, Trash2, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page } from '../components/Layout'
import { PinPad, PinSheet } from '../components/PinPad'
import { Sheet } from '../components/Sheet'
import { changePin, renameVault, unlockKey } from '../lib/vault'
import { useWallet } from '../lib/wallet'

export default function Security() {
  const { meta, reloadMeta, wipe } = useWallet()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const [name, setName] = useState(meta?.name ?? '')
  const [renaming, setRenaming] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [revealed, setRevealed] = useState<string | null>(null)
  const [pinStep, setPinStep] = useState<null | 'old' | 'new' | 'confirm'>(null)
  const [pinMsg, setPinMsg] = useState<string | null>(null)
  const [oldPin, setOldPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [resetKey, setResetKey] = useState(0)
  const [wipeOpen, setWipeOpen] = useState(false)
  const [wipeText, setWipeText] = useState('')
  const [wipePin, setWipePin] = useState(false)

  if (!meta) return null

  const copyAddr = async () => {
    await Clipboard.write({ string: meta.address })
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const pinFlow = async (pin: string) => {
    setPinMsg(null)
    if (pinStep === 'old') {
      try {
        await unlockKey(pin)
        setOldPin(pin)
        setPinStep('new')
      } catch (e) {
        setPinMsg(e instanceof Error ? e.message : 'PIN salah.')
      }
    } else if (pinStep === 'new') {
      setNewPin(pin)
      setPinStep('confirm')
    } else if (pinStep === 'confirm') {
      if (pin !== newPin) {
        setPinMsg('PIN tidak sama. Ulangi PIN baru.')
        setPinStep('new')
      } else {
        await changePin(oldPin, newPin)
        setPinStep(null)
        setOldPin('')
        setNewPin('')
      }
    }
    setResetKey((k) => k + 1)
  }

  return (
    <Page title="Akun & Keamanan" back overlap={44}>
      <section className="card p-4">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Wallet size={18} className="text-merah-600" /> Alamat dompet
        </div>
        <div className="mt-2 break-all rounded-xl bg-merah-50 px-3 py-2 font-mono text-[12.5px] font-semibold">{meta.address}</div>
        <button className="btn-garis mt-3 w-full" onClick={copyAddr}>
          <Copy size={16} /> {copied ? 'Tersalin' : 'Salin alamat'}
        </button>
      </section>

      <section className="card mt-4 divide-y divide-garis px-4">
        <button className="flex w-full items-center gap-3 py-4 text-left" onClick={() => setRenaming(true)}>
          <PencilLine size={20} /> <span className="flex-1 font-semibold">Ubah nama tampilan</span>
          <span className="text-sm text-redup">{meta.name}</span>
        </button>
        <button className="flex w-full items-center gap-3 py-4 text-left" onClick={() => setPinStep('old')}>
          <KeyRound size={20} /> <span className="flex-1 font-semibold">Ganti PIN</span>
        </button>
        <button className="flex w-full items-center gap-3 py-4 text-left" onClick={() => setExportOpen(true)}>
          <AlertTriangle size={20} className="text-amber-600" /> <span className="flex-1 font-semibold">Cadangkan kunci privat</span>
        </button>
        <button className="flex w-full items-center gap-3 py-4 text-left text-merah-600" onClick={() => setWipeOpen(true)}>
          <Trash2 size={20} /> <span className="flex-1 font-semibold">Hapus dompet dari HP ini</span>
        </button>
      </section>

      <Sheet open={renaming} onClose={() => setRenaming(false)} title="Nama tampilan">
        <input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        <button
          className="btn-merah btn-besar mt-4"
          onClick={async () => {
            await renameVault(name)
            await reloadMeta()
            setRenaming(false)
          }}
        >
          Simpan
        </button>
      </Sheet>

      <Sheet open={pinStep !== null} onClose={() => setPinStep(null)} title={pinStep === 'old' ? 'Masukkan PIN lama' : pinStep === 'new' ? 'Buat PIN baru' : 'Ulangi PIN baru'}>
        <PinPad onComplete={pinFlow} error={pinMsg} resetKey={resetKey} />
      </Sheet>

      <PinSheet
        open={exportOpen && !revealed}
        title="Cadangkan kunci privat"
        subtitle="Masukkan PIN untuk menampilkan kunci privat."
        onCancel={() => setExportOpen(false)}
        onSubmit={async (pin) => setRevealed(await unlockKey(pin))}
      />
      <Sheet
        open={!!revealed}
        onClose={() => {
          setRevealed(null)
          setExportOpen(false)
        }}
        title="Kunci privat dompet"
      >
        <p className="rounded-xl bg-amber-50 p-3 text-[13px] text-amber-900 ring-1 ring-amber-200">
          Siapa pun yang memegang kunci ini bisa memindahkan semua token Anda. Jangan bagikan ke siapa pun, termasuk admin. Simpan di tempat aman
          untuk memulihkan dompet bila aplikasi terhapus.
        </p>
        <div className="mt-3 break-all rounded-xl bg-tinta px-3 py-3 font-mono text-[12.5px] text-white">{revealed}</div>
        <button
          className="btn-garis mt-3 w-full"
          onClick={async () => {
            if (revealed) await Clipboard.write({ string: revealed })
          }}
        >
          <Copy size={16} /> Salin kunci privat
        </button>
      </Sheet>

      <Sheet open={wipeOpen && !wipePin} onClose={() => setWipeOpen(false)} title="Hapus dompet dari HP ini?">
        <p className="text-[14px] text-redup">
          Dompet hanya bisa dikembalikan dengan kunci privat yang sudah Anda cadangkan. Tanpa cadangan, token uji di dompet ini hilang.
        </p>
        <label className="mt-3 block text-sm font-semibold">
          Ketik <b>HAPUS</b> untuk melanjutkan
        </label>
        <input className="input mt-2" value={wipeText} onChange={(e) => setWipeText(e.target.value)} />
        <button className="btn-merah btn-besar mt-4" disabled={wipeText.trim().toUpperCase() !== 'HAPUS'} onClick={() => setWipePin(true)}>
          Lanjut
        </button>
      </Sheet>
      <PinSheet
        open={wipePin}
        title="Konfirmasi hapus dompet"
        onCancel={() => {
          setWipePin(false)
          setWipeOpen(false)
        }}
        onSubmit={async (pin) => {
          await unlockKey(pin)
          await wipe()
          navigate('/', { replace: true })
        }}
      />
    </Page>
  )
}
