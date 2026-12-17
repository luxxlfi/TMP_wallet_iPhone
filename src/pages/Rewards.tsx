import { Award, ChevronRight, Coffee, FerrisWheel, Music4, PlayCircle, Ticket, Upload, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Page, SectionTitle } from '../components/Layout'
import { InfoSheet } from '../components/Sheet'

type Info = { title: string; body: ReactNode }

const tukar: { label: string; icon: ReactNode }[] = [
  { label: 'Voucher Taman Hiburan', icon: <FerrisWheel /> },
  { label: 'Voucher Wisata', icon: <Ticket /> },
  { label: 'Tiket Konser', icon: <Music4 /> },
  { label: 'Diskon Kafe Rakyat', icon: <Coffee /> },
]

export default function Rewards() {
  const [info, setInfo] = useState<Info | null>(null)

  const program: { title: string; desc: string; cta: string; icon: ReactNode; info: Info }[] = [
    {
      title: 'Tonton TV Rakyat',
      desc: 'Reward dari pool per periode, sesuai skor atensi',
      cta: 'Ikuti',
      icon: <PlayCircle />,
      info: {
        title: 'Reward menonton',
        body: (
          <>
            <p>Sesuai whitepaper, reward penonton dan kreator dibagi dari pool tetap per periode (epoch) menurut skor atensi yang diukur saat aplikasi aktif.</p>
            <p>Reward bisa diklaim setelah masa tunda 90 hari untuk pemeriksaan kecurangan.</p>
            <p className="font-semibold text-tinta">Di uji coba ini, klaim reward aktif di tahap berikutnya karena memerlukan server penghitung skor.</p>
          </>
        ),
      },
    },
    {
      title: 'Unggah Konten',
      desc: 'Reward kreator dari pool yang sama',
      cta: 'Mulai',
      icon: <Upload />,
      info: {
        title: 'Reward kreator',
        body: (
          <>
            <p>Kreator mendapat bagian dari pool per periode berdasarkan atensi berkualitas pada kontennya, bukan angka tetap per unggahan.</p>
            <p className="font-semibold text-tinta">Aktif di tahap berikutnya uji coba.</p>
          </>
        ),
      },
    },
    {
      title: 'Ajak Teman',
      desc: 'Satu tingkat, berlaku setelah teman aktif 14 hari',
      cta: 'Ajak',
      icon: <Users />,
      info: {
        title: 'Program ajak teman',
        body: (
          <>
            <p>Referral hanya satu tingkat dan baru dihitung setelah teman yang diajak aktif 14 hari dan terverifikasi. Tidak ada syarat pembelian.</p>
            <p className="font-semibold text-tinta">Aktif di tahap berikutnya uji coba.</p>
          </>
        ),
      },
    },
  ]

  const pointsInfo: Info = {
    title: 'Program poin',
    body: (
      <>
        <p>Poin dicatat di luar blockchain dan bisa ditukar dengan benefit dari mitra (dibayar mitra dalam Rupiah).</p>
        <p>Poin belum aktif di uji coba testnet tahap ini, jadi saldo poin masih 0.</p>
      </>
    ),
  }

  return (
    <Page title="Reward & Poin" back overlap={44}>
      <button onClick={() => setInfo(pointsInfo)} className="card flex w-full items-center gap-3 p-4 text-left">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-inner">
          <Award size={30} />
        </span>
        <span className="flex-1">
          <span className="block text-[13px] font-semibold text-redup">Poin Saya</span>
          <span className="block text-[26px] font-extrabold leading-tight">0 Poin</span>
          <span className="block text-[11px] text-redup">Program poin belum aktif di testnet</span>
        </span>
        <ChevronRight className="text-redup" />
      </button>

      <SectionTitle>Tukar Poin Menjadi</SectionTitle>
      <div className="card grid grid-cols-4 gap-2 p-3">
        {tukar.map((t) => (
          <button
            key={t.label}
            onClick={() => setInfo(pointsInfo)}
            className="flex flex-col items-center gap-1.5 rounded-xl p-1.5 text-center active:bg-merah-50"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-merah-50 text-merah-600 [&>svg]:h-6 [&>svg]:w-6">{t.icon}</span>
            <span className="text-[11px] font-semibold leading-tight">{t.label}</span>
          </button>
        ))}
      </div>

      <SectionTitle>Program Reward</SectionTitle>
      <ul className="card divide-y divide-garis px-3">
        {program.map((p) => (
          <li key={p.title} className="flex items-center gap-3 py-3.5">
            <span className="text-merah-600 [&>svg]:h-7 [&>svg]:w-7">{p.icon}</span>
            <div className="min-w-0 flex-1">
              <div className="text-[14.5px] font-extrabold">{p.title}</div>
              <div className="text-xs text-redup">{p.desc}</div>
            </div>
            <button className="btn-merah rounded-lg px-4 py-1.5 text-[13px]" onClick={() => setInfo(p.info)}>
              {p.cta}
            </button>
          </li>
        ))}
      </ul>

      <InfoSheet open={!!info} onClose={() => setInfo(null)} title={info?.title ?? ''}>
        {info?.body}
      </InfoSheet>
    </Page>
  )
}
