import { Clipboard } from '@capacitor/clipboard'
import { AlertTriangle, ArrowLeft, Copy, KeyRound, Loader2, Plus, PlusSquare, Share } from 'lucide-react'
import { useState } from 'react'
import type { Hex } from 'viem'
import { Coin } from '../components/Art'
import { PinPad } from '../components/PinPad'
import { NETWORK_NAME } from '../config'
import { useBackHandler } from '../lib/back'
import { explainError } from '../lib/chain'
import { needsInstallHint } from '../lib/pwa'
import { isValidPrivateKey, normalizePrivateKey } from '../lib/vault'
import { useWallet } from '../lib/wallet'

type Step = 'welcome' | 'name' | 'pin' | 'pin2' | 'working' | 'backup'

export default function Onboarding({ onStart, onFinish }: { onStart: () => void; onFinish: () => void }) {
  const { createWallet, importWallet } = useWallet()
  const [step, setStep] = useState<Step>('welcome')
  const [mode, setMode] = useState<'create' | 'import'>('create')
  const [name, setName] = useState('')
  const [pkText, setPkText] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const [backupKey, setBackupKey] = useState<Hex | null>(null)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  // iPhone yang masih di tab Safari: ajak pasang ke Layar Utama dulu, karena penyimpanannya terpisah.
  const [installHint, setInstallHint] = useState(() => needsInstallHint())

  const pkValid = isValidPrivateKey(normalizePrivateKey(pkText))

  const begin = (m: 'create' | 'import') => {
    onStart()
    setMode(m)
    setStep('name')
  }

  const finishPin = async (second: string) => {
    if (second !== pin) {
      setError('PIN tidak sama. Ulangi dari awal.')
      setPin('')
      setStep('pin')
      setResetKey((k) => k + 1)
      return
    }
    setStep('working')
    try {
      if (mode === 'create') {
        const pk = await createWallet(name, second)
        setBackupKey(pk)
        setStep('backup')
      } else {
        await importWallet(normalizePrivateKey(pkText), name, second)
        onFinish()
      }
    } catch (e) {
      setError(explainError(e))
      setStep('pin')
      setResetKey((k) => k + 1)
    }
  }

  const back = () => {
    setError(null)
    if (step === 'name') setStep('welcome')
    else if (step === 'pin') setStep('name')
    else if (step === 'pin2') setStep('pin')
    setResetKey((k) => k + 1)
  }

  // Tombol kembali Android: mundur satu langkah; diabaikan saat memproses dan di layar cadangan kunci.
  useBackHandler(step !== 'welcome', () => {
    if (step === 'name' || step === 'pin' || step === 'pin2') back()
  })

  return (
    <div className="app-frame header-flag pt-safe pb-safe flex flex-col text-white">
      {step !== 'welcome' && step !== 'working' && step !== 'backup' && (
        <button onClick={back} className="m-3 self-start rounded-full p-2 active:bg-white/15" aria-label="Kembali">
          <ArrowLeft size={22} />
        </button>
      )}

      {step === 'welcome' && (
        <div className="flex flex-1 flex-col items-center justify-between px-6 py-10 text-center">
          <div className="mt-10 flex flex-col items-center">
            <Coin className="h-32 w-32" />
            <h1 className="mt-5 text-[30px] font-extrabold leading-tight">TMP Wallet</h1>
            <p className="mt-1 text-[15px] text-white/90">Token Merah Putih · uji coba {NETWORK_NAME}</p>
          </div>
          {installHint ? (
            <InstallHint onSkip={() => setInstallHint(false)} />
          ) : (
            <div className="w-full space-y-3">
              <p className="mx-auto mb-2 max-w-xs text-[12.5px] text-white/85">Token di aplikasi ini adalah token uji: tidak bernilai dan tidak dapat diperjualbelikan.</p>
              <button onClick={() => begin('create')} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-4 text-base font-extrabold text-merah-700 shadow-lg active:scale-[0.99]">
                <Plus size={20} /> Buat Dompet Baru
              </button>
              <button onClick={() => begin('import')} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/15 py-4 text-base font-bold text-white ring-1 ring-white/40 active:scale-[0.99]">
                <KeyRound size={20} /> Pulihkan dengan Kunci Privat
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'name' && (
        <div className="flex flex-1 flex-col px-6 pb-8">
          <h1 className="text-[24px] font-extrabold">{mode === 'create' ? 'Siapa nama Anda?' : 'Pulihkan dompet'}</h1>
          <p className="mt-1 text-sm text-white/85">Nama hanya tampil di HP ini.</p>
          <input
            className="mt-5 w-full rounded-2xl bg-white px-4 py-3.5 text-[16px] font-semibold text-tinta outline-none"
            placeholder="Nama tampilan"
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {mode === 'import' && (
            <>
              <label className="mt-5 text-sm font-bold">Kunci privat (0x… 64 karakter)</label>
              <textarea
                className="mt-2 h-24 w-full rounded-2xl bg-white px-4 py-3 font-mono text-[13px] text-tinta outline-none"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                value={pkText}
                onChange={(e) => setPkText(e.target.value.trim())}
              />
              {pkText && !pkValid && <p className="mt-2 text-sm font-semibold text-amber-200">Format kunci privat tidak valid.</p>}
            </>
          )}
          <div className="flex-1" />
          <button
            disabled={!name.trim() || (mode === 'import' && !pkValid)}
            onClick={() => {
              setError(null)
              setStep('pin')
            }}
            className="w-full rounded-2xl bg-white py-4 text-base font-extrabold text-merah-700 disabled:opacity-50"
          >
            Lanjut
          </button>
        </div>
      )}

      {(step === 'pin' || step === 'pin2') && (
        <div className="flex flex-1 flex-col items-center px-6 pb-8">
          <h1 className="text-center text-[24px] font-extrabold">{step === 'pin' ? 'Buat PIN 6 angka' : 'Ulangi PIN'}</h1>
          <p className="mb-8 mt-1 text-center text-sm text-white/85">PIN dipakai untuk membuka aplikasi dan menyetujui setiap transaksi.</p>
          <PinPad
            dark
            error={error}
            resetKey={resetKey}
            onComplete={(p) => {
              if (step === 'pin') {
                setPin(p)
                setError(null)
                setStep('pin2')
                setResetKey((k) => k + 1)
              } else {
                void finishPin(p)
              }
            }}
          />
        </div>
      )}

      {step === 'welcome' && installHint && (
        <p className="pb-4 text-center text-[11.5px] text-white/70">Token uji · tidak bernilai · {NETWORK_NAME}</p>
      )}

      {step === 'working' && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <Loader2 className="animate-spin" size={48} />
          <p className="font-semibold">{mode === 'create' ? 'Membuat dompet…' : 'Memulihkan dompet…'}</p>
        </div>
      )}

      {step === 'backup' && backupKey && (
        <div className="flex flex-1 flex-col px-6 pb-8 pt-6">
          <h1 className="text-[24px] font-extrabold">Simpan kunci privat Anda</h1>
          <p className="mt-2 flex gap-2 rounded-2xl bg-white/15 p-3 text-[13px] ring-1 ring-white/30">
            <AlertTriangle size={18} className="shrink-0" />
            Kunci ini satu-satunya cara memulihkan dompet bila aplikasi terhapus atau HP berganti. Jangan bagikan ke siapa pun, termasuk admin.
          </p>
          <div className="mt-4 break-all rounded-2xl bg-black/35 px-4 py-4 font-mono text-[13px]">{backupKey}</div>
          <button
            onClick={async () => {
              await Clipboard.write({ string: backupKey })
              setCopied(true)
            }}
            className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-white/15 py-3 font-bold ring-1 ring-white/40"
          >
            <Copy size={18} /> {copied ? 'Tersalin' : 'Salin kunci'}
          </button>
          <label className="mt-5 flex items-start gap-3 text-[14px]">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-white" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
            Saya sudah menyimpan kunci privat ini di tempat aman.
          </label>
          <div className="flex-1" />
          <button
            disabled={!saved}
            onClick={() => {
              setBackupKey(null)
              onFinish()
            }}
            className="w-full rounded-2xl bg-white py-4 text-base font-extrabold text-merah-700 disabled:opacity-50"
          >
            Masuk ke Dompet
          </button>
          <button
            onClick={() => {
              setBackupKey(null)
              onFinish()
            }}
            className="mt-3 text-center text-sm font-semibold text-white/80 underline"
          >
            Nanti saja (bisa dari menu Akun & Keamanan)
          </button>
        </div>
      )}
    </div>
  )
}

/**
 * Petunjuk pasang ke Layar Utama untuk iPhone yang masih membuka lewat tab Safari.
 * Safari menghapus data situs yang tidak dibuka 7 hari, dan tab Safari tidak berbagi penyimpanan
 * dengan aplikasi di Layar Utama. Dompet yang dibuat di sini tidak akan muncul di ikon Layar Utama.
 */
function InstallHint({ onSkip }: { onSkip: () => void }) {
  const steps = [
    { icon: <Share size={18} />, text: 'Ketuk tombol Bagikan di bagian bawah Safari' },
    { icon: <PlusSquare size={18} />, text: 'Pilih "Tambahkan ke Layar Utama", lalu ketuk Tambah' },
    { icon: <Coin className="h-[18px] w-[18px]" />, text: 'Buka TMP Wallet dari ikon di Layar Utama, lalu buat dompet di sana' },
  ]
  return (
    <div className="w-full rounded-2xl bg-white/12 p-4 text-left ring-1 ring-white/30">
      <h2 className="text-[16px] font-extrabold">Pasang dulu ke Layar Utama</h2>
      <p className="mt-1 text-[12.5px] text-white/85">
        Dompet yang dibuat di tab Safari bisa terhapus otomatis dan tidak ikut ke ikon Layar Utama.
      </p>
      <ol className="mt-3 space-y-2.5">
        {steps.map((s, i) => (
          <li key={i} className="flex items-center gap-3 text-[13.5px] font-semibold">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-merah-700">{s.icon}</span>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
      <button onClick={onSkip} className="mt-4 w-full py-2 text-center text-[12.5px] font-semibold text-white/75 underline">
        Tetap lanjut di Safari (tidak disarankan)
      </button>
    </div>
  )
}
