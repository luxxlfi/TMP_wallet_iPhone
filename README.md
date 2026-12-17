# TMP Wallet Testnet (APK Android)

Aplikasi dompet untuk penguji Token Merah Putih (TMP) di **BSC Testnet (chain 97)**. Tampilannya mengikuti mockup
prototype wallet. Semua angka saldo, stake, tier, dan riwayat dibaca langsung dari kontrak TMP di testnet, bukan data dummy.

> Token uji coba tidak memiliki nilai dan tidak dapat diperjualbelikan. Aplikasi ini hanya untuk testnet.

Ingin ikut mengembangkan, misalnya versi web untuk iPhone? Baca dulu [Panduan Kontributor](docs/PANDUAN-KONTRIBUTOR.md).

## Fitur

| Fitur | Status |
| --- | --- |
| Buat dompet baru (kunci dibuat di HP) / pulihkan dengan kunci privat | Nyata |
| PIN 6 angka untuk membuka aplikasi dan menyetujui setiap transaksi; terkunci otomatis setelah 2 menit di latar belakang | Nyata |
| Saldo TMP, saldo tBNB (biaya gas), total terkunci | Nyata (kontrak token & StakingTier) |
| Kirim TMP, Terima (alamat + kode QR) | Nyata |
| Kirim tBNB (biaya gas), misalnya dari dompet master ke penguji | Nyata (transaksi biasa, 21.000 gas) |
| Stake 3/12/36 bulan (bobot ×1/×2/×4) dalam satu transaksi (permit EIP-2612) | Nyata |
| Tier Warga/Penggerak/Pelopor/Tokoh dan poin tier | Nyata (`tierOf`, `tierPoints`, `tierThresholds`) |
| Token Terkunci: daftar kunci, tanggal buka, tarik ke dompet setelah masa kunci | Nyata |
| Aktivitas: riwayat event Transfer TMP, buka di BscScan | Nyata |
| Grafik di halaman Aset | Riwayat saldo TMP (bukan harga) |
| Reward, tukar poin/voucher, kafe, konser, TV, SuperApp | Tampilan saja (tahap 2, butuh server penawaran bertanda tangan) |

Yang sengaja **tidak** ada (sesuai whitepaper): harga Rupiah, tombol "Cairkan", pembayaran dengan TMP, imbal hasil stake.

## Struktur

```text
src/config.ts         alamat kontrak testnet, RPC, nama tier, durasi stake, MASTER_WALLETS
src/abi.ts            ABI token & StakingTier (diambil dari tmp-project/out)
src/lib/vault.ts      kunci privat terenkripsi AES-GCM (PBKDF2 300.000 iterasi dari PIN), disimpan di HP
src/lib/chain.ts      baca data (multicall), kirim, stake (permit), tarik, pesan error berbahasa Indonesia
src/lib/activity.ts   pemindaian riwayat Transfer per 9.000 blok; rentang yang gagal dicoba lagi otomatis
src/lib/wallet.tsx    state dompet, muat ulang tiap 15 detik, kunci otomatis
src/pages/*           layar aplikasi
android/              proyek Android (Capacitor 9)
```

## Membangun APK

Prasyarat di laptop ini: Node.js, JDK 21 (`C:\Program Files\Java\jdk-21.0.11`), Android SDK di `D:\Android`.

```bash
npm install
npm run typecheck
npm run sync                     # build web + salin ke android/
cd android
# PowerShell: $env:JAVA_HOME="C:\Program Files\Java\jdk-21.0.11"
./gradlew assembleDebug
```

Hasil: `android/app/build/outputs/apk/debug/app-debug.apk` (butuh Android 8.0 ke atas).

Pengaturan keamanan APK penguji: build debug dibuat **tidak debuggable** (`android/app/build.gradle`), inspeksi WebView
dimatikan (`capacitor.config.ts`), dan cadangan otomatis Android dimatikan (`AndroidManifest.xml` +
`res/xml/data_extraction_rules.xml`). Untuk men-debug di HP sendiri, ubah sementara `debuggable false` menjadi `true`.

**Penting untuk pembaruan:** APK debug ditandatangani dengan kunci debug di laptop ini
(`C:\Users\ASUS\.android\debug.keystore`). Pembaruan APK hanya bisa dipasang di atas versi lama bila ditandatangani
kunci yang sama. Jangan hapus file itu. Bila kunci berganti, penguji harus menghapus aplikasi lama dan memulihkan
dompet dengan kunci privat yang sudah mereka cadangkan. Naikkan `versionCode` di `android/app/build.gradle` setiap rilis.

## Uji lokal tanpa menyentuh testnet

Gunakan fork lokal (anvil) agar transaksi uji tidak masuk testnet sungguhan:

```bash
anvil --fork-url https://bsc-testnet-rpc.publicnode.com --chain-id 97 --block-base-fee-per-gas 0 --gas-price 100000000
VITE_RPC_URL=http://127.0.0.1:8545 npm run dev
```

Catatan: RPC publik hanya menyimpan state ±10.000 blok terakhir (±70 menit), jadi fork perlu dimulai ulang setelah itu.

## Sebelum dibagikan ke penguji

1. `MASTER_WALLETS` di `src/config.ts` berisi alamat dompet master (dompet di HP pengembang dan akun master di laptop),
   supaya kiriman dari alamat itu tampil sebagai "Token uji dari Dompet Master". Ubah daftar ini bila master berganti, lalu build ulang.
2. Dompet master menerima ±200 juta TMP dari TestnetWallet (blok likuiditas testnet) lewat transaksi Admin.
3. Setiap penguji mendapat 15 juta TMP + ±0,002 tBNB untuk biaya gas.

## Panduan singkat untuk penguji

1. Pasang `app-debug.apk` (izinkan "Pasang aplikasi tidak dikenal" untuk aplikasi pengirim file).
   Play Protect mungkin memberi peringatan karena aplikasi tidak berasal dari Play Store.
2. Buka aplikasi > **Buat Dompet Baru** > isi nama > buat PIN 6 angka.
3. **Simpan kunci privat** yang ditampilkan di tempat aman. Tanpa kunci ini dompet tidak bisa dipulihkan bila aplikasi
   terhapus atau HP berganti (data dompet sengaja tidak ikut cadangan Google).
4. Buka **Terima**, kirim alamat dompet ke admin untuk diisi token uji.
5. Coba: kirim TMP ke penguji lain, stake 3/12/36 bulan, lihat tier naik, lihat Token Terkunci dan Aktivitas.
6. Jangan pernah membagikan kunci privat atau PIN kepada siapa pun, termasuk admin.

## Keterbatasan yang diketahui

- Riwayat dibaca dari RPC publik; sebagian node membuang riwayat lama. Aplikasi mencatat rentang yang gagal dan
  mencoba lagi tiap 2 menit; riwayat lengkap selalu bisa dilihat di BscScan (tautan di halaman Aktivitas).
  Saldo, stake, dan tier tidak terpengaruh karena dibaca langsung dari kontrak.
- Menurut whitepaper §9.4, produk sungguhan memakai MPC. Kunci privat di HP hanya untuk uji coba testnet ini.
