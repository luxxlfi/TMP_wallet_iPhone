import { Check, Copy, Share2 } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { Page, TestnetNote } from '../components/Layout'
import { NETWORK_NAME } from '../config'
import { tmpId } from '../lib/format'
import { copyText, shareText } from '../lib/platform'
import { useWallet } from '../lib/wallet'

export default function Receive() {
  const { meta } = useWallet()
  const [qr, setQr] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!meta) return
    QRCode.toDataURL(meta.address, { margin: 1, width: 560, color: { dark: '#1d1d22', light: '#ffffff' } }).then(setQr)
  }, [meta])

  if (!meta) return null

  const copy = async () => {
    await copyText(meta.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const share = async () => {
    const text = `Alamat dompet TMP saya (${NETWORK_NAME}): ${meta.address}`
    // Bila lembar Bagikan tidak tersedia, salin saja ke papan klip.
    if (!(await shareText('Alamat dompet TMP', text))) await copy()
  }

  return (
    <Page title="Terima TMP" back overlap={44}>
      <section className="card flex flex-col items-center p-5 text-center">
        <div className="text-sm text-redup">{meta.name} · {tmpId(meta.address)}</div>
        <div className="mt-3 rounded-3xl bg-white p-3 ring-1 ring-garis">
          {qr ? <img src={qr} alt="Kode QR alamat dompet" className="h-60 w-60" /> : <div className="h-60 w-60" />}
        </div>
        <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-redup">Alamat dompet ({NETWORK_NAME})</div>
        <div className="mt-1 break-all rounded-xl bg-merah-50 px-3 py-2 font-mono text-[13px] font-semibold text-tinta">{meta.address}</div>
        <div className="mt-4 grid w-full grid-cols-2 gap-3">
          <button className="btn-merah" onClick={copy}>
            {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Tersalin' : 'Salin'}
          </button>
          <button className="btn-garis" onClick={share}>
            <Share2 size={18} /> Bagikan
          </button>
        </div>
      </section>
      <p className="mt-4 px-1 text-[13px] text-redup">
        Kirim alamat ini ke admin untuk menerima TMP uji dan sedikit tBNB untuk biaya. Hanya kirim aset {NETWORK_NAME} ke alamat ini.
      </p>
      <TestnetNote className="mt-3" />
    </Page>
  )
}
