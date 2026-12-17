import { Browser } from '@capacitor/browser'
import { CheckCircle2, ExternalLink, Loader2, XCircle } from 'lucide-react'
import type { Hex } from 'viem'
import { EXPLORER } from '../config'
import { Sheet } from './Sheet'

export type TxStage =
  | { kind: 'idle' }
  | { kind: 'sent'; hash: Hex }
  | { kind: 'done'; hash: Hex; ok: boolean }
  | { kind: 'error'; message: string }

export const openExplorer = (path: string) => void Browser.open({ url: `${EXPLORER}${path}` })

type Props = {
  stage: TxStage
  successTitle: string
  successText?: string
  onClose: () => void
}

/** Panel status transaksi: menunggu konfirmasi → berhasil/gagal, dengan tautan BscScan. */
export function TxStatusSheet({ stage, successTitle, successText, onClose }: Props) {
  const open = stage.kind !== 'idle'
  const waiting = stage.kind === 'sent'
  return (
    <Sheet open={open} onClose={onClose} dismissable={!waiting}>
      <div className="flex flex-col items-center px-2 pb-2 text-center">
        {stage.kind === 'sent' && (
          <>
            <Loader2 className="mb-3 animate-spin text-merah-600" size={52} />
            <h3 className="text-lg font-bold">Menunggu konfirmasi jaringan…</h3>
            <p className="mt-1 text-sm text-redup">Biasanya hanya beberapa detik di BSC Testnet.</p>
          </>
        )}
        {stage.kind === 'done' && stage.ok && (
          <>
            <CheckCircle2 className="mb-3 text-hijau" size={56} />
            <h3 className="text-lg font-bold">{successTitle}</h3>
            {successText && <p className="mt-1 text-sm text-redup">{successText}</p>}
          </>
        )}
        {stage.kind === 'done' && !stage.ok && (
          <>
            <XCircle className="mb-3 text-merah-600" size={56} />
            <h3 className="text-lg font-bold">Transaksi gagal di jaringan</h3>
            <p className="mt-1 text-sm text-redup">Saldo tidak berubah selain biaya gas. Lihat detailnya di BscScan.</p>
          </>
        )}
        {stage.kind === 'error' && (
          <>
            <XCircle className="mb-3 text-merah-600" size={56} />
            <h3 className="text-lg font-bold">Transaksi tidak dikirim</h3>
            <p className="mt-1 text-sm text-redup">{stage.message}</p>
          </>
        )}
        {(stage.kind === 'sent' || stage.kind === 'done') && (
          <button onClick={() => openExplorer(`/tx/${stage.hash}`)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-merah-600">
            Lihat di BscScan <ExternalLink size={15} />
          </button>
        )}
        {!waiting && (
          <button className="btn-merah btn-besar mt-5" onClick={onClose}>
            Selesai
          </button>
        )}
      </div>
    </Sheet>
  )
}
