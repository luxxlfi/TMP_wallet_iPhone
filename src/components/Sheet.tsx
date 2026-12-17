import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useBackHandler } from '../lib/back'

type SheetProps = {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  dismissable?: boolean
}

/** Panel dari bawah layar (bottom sheet). */
export function Sheet({ open, onClose, title, children, dismissable = true }: SheetProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismissable && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, dismissable])

  // Tombol kembali Android menutup panel (diabaikan saat proses berjalan).
  useBackHandler(open, () => {
    if (dismissable) onClose()
  })

  if (!open) return null
  // Dirender langsung ke <body> agar selalu di atas navigasi bawah dan header.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        aria-label="Tutup"
        className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={() => dismissable && onClose()}
      />
      <div className="pb-safe relative w-full max-w-[480px] rounded-t-3xl bg-white px-5 pt-3 shadow-2xl">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-garis" />
        {(title || dismissable) && (
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-tinta">{title}</h2>
            {dismissable && (
              <button onClick={onClose} className="rounded-full p-1.5 text-redup hover:bg-garis" aria-label="Tutup">
                <X size={20} />
              </button>
            )}
          </div>
        )}
        <div className="max-h-[78dvh] overflow-y-auto pb-5">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

/** Panel informasi untuk fitur yang baru aktif di tahap berikutnya. */
export function InfoSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="space-y-3 text-[15px] leading-relaxed text-redup">{children}</div>
      <button className="btn-merah btn-besar mt-5" onClick={onClose}>
        Mengerti
      </button>
    </Sheet>
  )
}
