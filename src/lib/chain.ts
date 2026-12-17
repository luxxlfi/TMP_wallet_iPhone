import {
  BaseError,
  ContractFunctionRevertedError,
  InsufficientFundsError,
  createPublicClient,
  createWalletClient,
  fallback,
  http,
  parseSignature,
  type Address,
  type Hex,
} from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { bscTestnet } from 'viem/chains'
import { stakingAbi, tokenAbi } from '../abi'
import { CHAIN_ID, CONTRACTS, GAS_PRICE, LOGS_RPC_URL, RPC_URLS } from '../config'

export const chain = bscTestnet

const transport = fallback(RPC_URLS.map((url) => http(url, { timeout: 15_000, retryCount: 1 })))

export const publicClient = createPublicClient({ chain, transport, pollingInterval: 2_000 })
export const logsClient = createPublicClient({
  chain,
  transport: http(LOGS_RPC_URL, { timeout: 25_000, retryCount: 0 }),
})

export type Lock = {
  id: bigint
  amount: bigint
  start: number
  unlockAt: number
  durationId: number
  withdrawn: boolean
}

export type Snapshot = {
  block: bigint
  tmp: bigint
  bnb: bigint
  staked: bigint
  tierPoints: bigint
  tier: number
  thresholds: readonly [bigint, bigint, bigint]
  locks: Lock[]
  stakingPaused: boolean
  /** Waktu blok terakhir (detik), dipakai sebagai "sekarang" agar jam HP yang salah tidak berpengaruh. */
  chainTime: number
  updatedAt: number
}

/** Perkiraan waktu jaringan sekarang (detik): waktu blok terakhir + waktu yang berlalu sejak dibaca. */
export function chainNow(s: Snapshot | null): number {
  return s ? s.chainTime + (Date.now() - s.updatedAt) / 1000 : Date.now() / 1000
}

/** Membaca semua data dompet dari testnet dalam satu putaran (multicall). */
export async function readSnapshot(address: Address): Promise<Snapshot> {
  const st = { address: CONTRACTS.stakingTier, abi: stakingAbi } as const
  const [head, bnb, reads] = await Promise.all([
    publicClient.getBlock({ blockTag: 'latest' }),
    publicClient.getBalance({ address }),
    publicClient.multicall({
      allowFailure: false,
      contracts: [
        { address: CONTRACTS.token, abi: tokenAbi, functionName: 'balanceOf', args: [address] },
        { ...st, functionName: 'lockedBalanceOf', args: [address] },
        { ...st, functionName: 'tierPoints', args: [address] },
        { ...st, functionName: 'tierOf', args: [address] },
        { ...st, functionName: 'tierThresholds' },
        { ...st, functionName: 'activeLockIds', args: [address] },
        { ...st, functionName: 'paused' },
      ],
    }),
  ])
  const [tmp, staked, tierPoints, tier, thresholds, lockIds, stakingPaused] = reads

  let locks: Lock[] = []
  if (lockIds.length) {
    const raw = await publicClient.multicall({
      allowFailure: false,
      contracts: lockIds.map((id) => ({ ...st, functionName: 'getLock', args: [id] }) as const),
    })
    locks = raw.map((l, i) => ({
      id: lockIds[i],
      amount: l.amount,
      start: Number(l.start),
      unlockAt: Number(l.unlockAt),
      durationId: l.durationId,
      withdrawn: l.withdrawn,
    }))
    locks.sort((a, b) => a.unlockAt - b.unlockAt)
  }

  return {
    block: head.number,
    chainTime: Number(head.timestamp),
    tmp,
    bnb,
    staked,
    tierPoints,
    tier: Number(tier),
    thresholds,
    locks,
    stakingPaused,
    updatedAt: Date.now(),
  }
}

function walletFor(privateKey: Hex) {
  const account = privateKeyToAccount(privateKey)
  return createWalletClient({ account, chain, transport })
}

/** Perkiraan biaya (tBNB, wei) untuk transfer TMP. */
export async function estimateTransferFee(from: Address, to: Address, amount: bigint): Promise<bigint> {
  const gas = await publicClient.estimateContractGas({
    account: from,
    address: CONTRACTS.token,
    abi: tokenAbi,
    functionName: 'transfer',
    args: [to, amount],
  })
  return gas * GAS_PRICE
}

// Setiap transaksi disimulasikan dulu (agar alasan gagal terbaca sebelum biaya keluar),
// lalu dikirim sebagai transaksi legacy dengan gas price tetap BSC.
export async function sendTmp(privateKey: Hex, to: Address, amount: bigint): Promise<Hex> {
  const wallet = walletFor(privateKey)
  const call = { address: CONTRACTS.token, abi: tokenAbi, functionName: 'transfer', args: [to, amount] } as const
  await publicClient.simulateContract({ ...call, account: wallet.account })
  return wallet.writeContract({ ...call, type: 'legacy', gasPrice: GAS_PRICE })
}

/** Stake dalam satu transaksi: tanda tangan izin EIP-2612 (permit) lalu stakeWithPermit. */
/** Perkiraan biaya kirim tBNB (alamat biasa memakai 21.000 gas). */
export async function estimateBnbFee(from: Address, to: Address, value: bigint): Promise<bigint> {
  const gas = await publicClient.estimateGas({ account: from, to, value })
  return gas * GAS_PRICE
}

/** Kirim tBNB, misalnya dari dompet master ke penguji untuk biaya gas. */
export async function sendBnb(privateKey: Hex, to: Address, value: bigint): Promise<Hex> {
  const wallet = walletFor(privateKey)
  const gas = await publicClient.estimateGas({ account: wallet.account, to, value })
  return wallet.sendTransaction({ to, value, gas, type: 'legacy', gasPrice: GAS_PRICE })
}

export async function stakeTmp(privateKey: Hex, amount: bigint, durationId: number): Promise<Hex> {
  const wallet = walletFor(privateKey)
  const owner = wallet.account.address
  const nonce = await publicClient.readContract({
    address: CONTRACTS.token,
    abi: tokenAbi,
    functionName: 'nonces',
    args: [owner],
  })
  // Batas waktu izin dihitung dari waktu blok (bukan jam HP) agar tidak gagal bila jam HP salah.
  const head = await publicClient.getBlock({ blockTag: 'latest' })
  const deadline = head.timestamp + 60n * 60n
  const signature = await wallet.account.signTypedData({
    domain: { name: 'Token Merah Putih', version: '1', chainId: CHAIN_ID, verifyingContract: CONTRACTS.token },
    types: {
      Permit: [
        { name: 'owner', type: 'address' },
        { name: 'spender', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'nonce', type: 'uint256' },
        { name: 'deadline', type: 'uint256' },
      ],
    },
    primaryType: 'Permit',
    message: { owner, spender: CONTRACTS.stakingTier, value: amount, nonce, deadline },
  })
  const { r, s, v, yParity } = parseSignature(signature)
  const vNum = v !== undefined ? Number(v) : yParity + 27
  const call = {
    address: CONTRACTS.stakingTier,
    abi: stakingAbi,
    functionName: 'stakeWithPermit',
    args: [amount, durationId, deadline, vNum, r, s],
  } as const
  await publicClient.simulateContract({ ...call, account: wallet.account })
  return wallet.writeContract({ ...call, type: 'legacy', gasPrice: GAS_PRICE })
}

export async function withdrawLocks(privateKey: Hex, lockIds: bigint[]): Promise<Hex> {
  const wallet = walletFor(privateKey)
  if (lockIds.length === 1) {
    const call = { address: CONTRACTS.stakingTier, abi: stakingAbi, functionName: 'withdraw', args: [lockIds[0]] } as const
    await publicClient.simulateContract({ ...call, account: wallet.account })
    return wallet.writeContract({ ...call, type: 'legacy', gasPrice: GAS_PRICE })
  }
  const call = { address: CONTRACTS.stakingTier, abi: stakingAbi, functionName: 'withdrawMany', args: [lockIds] } as const
  await publicClient.simulateContract({ ...call, account: wallet.account })
  return wallet.writeContract({ ...call, type: 'legacy', gasPrice: GAS_PRICE })
}

export async function waitReceipt(hash: Hex) {
  return publicClient.waitForTransactionReceipt({ hash, timeout: 180_000 })
}

const REVERT_TEXT: Record<string, string> = {
  ERC20InsufficientBalance: 'Saldo TMP tidak cukup.',
  ERC20InvalidReceiver: 'Alamat tujuan tidak valid.',
  ModuleIsPaused: 'Fitur staking sedang dihentikan sementara oleh pengelola.',
  TooManyActiveLocks: 'Batas 64 kunci aktif sudah tercapai.',
  LockNotExpired: 'Masa kunci belum berakhir.',
  ZeroAmount: 'Jumlah harus lebih dari 0.',
  NotLockOwner: 'Kunci ini bukan milik dompet Anda.',
  LockAlreadyWithdrawn: 'Kunci ini sudah ditarik.',
}

/** Mengubah error viem menjadi pesan singkat berbahasa Indonesia. */
export function explainError(err: unknown): string {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError)
    if (revert instanceof ContractFunctionRevertedError) {
      const name = revert.data?.errorName ?? ''
      return REVERT_TEXT[name] ?? `Transaksi ditolak kontrak${name ? ` (${name})` : ''}.`
    }
    if (err.walk((e) => e instanceof InsufficientFundsError)) {
      return 'Saldo tBNB tidak cukup untuk biaya jaringan. Minta tBNB ke admin.'
    }
    const msg = err.shortMessage || err.message
    if (/fetch|network|timeout|timed out|HTTP request failed/i.test(msg)) {
      return 'Jaringan sedang bermasalah. Periksa internet lalu coba lagi.'
    }
    return msg
  }
  if (err instanceof Error) return err.message
  return 'Terjadi kesalahan.'
}
