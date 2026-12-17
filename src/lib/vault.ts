import { Preferences } from '@capacitor/preferences'
import type { Address, Hex } from 'viem'
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts'

/**
 * Penyimpanan kunci dompet di HP.
 * Kunci privat dibuat di perangkat, dienkripsi AES-GCM 256 dengan kunci turunan PIN (PBKDF2-SHA256),
 * lalu disimpan di penyimpanan aplikasi. Kunci tidak pernah dikirim ke mana pun.
 * Catatan testnet: PIN 6 angka melindungi dari pemakaian sembarangan, bukan dari peretas yang
 * memegang salinan penyimpanan HP. Untuk mainnet, whitepaper §9.4 meminta dompet MPC.
 */

const VAULT_KEY = 'tmp.vault.v1'
const FAIL_KEY = 'tmp.pin.fail'
const ITERATIONS = 300_000

export type VaultMeta = {
  address: Address
  name: string
  /** Blok awal pemindaian riwayat (string desimal). */
  startBlock: string
  createdAt: number
}

type Stored = VaultMeta & { v: 1; salt: string; iv: string; ct: string; iter: number }

export class WrongPinError extends Error {
  constructor() {
    super('PIN salah.')
  }
}

export class PinLockedError extends Error {
  constructor(public readonly seconds: number) {
    super(`Terlalu banyak percobaan. Coba lagi dalam ${seconds} detik.`)
  }
}

const enc = new TextEncoder()
const dec = new TextDecoder()
const toB64 = (u8: Uint8Array) => btoa(String.fromCharCode(...u8))
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function deriveKey(pin: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function readStored(): Promise<Stored | null> {
  const { value } = await Preferences.get({ key: VAULT_KEY })
  return value ? (JSON.parse(value) as Stored) : null
}

async function encryptKey(privateKey: Hex, pin: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(pin, salt, ITERATIONS)
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(privateKey)))
  return { salt: toB64(salt), iv: toB64(iv), ct: toB64(ct), iter: ITERATIONS }
}

export function isValidPrivateKey(value: string): value is Hex {
  return /^0x[0-9a-fA-F]{64}$/.test(value.trim())
}

export function normalizePrivateKey(value: string): Hex {
  const v = value.trim()
  return (v.startsWith('0x') ? v : `0x${v}`) as Hex
}

export const newPrivateKey = (): Hex => generatePrivateKey()

export async function loadVault(): Promise<VaultMeta | null> {
  const s = await readStored()
  return s ? { address: s.address, name: s.name, startBlock: s.startBlock, createdAt: s.createdAt } : null
}

export async function createVault(privateKey: Hex, pin: string, name: string, startBlock: bigint): Promise<VaultMeta> {
  const address = privateKeyToAccount(privateKey).address
  const meta: VaultMeta = { address, name: name.trim() || 'Penguji TMP', startBlock: startBlock.toString(), createdAt: Date.now() }
  const stored: Stored = { v: 1, ...meta, ...(await encryptKey(privateKey, pin)) }
  await Preferences.set({ key: VAULT_KEY, value: JSON.stringify(stored) })
  await Preferences.remove({ key: FAIL_KEY })
  return meta
}

async function failState(): Promise<{ count: number; until: number }> {
  const { value } = await Preferences.get({ key: FAIL_KEY })
  return value ? JSON.parse(value) : { count: 0, until: 0 }
}

/** Membuka kunci privat dengan PIN. Lima kali salah berturut-turut memicu jeda yang makin lama. */
export async function unlockKey(pin: string): Promise<Hex> {
  const s = await readStored()
  if (!s) throw new Error('Dompet belum dibuat di HP ini.')
  const fail = await failState()
  const wait = Math.ceil((fail.until - Date.now()) / 1000)
  if (wait > 0) throw new PinLockedError(wait)
  try {
    const key = await deriveKey(pin, fromB64(s.salt), s.iter)
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(s.iv) }, key, fromB64(s.ct))
    await Preferences.remove({ key: FAIL_KEY })
    return dec.decode(pt) as Hex
  } catch {
    const count = fail.count + 1
    const until = count >= 5 ? Date.now() + Math.min(30_000 * 2 ** (count - 5), 15 * 60_000) : 0
    await Preferences.set({ key: FAIL_KEY, value: JSON.stringify({ count, until }) })
    throw new WrongPinError()
  }
}

export async function changePin(oldPin: string, newPin: string): Promise<void> {
  const s = await readStored()
  if (!s) throw new Error('Dompet belum dibuat di HP ini.')
  const privateKey = await unlockKey(oldPin)
  const stored: Stored = { ...s, ...(await encryptKey(privateKey, newPin)) }
  await Preferences.set({ key: VAULT_KEY, value: JSON.stringify(stored) })
}

export async function renameVault(name: string): Promise<void> {
  const s = await readStored()
  if (!s) return
  await Preferences.set({ key: VAULT_KEY, value: JSON.stringify({ ...s, name: name.trim() || s.name }) })
}

export async function wipeVault(): Promise<void> {
  const s = await readStored()
  await Preferences.remove({ key: VAULT_KEY })
  await Preferences.remove({ key: FAIL_KEY })
  if (s) await Preferences.remove({ key: `tmp.activity.${s.address.toLowerCase()}` })
}
