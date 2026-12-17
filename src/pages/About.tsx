import { ExternalLink } from 'lucide-react'
import { Coin } from '../components/Art'
import { Page, TestnetNote } from '../components/Layout'
import { openExplorer } from '../components/TxStatus'
import { APP_VERSION, CHAIN_ID, CONTRACTS, NETWORK_NAME } from '../config'
import { shortAddr } from '../lib/format'

const NAMES: Record<keyof typeof CONTRACTS, string> = {
  token: 'Token TMP',
  stakingTier: 'Staking & Tier',
  rewardDistributor: 'Distributor Reward',
  airdrop: 'Airdrop',
  redeemBurn: 'Tukar (Redeem-Burn)',
  cardModule: 'Isi Kartu',
  accountPassport: 'Paspor Akun',
  testnetWallet: 'Dompet Likuiditas (testnet)',
}

export default function About() {
  return (
    <Page title="Tentang TMP" back overlap={44}>
      <section className="card flex flex-col items-center p-5 text-center">
        <Coin className="h-20 w-20" />
        <div className="mt-2 text-[20px] font-extrabold">TMP Wallet Testnet</div>
        <div className="text-sm text-redup">Versi {APP_VERSION}</div>
        <p className="mt-3 text-[13.5px] text-redup">
          Token Merah Putih adalah utility token: dipakai lewat tiga aksi, yaitu reward, stake, dan redeem. TMP bukan alat pembayaran dan bukan
          janji imbal hasil.
        </p>
      </section>

      <section className="card mt-4 p-4">
        <h2 className="mb-1 text-[15px] font-extrabold">Jaringan</h2>
        <p className="text-sm text-redup">
          {NETWORK_NAME} (chain {CHAIN_ID})
        </p>
        <h2 className="mb-1 mt-4 text-[15px] font-extrabold">Alamat kontrak</h2>
        <ul className="divide-y divide-garis">
          {(Object.keys(CONTRACTS) as (keyof typeof CONTRACTS)[]).map((k) => (
            <li key={k}>
              <button className="flex w-full items-center gap-2 py-2.5 text-left text-[13.5px]" onClick={() => openExplorer(`/address/${CONTRACTS[k]}`)}>
                <span className="flex-1 font-semibold">{NAMES[k]}</span>
                <span className="font-mono text-xs text-redup">{shortAddr(CONTRACTS[k])}</span>
                <ExternalLink size={14} className="text-redup" />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <TestnetNote className="mt-4" />
    </Page>
  )
}
