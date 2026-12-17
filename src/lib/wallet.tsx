import { App as CapApp } from '@capacitor/app'
import { Preferences } from '@capacitor/preferences'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Address, Hex } from 'viem'
import { TGE_BLOCK } from '../config'
import { gapsToRanges, loadActivity, makeChunks, mergeItems, rangesToGaps, saveActivity, scanChunks, type ActItem } from './activity'
import { explainError, publicClient, readSnapshot, waitReceipt, type Snapshot } from './chain'
import { requestPersistentStorage } from './pwa'
import { createVault, loadVault, newPrivateKey, unlockKey, wipeVault, type VaultMeta } from './vault'

type ScanState = { active: boolean; done: number; total: number; incomplete: boolean }

export type TxResult = { hash: Hex; ok: boolean }

type WalletCtx = {
  ready: boolean
  meta: VaultMeta | null
  unlocked: boolean
  snapshot: Snapshot | null
  netError: string | null
  activity: ActItem[]
  scan: ScanState
  hideBalance: boolean
  toggleHide: () => void
  refresh: () => Promise<void>
  unlock: (pin: string) => Promise<void>
  lock: () => void
  createWallet: (name: string, pin: string) => Promise<Hex>
  importWallet: (privateKey: Hex, name: string, pin: string) => Promise<void>
  reloadMeta: () => Promise<void>
  wipe: () => Promise<void>
  /** Membuka kunci dengan PIN, menjalankan transaksi, mencatatnya, lalu menunggu konfirmasi. */
  runTx: (
    pin: string,
    build: (pk: Hex) => Promise<Hex>,
    record: Omit<ActItem, 'id' | 'hash' | 'block' | 'time' | 'status'>,
    onSent?: (hash: Hex) => void,
  ) => Promise<TxResult>
}

const Ctx = createContext<WalletCtx | null>(null)

const HIDE_KEY = 'tmp.hideBalance'
const AUTO_LOCK_MS = 2 * 60_000
const GAP_RETRY_MS = 2 * 60_000
const GAP_RETRY_BATCH = 6

export function WalletProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [meta, setMeta] = useState<VaultMeta | null>(null)
  const [unlocked, setUnlocked] = useState(false)
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [netError, setNetError] = useState<string | null>(null)
  const [activity, setActivity] = useState<ActItem[]>([])
  const [scan, setScan] = useState<ScanState>({ active: false, done: 0, total: 0, incomplete: false })
  const [hideBalance, setHideBalance] = useState(false)
  const scanning = useRef(false)
  const lastGapRetry = useRef(0)
  const backgroundAt = useRef<number | null>(null)

  useEffect(() => {
    ;(async () => {
      const m = await loadVault()
      setMeta(m)
      const { value } = await Preferences.get({ key: HIDE_KEY })
      setHideBalance(value === '1')
      setReady(true)
    })()
  }, [])

  const toggleHide = useCallback(() => {
    setHideBalance((h) => {
      void Preferences.set({ key: HIDE_KEY, value: h ? '0' : '1' })
      return !h
    })
  }, [])

  const scanActivity = useCallback(async (m: VaultMeta, latest: bigint) => {
    if (scanning.current) return
    scanning.current = true
    try {
      const store = await loadActivity(m.address, BigInt(m.startBlock))
      setActivity(store.items)
      const from = BigInt(store.lastScanned) + 1n
      const fresh = from <= latest ? makeChunks(from, latest) : []
      // Rentang yang dulu gagal dicoba lagi paling sering tiap 2 menit, sedikit demi sedikit.
      let gaps = gapsToRanges(store.gaps)
      let retry: typeof gaps = []
      if (gaps.length && Date.now() - lastGapRetry.current > GAP_RETRY_MS) {
        lastGapRetry.current = Date.now()
        retry = gaps.slice(0, GAP_RETRY_BATCH)
        gaps = gaps.slice(GAP_RETRY_BATCH)
      }
      if (!fresh.length && !retry.length) {
        setScan((s) => ({ ...s, incomplete: gaps.length > 0 }))
        return
      }
      const long = fresh.length > 2
      if (long) setScan({ active: true, done: 0, total: fresh.length, incomplete: false })
      const a = await scanChunks(m.address, fresh, 4, long ? (done, total) => setScan((s) => ({ ...s, done, total })) : undefined)
      const b = await scanChunks(m.address, retry, 2)
      const allGaps = [...a.failed, ...gaps, ...b.failed]
      // Muat ulang sebelum menyimpan agar catatan "menunggu" yang ditambah selama pindai tidak hilang.
      const latestStore = await loadActivity(m.address, BigInt(m.startBlock))
      const next = {
        lastScanned: (fresh.length ? latest : BigInt(store.lastScanned)).toString(),
        items: mergeItems(latestStore.items, [...a.items, ...b.items]),
        gaps: rangesToGaps(allGaps),
      }
      await saveActivity(m.address, next)
      setActivity(next.items)
      setScan({ active: false, done: 0, total: 0, incomplete: allGaps.length > 0 })
    } catch {
      setScan((s) => ({ ...s, active: false, incomplete: true }))
    } finally {
      scanning.current = false
    }
  }, [])

  const refresh = useCallback(async () => {
    if (!meta) return
    try {
      const snap = await readSnapshot(meta.address)
      setSnapshot(snap)
      setNetError(null)
      void scanActivity(meta, snap.block)
    } catch (e) {
      setNetError(explainError(e))
    }
  }, [meta, scanActivity])

  // Muat ulang berkala saat terbuka.
  useEffect(() => {
    if (!unlocked || !meta) return
    void refresh()
    const t = setInterval(() => void refresh(), 15_000)
    return () => clearInterval(t)
  }, [unlocked, meta, refresh])

  // Kunci otomatis bila aplikasi di latar belakang lebih dari 2 menit; muat ulang saat kembali.
  useEffect(() => {
    const h = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) {
        backgroundAt.current = Date.now()
        return
      }
      const away = backgroundAt.current ? Date.now() - backgroundAt.current : 0
      backgroundAt.current = null
      if (away > AUTO_LOCK_MS) setUnlocked(false)
      else void refresh()
    })
    return () => {
      void h.then((l) => l.remove())
    }
  }, [refresh])

  const unlock = useCallback(async (pin: string) => {
    await unlockKey(pin)
    setUnlocked(true)
  }, [])

  const lock = useCallback(() => setUnlocked(false), [])

  const createWallet = useCallback(async (name: string, pin: string) => {
    const pk = newPrivateKey()
    const block = await publicClient.getBlockNumber()
    const m = await createVault(pk, pin, name, block)
    // Di web: minta browser agar dompet terenkripsi tidak dihapus otomatis.
    void requestPersistentStorage()
    setMeta(m)
    setActivity([])
    setSnapshot(null)
    setUnlocked(true)
    return pk
  }, [])

  const importWallet = useCallback(async (pk: Hex, name: string, pin: string) => {
    const m = await createVault(pk, pin, name, TGE_BLOCK)
    void requestPersistentStorage()
    setMeta(m)
    setActivity([])
    setSnapshot(null)
    setUnlocked(true)
  }, [])

  const reloadMeta = useCallback(async () => setMeta(await loadVault()), [])

  const wipe = useCallback(async () => {
    await wipeVault()
    setMeta(null)
    setSnapshot(null)
    setActivity([])
    setUnlocked(false)
  }, [])

  const runTx = useCallback<WalletCtx['runTx']>(
    async (pin, build, record, onSent) => {
      if (!meta) throw new Error('Dompet belum siap.')
      const pk = await unlockKey(pin)
      const hash = await build(pk)
      onSent?.(hash)
      const pending: ActItem = { ...record, id: hash, hash, block: 0, time: Math.floor(Date.now() / 1000), status: 'pending' }
      const store = await loadActivity(meta.address, BigInt(meta.startBlock))
      const withPending = mergeItems(store.items, [])
      withPending.unshift(pending)
      await saveActivity(meta.address, { ...store, items: withPending })
      setActivity(withPending)
      const receipt = await waitReceipt(hash)
      const ok = receipt.status === 'success'
      const latest = await loadActivity(meta.address, BigInt(meta.startBlock))
      const items = latest.items.map((it) =>
        it.id === hash ? { ...it, status: ok ? ('confirmed' as const) : ('failed' as const), block: Number(receipt.blockNumber) } : it,
      )
      await saveActivity(meta.address, { ...latest, items })
      setActivity(items)
      void refresh()
      return { hash, ok }
    },
    [meta, refresh],
  )

  const value = useMemo<WalletCtx>(
    () => ({
      ready,
      meta,
      unlocked,
      snapshot,
      netError,
      activity,
      scan,
      hideBalance,
      toggleHide,
      refresh,
      unlock,
      lock,
      createWallet,
      importWallet,
      reloadMeta,
      wipe,
      runTx,
    }),
    [ready, meta, unlocked, snapshot, netError, activity, scan, hideBalance, toggleHide, refresh, unlock, lock, createWallet, importWallet, reloadMeta, wipe, runTx],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useWallet(): WalletCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useWallet di luar WalletProvider')
  return c
}

export type { Address }
