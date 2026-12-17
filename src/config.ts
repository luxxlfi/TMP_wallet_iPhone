import type { Address } from 'viem'

/**
 * Konfigurasi jaringan & kontrak TMP di BSC Testnet (chain 97).
 * Alamat kontrak diambil dari tmp-project/deployments/97-bsc-testnet.json.
 */

export const NETWORK_NAME = 'BSC Testnet'
export const CHAIN_ID = 97
export const EXPLORER = 'https://testnet.bscscan.com'

/** Untuk uji lokal (anvil --fork-url ...): isi VITE_RPC_URL saat `npm run dev`/`vite build`. */
const RPC_OVERRIDE = (import.meta.env.VITE_RPC_URL as string | undefined)?.trim() || ''

/** RPC publik BNB Chain untuk membaca saldo dan mengirim transaksi. */
export const RPC_URLS: string[] = RPC_OVERRIDE
  ? [RPC_OVERRIDE]
  : [
      'https://data-seed-prebsc-1-s1.bnbchain.org:8545',
      'https://data-seed-prebsc-2-s1.bnbchain.org:8545',
      'https://bsc-testnet-rpc.publicnode.com',
    ]

/** RPC yang melayani eth_getLogs (riwayat aktivitas). PublicNode: maksimal 10.000 blok per permintaan. */
export const LOGS_RPC_URL = RPC_OVERRIDE || 'https://bsc-testnet-rpc.publicnode.com'
export const LOGS_BLOCK_RANGE = 9_000n

/** BSC testnet memakai transaksi legacy dengan harga gas 0,1 gwei. */
export const GAS_PRICE = 100_000_000n

/** Blok TGE testnet (8 Des 2026, 03.57 WIB): awal pemindaian riwayat untuk dompet yang dipulihkan. */
export const TGE_BLOCK = 147_154_045n

export const CONTRACTS = {
  token: '0x43acbD416796408Dc7D2Cac207fc1e62EF697253',
  stakingTier: '0x7cfBdD2916A6602c4b27bC9d1f75C1D50409F94f',
  rewardDistributor: '0x82EdE4F3bC6082761d36D78C03beEd20CFbA9194',
  airdrop: '0xF83C2E6543Af41cf3B8e207563C412634FD94fb7',
  redeemBurn: '0x347d68Fda5C14aa835B3250C4De43A5C7F16cF9d',
  cardModule: '0x5229603641C30803afe5fD84508ea4D0f4E54dfa',
  accountPassport: '0xE8dF27F6244ffBCF150C2B624149B8503342A096',
  testnetWallet: '0xB1A73f2d1cE225bA097C70D6d0b40933e67960A7',
} as const satisfies Record<string, Address>

/**
 * Dompet master pembagi token uji. Kiriman dari alamat-alamat ini tampil sebagai
 * "Token uji dari Dompet Master" di Aktivitas.
 * - 0x0f3a…a291: dompet master di aplikasi ini, di HP pengembang (pembagi token ke penguji).
 * - 0xb9ba…F19D: akun master di laptop pengembang (keystore Foundry "master"), pengisi dompet HP.
 */
export const MASTER_WALLETS: Address[] = [
  '0x0f3aaF5B204F4416d0472ddFeB457497aAc6a291',
  '0xb9ba51b228dee62627E49473995abADcb7c3F19D',
]

export const TOKEN_SYMBOL = 'TMP'
export const TOKEN_DECIMALS = 18

export const TIER_NAMES = ['Warga', 'Penggerak', 'Pelopor', 'Tokoh'] as const

/** Durasi kunci staking (WP §8.8 Tabel 15). 1 bulan = 365 hari / 12. */
export const DURATIONS = [
  { id: 0, label: '3 bulan', months: 3, multiplier: 1 },
  { id: 1, label: '12 bulan', months: 12, multiplier: 2 },
  { id: 2, label: '36 bulan', months: 36, multiplier: 4 },
] as const

export const MONTH_SECONDS = (365 * 24 * 60 * 60) / 12

export const APP_VERSION = '0.1.2-testnet'
