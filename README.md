# TMP Wallet Testnet (versi iPhone)

Dompet untuk penguji Token Merah Putih (TMP) di **BSC Testnet (chain 97)**, dalam bentuk aplikasi web yang dipasang ke
Layar Utama iPhone. Semua saldo, stake, tier, dan riwayat dibaca langsung dari kontrak TMP di testnet.

> Token uji coba tidak memiliki nilai dan tidak dapat diperjualbelikan. Aplikasi ini hanya untuk testnet.

Alamat aplikasi: **https://tmp-wallet-iphone.vercel.app**

## Cara memasang di iPhone

1. Buka alamat di atas dengan **Safari** (bukan Chrome atau browser lain).
2. Ketuk tombol **Bagikan** (kotak dengan panah ke atas di bagian bawah layar).
3. Pilih **Tambahkan ke Layar Utama**, lalu ketuk **Tambah**.
4. Buka aplikasi dari ikon **TMP Wallet** di Layar Utama. Selanjutnya selalu buka dari ikon itu.

Penyimpanan tab Safari dan aplikasi Layar Utama terpisah. Dompet yang dibuat di tab Safari tidak muncul di ikon Layar
Utama, dan Safari bisa menghapus data situs yang tidak dibuka 7 hari. Karena itu layar awal menampilkan petunjuk pasang
dulu bila aplikasi masih dibuka dari tab Safari.

## Cara memakai

1. **Buat Dompet Baru** > isi nama > buat PIN 6 angka.
2. **Simpan kunci privat** yang ditampilkan. Ini satu-satunya cara memulihkan dompet bila aplikasi dihapus atau ganti HP.
3. Buka **Terima**, salin alamat dompet, kirim ke admin untuk diisi TMP uji dan sedikit tBNB (biaya transaksi).
4. Coba kirim TMP, stake 3/12/36 bulan, lihat tier naik, buka Token Terkunci dan Aktivitas.
5. Jangan pernah membagikan kunci privat atau PIN kepada siapa pun, termasuk admin.

## Fitur

| Fitur | Status |
| --- | --- |
| Buat dompet baru (kunci dibuat di perangkat) / pulihkan dengan kunci privat | Nyata |
| PIN 6 angka untuk membuka aplikasi dan menyetujui transaksi; terkunci otomatis setelah 2 menit di latar belakang | Nyata |
| Saldo TMP, saldo tBNB (biaya gas), total terkunci | Nyata (kontrak token & StakingTier) |
| Kirim TMP dan tBNB, Terima (alamat + kode QR, salin, bagikan) | Nyata |
| Stake 3/12/36 bulan (bobot ×1/×2/×4) dalam satu transaksi (permit EIP-2612) | Nyata |
| Tier Warga/Penggerak/Pelopor/Tokoh dan poin tier | Nyata |
| Token Terkunci: daftar kunci, tanggal buka, tarik setelah masa kunci | Nyata |
| Aktivitas: riwayat event Transfer TMP, buka di BscScan | Nyata |
| Grafik di halaman Aset | Riwayat saldo TMP (bukan harga) |
| Reward, tukar poin/voucher, kafe, konser, TV, SuperApp | Tampilan saja (tahap berikutnya) |

Yang sengaja **tidak** ada (sesuai whitepaper): harga Rupiah, tombol "Cairkan", pembayaran dengan TMP, imbal hasil stake.

## Cara kerja

- Aplikasi web statis: Vite + React + TypeScript + Tailwind, dengan viem untuk blockchain. Tidak ada server atau
  backend milik kita; hosting hanya menyajikan file statis.
- Browser langsung membaca data dan mengirim transaksi ke RPC publik BSC Testnet. Saldo, transaksi, dan kunci tidak
  pernah lewat hosting.
- Kunci privat dibuat di perangkat, dienkripsi AES-GCM 256 dengan kunci turunan PIN (PBKDF2-SHA256, 300.000
  iterasi), lalu disimpan di `localStorage` aplikasi. Setelah dompet dibuat, aplikasi meminta penyimpanan permanen ke
  browser (`navigator.storage.persist`).
- Enkripsi memakai Web Crypto yang hanya tersedia lewat HTTPS atau `localhost`.

## Struktur

```text
index.html             meta tag iPhone (apple-touch-icon, mode layar penuh), tautan manifest
public/manifest.webmanifest  nama, ikon, warna, mode standalone
public/icons/          ikon aplikasi (dibuat dari public/images/logo-coin.png dengan latar merah)
src/config.ts          jaringan, RPC, alamat kontrak, MASTER_WALLETS, durasi stake, APP_VERSION
src/abi.ts             ABI token TMP dan StakingTier
src/lib/vault.ts       membuat, menyimpan, dan membuka kunci terenkripsi; hitungan PIN salah
src/lib/chain.ts       baca data (multicall), kirim TMP/tBNB, stake (permit), tarik, pesan error
src/lib/activity.ts    riwayat transaksi dari event Transfer, per 9.000 blok
src/lib/wallet.tsx     state dompet, muat ulang tiap 15 detik, kunci otomatis
src/lib/platform.ts    penyimpanan, papan klip, bagikan, buka tautan (API web)
src/lib/pwa.ts         deteksi iPhone dan mode Layar Utama, minta penyimpanan permanen
src/components/        Layout, PinPad, Sheet, TxStatus, Art
src/pages/             layar aplikasi; rute di src/App.tsx (HashRouter)
```

## Pengembangan

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck
npm run build        # hasil di dist/
npm run preview
```

Untuk mencoba di iPhone, pakai alamat HTTPS dari Vercel. Membuka `http://192.168.x.x:5173` dari iPhone tidak bisa
dipakai untuk membuat atau membuka dompet karena Web Crypto butuh konteks aman.

### Deploy

Proyek tersambung ke Vercel. Setiap push ke `main` otomatis dibangun dan dipublikasikan ke alamat di atas. Pengaturan:
framework Vite, perintah build `npm run build`, folder output `dist`, tanpa aturan rewrite (aplikasi memakai HashRouter).

### Uji lokal tanpa menyentuh testnet

```bash
anvil --fork-url https://bsc-testnet-rpc.publicnode.com --chain-id 97 --block-base-fee-per-gas 0 --gas-price 100000000
VITE_RPC_URL=http://127.0.0.1:8545 npm run dev
```

## Keamanan

- Tidak ada `console.log`, pengiriman, atau penyimpanan kunci privat dan PIN dalam bentuk terbuka.
- Tidak ada skrip pihak ketiga (analytics, chat, iklan, CDN). Di dompet web, skrip apa pun bisa membaca isi halaman.
- Repo ini tidak membutuhkan rahasia apa pun. File `.env*` diabaikan git.
- PIN 6 angka melindungi dari pemakaian sembarangan, bukan dari peretas yang memegang salinan penyimpanan perangkat.
  Untuk mainnet, whitepaper §9.4 meminta dompet MPC.

## Keterbatasan yang diketahui

- Riwayat dibaca dari RPC publik; sebagian node membuang riwayat lama. Aplikasi mencatat rentang yang gagal dan
  mencoba lagi tiap 2 menit. Riwayat lengkap selalu bisa dilihat di BscScan.
- Dompet terikat ke alamat situs. Bila alamat situs berganti, pengguna harus memulihkan dompet dengan kunci privat.
