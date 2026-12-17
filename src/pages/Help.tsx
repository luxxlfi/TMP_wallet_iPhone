import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { Page, TestnetNote } from '../components/Layout'

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Bagaimana cara memasang aplikasi di iPhone?',
    a: 'Buka tautan aplikasi di Safari, ketuk tombol Bagikan (kotak dengan panah ke atas), pilih "Tambahkan ke Layar Utama", lalu ketuk Tambah. Setelah itu selalu buka dari ikon TMP Wallet di Layar Utama, bukan dari Safari.',
  },
  {
    q: 'Kenapa harus dibuka dari ikon Layar Utama?',
    a: 'Penyimpanan tab Safari dan aplikasi Layar Utama terpisah, dan Safari bisa menghapus data situs yang tidak dibuka 7 hari. Dompet yang dibuat lewat ikon Layar Utama tersimpan di sana dan tidak terhapus otomatis.',
  },
  {
    q: 'Bagaimana cara mendapat token uji?',
    a: 'Buka menu Terima (tombol koin TMP di tengah bawah), salin alamat dompet, lalu kirim ke admin. Admin mengirim TMP uji dan sedikit tBNB untuk biaya.',
  },
  {
    q: 'Apa itu tBNB?',
    a: 'Koin uji jaringan BSC Testnet untuk membayar biaya transaksi. Setiap kirim atau stake memakai sedikit tBNB (sekitar 0,000005–0,00003).',
  },
  {
    q: 'Apakah token ini bernilai?',
    a: 'Tidak. Ini token uji coba di testnet, tidak memiliki nilai, dan tidak bisa diperjualbelikan.',
  },
  {
    q: 'Bagaimana cara naik tier?',
    a: 'Stake TMP. Kunci 3 bulan berbobot ×1, 12 bulan ×2, 36 bulan ×4. Penggerak mulai 500.000 poin tier, Pelopor 5.000.000, Tokoh 50.000.000.',
  },
  {
    q: 'Kenapa stake tidak bisa ditarik?',
    a: 'Token di-stake terkunci sampai tanggal buka kunci dan tidak bisa dipercepat oleh siapa pun, termasuk pengelola. Setelah itu tarik lewat menu Token Terkunci.',
  },
  {
    q: 'Lupa PIN, bagaimana?',
    a: 'PIN tidak bisa direset. Hapus dompet dari HP lalu pulihkan dengan kunci privat yang sudah dicadangkan (menu Akun & Keamanan).',
  },
  {
    q: 'Apakah admin bisa melihat kunci saya?',
    a: 'Tidak. Kunci privat dibuat dan disimpan terenkripsi di HP Anda. Jangan pernah membagikannya, termasuk ke admin.',
  },
]

export default function Help() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <Page title="Pusat Bantuan" back overlap={44}>
      <ul className="space-y-2.5">
        {FAQ.map((f, i) => (
          <li key={f.q} className="card overflow-hidden">
            <button className="flex w-full items-center gap-3 px-4 py-3.5 text-left" onClick={() => setOpen(open === i ? null : i)}>
              <span className="flex-1 text-[14.5px] font-bold">{f.q}</span>
              <ChevronDown size={18} className={`text-redup transition ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <p className="px-4 pb-4 text-[13.5px] leading-relaxed text-redup">{f.a}</p>}
          </li>
        ))}
      </ul>
      <TestnetNote className="mt-4" />
    </Page>
  )
}
