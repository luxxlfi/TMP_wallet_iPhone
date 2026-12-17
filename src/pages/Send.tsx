import { Clipboard } from '@capacitor/clipboard'
import { ClipboardPaste, Send as SendIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getAddress, isAddress, type Address } from 'viem'
import { Page, TestnetNote } from '../components/Layout'
import { PinSheet } from '../components/PinPad'
import { Sheet } from '../components/Sheet'
import { TxStatusSheet, type TxStage } from '../components/TxStatus'
import { CONTRACTS, GAS_PRICE, NETWORK_NAME } from '../config'
import { estimateBnbFee, estimateTransferFee, explainError, sendBnb, sendTmp } from '../lib/chain'
import { fmtFee, fmtToken, formatAmountInput, parseAmountInput, shortAddr, weiToInput } from '../lib/format'
import { PinLockedError, WrongPinError } from '../lib/vault'
import { useWallet } from '../lib/wallet'

const CONTRACT_ADDRS = Object.values(CONTRACTS).map((a) => a.toLowerCase())
const FALLBACK_GAS = { tmp: 60_000n, bnb: 21_000n } as const

type Asset = 'tmp' | 'bnb'
const UNIT: Record<Asset, string> = { tmp: 'TMP', bnb: 'tBNB' }

export default function Send() {
  const { meta, snapshot, runTx } = useWallet()
  const [asset, setAsset] = useState<Asset>('tmp')
  const [toText, setToText] = useState('')
  const [amountText, setAmountText] = useState('')
  const [fee, setFee] = useState<bigint>(FALLBACK_GAS.tmp * GAS_PRICE)
  const [review, setReview] = useState(false)
  const [pinOpen, setPinOpen] = useState(false)
  const [stage, setStage] = useState<TxStage>({ kind: 'idle' })

  const unit = UNIT[asset]
  const to = isAddress(toText.trim(), { strict: false }) ? (getAddress(toText.trim()) as Address) : null
  const amount = parseAmountInput(amountText) ?? 0n
  const balance = snapshot ? (asset === 'tmp' ? snapshot.tmp : snapshot.bnb) : 0n
  const fmtAmount = (wei: bigint) => (asset === 'tmp' ? fmtToken(wei, 6) : fmtFee(wei))

  let problem: string | null = null
  if (toText && !to) problem = 'Alamat tidak valid. Alamat BSC diawali 0x dan berisi 42 karakter.'
  else if (to && meta && to.toLowerCase() === meta.address.toLowerCase()) problem = 'Ini alamat dompet Anda sendiri.'
  else if (to && CONTRACT_ADDRS.includes(to.toLowerCase())) problem = 'Itu alamat kontrak TMP. Token yang dikirim ke sana bisa hilang.'
  else if (snapshot && asset === 'tmp' && amount > snapshot.tmp) problem = 'Melebihi saldo TMP.'
  else if (snapshot && asset === 'bnb' && amount > 0n && amount + fee > snapshot.bnb)
    problem = `Melebihi saldo tBNB (sudah termasuk biaya ±${fmtFee(fee)} tBNB).`
  else if (snapshot && amount > 0n && snapshot.bnb < fee) problem = `Butuh tBNB untuk biaya (±${fmtFee(fee)}). Minta ke admin.`
  const canReview = !!to && amount > 0n && !problem && !!snapshot

  useEffect(() => {
    if (!meta || !to || amount <= 0n || !snapshot || amount > balance) return
    let stop = false
    const estimate = asset === 'tmp' ? estimateTransferFee(meta.address, to, amount) : estimateBnbFee(meta.address, to, amount)
    estimate.then((f) => !stop && setFee(f)).catch(() => {})
    return () => {
      stop = true
    }
  }, [meta, to, amount, snapshot, asset, balance])

  const choose = (a: Asset) => {
    if (a === asset) return
    setAsset(a)
    setAmountText('')
    setFee(FALLBACK_GAS[a] * GAS_PRICE)
  }

  const maxAmount = () => {
    if (!snapshot) return
    if (asset === 'tmp') setAmountText(weiToInput(snapshot.tmp))
    else setAmountText(weiToInput(snapshot.bnb > fee ? snapshot.bnb - fee : 0n))
  }

  const paste = async () => {
    try {
      const { value } = await Clipboard.read()
      setToText(String(value).trim())
    } catch {
      /* izin clipboard ditolak: pengguna bisa menempel manual */
    }
  }

  const submit = async (pin: string) => {
    if (!to) return
    try {
      const res = await runTx(
        pin,
        (pk) => (asset === 'tmp' ? sendTmp(pk, to, amount) : sendBnb(pk, to, amount)),
        { kind: asset === 'tmp' ? 'out' : 'outBnb', counterparty: to, amount: amount.toString() },
        (hash) => {
          setPinOpen(false)
          setReview(false)
          setStage({ kind: 'sent', hash })
        },
      )
      setStage({ kind: 'done', hash: res.hash, ok: res.ok })
      if (res.ok) {
        setAmountText('')
        setToText('')
      }
    } catch (e) {
      if (e instanceof WrongPinError || e instanceof PinLockedError) throw e
      setPinOpen(false)
      setReview(false)
      setStage({ kind: 'error', message: explainError(e) })
    }
  }

  return (
    <Page title={`Kirim ${unit}`} back overlap={44}>
      <section className="card p-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#f3f3f5] p-1" role="tablist" aria-label="Aset yang dikirim">
          {(['tmp', 'bnb'] as const).map((a) => (
            <button
              key={a}
              role="tab"
              aria-selected={asset === a}
              onClick={() => choose(a)}
              className={`rounded-lg py-2 text-sm font-bold ${asset === a ? 'bg-white text-merah-600 shadow-sm' : 'text-redup'}`}
            >
              {a === 'tmp' ? 'TMP' : 'tBNB (biaya gas)'}
            </button>
          ))}
        </div>

        <label htmlFor="tujuan" className="mt-4 block text-sm font-bold">
          Alamat tujuan
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="tujuan"
            className="input font-mono text-[13px]"
            placeholder="0x…"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={toText}
            onChange={(e) => setToText(e.target.value)}
          />
          <button onClick={paste} className="btn-garis shrink-0 px-3" aria-label="Tempel alamat">
            <ClipboardPaste size={18} />
          </button>
        </div>

        <label htmlFor="jumlah" className="mt-4 block text-sm font-bold">
          Jumlah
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
          <span className="font-bold text-redup">{unit}</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-redup">
          <span>
            Saldo: {snapshot ? (asset === 'tmp' ? fmtToken(snapshot.tmp) : fmtFee(snapshot.bnb)) : '…'} {unit}
          </span>
          <button className="font-bold text-merah-600" onClick={maxAmount}>
            Maks
          </button>
        </div>
        <div className="mt-1 text-xs text-redup">Perkiraan biaya jaringan: ±{fmtFee(fee)} tBNB</div>
        {asset === 'bnb' && (
          <div className="mt-1 text-xs text-redup">tBNB dipakai penerima untuk membayar biaya transaksi. Penguji cukup ±0,002 tBNB.</div>
        )}

        {problem && <p className="mt-3 text-sm font-semibold text-merah-600">{problem}</p>}

        <button className="btn-merah btn-besar mt-5" disabled={!canReview} onClick={() => setReview(true)}>
          <SendIcon size={18} /> Lanjut
        </button>
      </section>
      <TestnetNote className="mt-4" />

      <Sheet open={review} onClose={() => setReview(false)} title="Periksa kiriman">
        <dl className="divide-y divide-garis rounded-2xl bg-[#fafafb] px-4 text-[14px] ring-1 ring-garis">
          <div className="flex justify-between py-3">
            <dt className="text-redup">Jumlah</dt>
            <dd className="font-extrabold">
              {fmtAmount(amount)} {unit}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-redup">Ke</dt>
            <dd className="break-all text-right font-mono text-[12.5px] font-semibold">{to}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-redup">Dari</dt>
            <dd className="font-mono text-[12.5px] font-semibold">{meta && shortAddr(meta.address)}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-redup">Jaringan</dt>
            <dd className="font-semibold">{NETWORK_NAME}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-redup">Biaya (perkiraan)</dt>
            <dd className="font-semibold">±{fmtFee(fee)} tBNB</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-redup">Kiriman di blockchain tidak bisa dibatalkan. Pastikan alamat tujuan benar.</p>
        <button className="btn-merah btn-besar mt-4" onClick={() => setPinOpen(true)}>
          Kirim Sekarang
        </button>
      </Sheet>

      <PinSheet
        open={pinOpen}
        title="Masukkan PIN"
        subtitle={`Kirim ${fmtAmount(amount)} ${unit} ke ${to ? shortAddr(to) : ''}`}
        onCancel={() => setPinOpen(false)}
        onSubmit={submit}
      />
      <TxStatusSheet stage={stage} successTitle={`${unit} terkirim`} onClose={() => setStage({ kind: 'idle' })} />
    </Page>
  )
}
