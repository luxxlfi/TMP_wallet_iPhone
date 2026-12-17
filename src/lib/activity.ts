import { Preferences } from '@capacitor/preferences'
import { parseAbiItem, type Address, type Hex } from 'viem'
import { CONTRACTS, LOGS_BLOCK_RANGE, MASTER_WALLETS } from '../config'
import { logsClient, publicClient } from './chain'

/**
 * Riwayat aktivitas TMP: dipindai dari event Transfer di testnet (eth_getLogs) secara bertahap,
 * digabung dengan catatan lokal transaksi yang baru dikirim dari HP ini (status menunggu).
 */

export type ActKind = 'in' | 'out' | 'outBnb' | 'stake' | 'unstake' | 'reward' | 'airdrop' | 'burn' | 'redeem' | 'card' | 'master'

export type ActItem = {
  id: string
  hash: Hex
  block: number
  time: number
  kind: ActKind
  counterparty: Address
  /** Jumlah wei sebagai string desimal (selalu positif). */
  amount: string
  status: 'pending' | 'confirmed' | 'failed'
  durationId?: number
}

/** Rentang blok [dari, sampai] yang gagal dipindai dan perlu dicoba lagi. */
export type Gap = [string, string]

export type ActivityStore = { lastScanned: string; items: ActItem[]; gaps?: Gap[] }

const transferEvent = parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)')
const ZERO = '0x0000000000000000000000000000000000000000'
const storeKey = (a: Address) => `tmp.activity.${a.toLowerCase()}`
const same = (a?: string | null, b?: string | null) => !!a && !!b && a.toLowerCase() === b.toLowerCase()

export async function loadActivity(address: Address, startBlock: bigint): Promise<ActivityStore> {
  const { value } = await Preferences.get({ key: storeKey(address) })
  if (value) return JSON.parse(value) as ActivityStore
  return { lastScanned: (startBlock - 1n).toString(), items: [] }
}

export async function saveActivity(address: Address, store: ActivityStore): Promise<void> {
  await Preferences.set({ key: storeKey(address), value: JSON.stringify(store) })
}

export function classify(me: Address, from: Address, to: Address): { kind: ActKind; counterparty: Address } {
  if (same(from, me)) {
    if (same(to, CONTRACTS.stakingTier)) return { kind: 'stake', counterparty: to }
    if (same(to, CONTRACTS.redeemBurn)) return { kind: 'redeem', counterparty: to }
    if (same(to, CONTRACTS.cardModule)) return { kind: 'card', counterparty: to }
    if (same(to, ZERO)) return { kind: 'burn', counterparty: to }
    return { kind: 'out', counterparty: to }
  }
  if (same(from, CONTRACTS.stakingTier)) return { kind: 'unstake', counterparty: from }
  if (same(from, CONTRACTS.rewardDistributor)) return { kind: 'reward', counterparty: from }
  if (same(from, CONTRACTS.airdrop)) return { kind: 'airdrop', counterparty: from }
  if (MASTER_WALLETS.some((m) => same(from, m)) || same(from, CONTRACTS.testnetWallet)) return { kind: 'master', counterparty: from }
  return { kind: 'in', counterparty: from }
}

/** Jumlah bertanda untuk saldo total (stake/tarik stake tidak mengubah total aset). */
export function signedDelta(item: ActItem): bigint {
  const v = BigInt(item.amount)
  switch (item.kind) {
    case 'in':
    case 'master':
    case 'reward':
    case 'airdrop':
      return v
    case 'out':
    case 'burn':
    case 'redeem':
    case 'card':
      return -v
    default:
      return 0n
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function withRetry<T>(fn: () => Promise<T>, attempts = 4): Promise<T> {
  let last: unknown
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn()
    } catch (e) {
      last = e
      await sleep(600 * (i + 1))
    }
  }
  throw last
}

const blockTimeCache = new Map<bigint, number>()

async function blockTime(n: bigint): Promise<number> {
  const hit = blockTimeCache.get(n)
  if (hit) return hit
  const b = await withRetry(() => publicClient.getBlock({ blockNumber: n }))
  const t = Number(b.timestamp)
  blockTimeCache.set(n, t)
  return t
}

async function scanChunk(me: Address, from: bigint, to: bigint, attempts: number): Promise<ActItem[]> {
  const base = { address: CONTRACTS.token, event: transferEvent, fromBlock: from, toBlock: to } as const
  const [outLogs, inLogs] = await Promise.all([
    withRetry(() => logsClient.getLogs({ ...base, args: { from: me } }), attempts),
    withRetry(() => logsClient.getLogs({ ...base, args: { to: me } }), attempts),
  ])
  const items: ActItem[] = []
  for (const log of [...outLogs, ...inLogs]) {
    if (!log.args.from || !log.args.to || log.args.value === undefined || log.blockNumber === null) continue
    if (same(log.args.from, log.args.to)) continue
    const { kind, counterparty } = classify(me, log.args.from, log.args.to)
    items.push({
      id: `${log.transactionHash}:${log.logIndex}`,
      hash: log.transactionHash!,
      block: Number(log.blockNumber),
      time: await blockTime(log.blockNumber),
      kind,
      counterparty,
      amount: log.args.value.toString(),
      status: 'confirmed',
    })
  }
  return items
}

export type Range = [bigint, bigint]

/** Memecah blok from..to menjadi potongan LOGS_BLOCK_RANGE (batas RPC publik). */
export function makeChunks(from: bigint, to: bigint): Range[] {
  const chunks: Range[] = []
  for (let s = from; s <= to; s += LOGS_BLOCK_RANGE) {
    const e = s + LOGS_BLOCK_RANGE - 1n
    chunks.push([s, e > to ? to : e])
  }
  return chunks
}

export const gapsToRanges = (g: Gap[] = []): Range[] => g.map(([a, b]) => [BigInt(a), BigInt(b)])
export const rangesToGaps = (r: Range[]): Gap[] => r.map(([a, b]) => [a.toString(), b.toString()])

/**
 * Memindai potongan blok, 3 sekaligus. Potongan yang gagal (mis. node RPC publik sudah membuang
 * riwayat lama) dikembalikan di `failed` untuk dicoba lagi nanti; hasil potongan lain tetap dipakai.
 */
export async function scanChunks(
  me: Address,
  chunks: Range[],
  attempts: number,
  onProgress?: (done: number, total: number) => void,
): Promise<{ items: ActItem[]; failed: Range[] }> {
  const items: ActItem[] = []
  const failed: Range[] = []
  for (let i = 0; i < chunks.length; i += 3) {
    const batch = chunks.slice(i, i + 3)
    const results = await Promise.allSettled(batch.map(([s, e]) => scanChunk(me, s, e, attempts)))
    results.forEach((r, j) => (r.status === 'fulfilled' ? items.push(...r.value) : failed.push(batch[j])))
    onProgress?.(Math.min(i + 3, chunks.length), chunks.length)
  }
  return { items, failed }
}

/** Gabung hasil pindai dengan data lama; catatan lokal (id = hash) diganti versi on-chain. */
export function mergeItems(existing: ActItem[], incoming: ActItem[]): ActItem[] {
  const map = new Map<string, ActItem>()
  for (const it of existing) map.set(it.id, it)
  const chainHashes = new Set(incoming.map((i) => i.hash.toLowerCase()))
  for (const [id, it] of map) {
    if (id === it.hash && chainHashes.has(it.hash.toLowerCase())) map.delete(id)
  }
  for (const it of incoming) map.set(it.id, it)
  return [...map.values()].sort((a, b) => b.time - a.time || b.block - a.block)
}

export function kindLabel(item: ActItem): string {
  switch (item.kind) {
    case 'in':
      return 'Terima TMP'
    case 'out':
      return 'Kirim TMP'
    case 'outBnb':
      return 'Kirim tBNB'
    case 'master':
      return 'Token uji dari Dompet Master'
    case 'stake':
      return 'Stake TMP'
    case 'unstake':
      return 'Tarik stake ke dompet'
    case 'reward':
      return 'Klaim reward'
    case 'airdrop':
      return 'Airdrop'
    case 'burn':
      return 'Token dibakar'
    case 'redeem':
      return 'Tukar benefit (dibakar)'
    case 'card':
      return 'Isi kartu (dibakar)'
  }
}

export const isIncoming = (k: ActKind) => k === 'in' || k === 'master' || k === 'reward' || k === 'airdrop' || k === 'unstake'
