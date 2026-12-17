# Panduan Kontributor: TMP Wallet Testnet

Panduan ini untuk developer yang bergabung ke repo ini, terutama untuk membuat **versi web yang bisa dipakai di iPhone**.
Baca sampai selesai sebelum mulai. Bagian 6 (aturan) wajib dipatuhi.

> Aplikasi ini hanya untuk **BSC Testnet (chain 97)**. TMP di sini adalah token uji: tidak bernilai dan tidak bisa
> diperjualbelikan.

## 1. Gambaran singkat

- Aplikasinya adalah aplikasi web: Vite + React + TypeScript + Tailwind, dengan viem untuk blockchain.
- Versi Android (APK) membungkus aplikasi web yang sama dengan Capacitor 9. Versi iPhone memakai aplikasi web yang sama,
  di-hosting di Vercel dan dipasang ke Layar Utama sebagai PWA.
- Tidak ada server atau backend milik kita. Aplikasi membaca data dan mengirim transaksi langsung ke RPC publik BSC
  Testnet. Hosting hanya menyajikan file statis; saldo, transaksi, dan kunci tidak pernah lewat hosting.
- Kunci privat dibuat di perangkat pengguna, dienkripsi AES-GCM dengan kunci dari PIN 6 angka (PBKDF2-SHA256,
  300.000 iterasi), lalu disimpan lewat `@capacitor/preferences`. Di browser, penyimpanan ini otomatis memakai
  `localStorage` (kunci `CapacitorStorage.tmp.vault.v1`).
- Satu kode untuk dua platform: semua yang di-merge ke `main` ikut masuk APK berikutnya.

```text
APK (Android): [aplikasi di HP] ⇄ RPC publik BSC Testnet ⇄ kontrak TMP
Web (iPhone):  [Safari] ← file statis dari Vercel
               [Safari] ⇄ RPC publik BSC Testnet ⇄ kontrak TMP
```

## 2. Yang perlu disiapkan

| Kebutuhan | Keterangan |
| --- | --- |
| Akun GitHub | Terima undangan collaborator dari pemilik repo |
| Git dan Node.js 22 atau lebih baru | Pemilik repo memakai Node 24 |
| Editor | Misalnya VS Code |
| iPhone sungguhan | Wajib untuk menguji Safari dan PWA |
| Link uji Vercel | Repo disambungkan ke Vercel; setiap push ke branch otomatis membuat link uji HTTPS |

**Tidak perlu:** Android SDK, Java, Mac, Xcode, atau kunci apa pun.

## 3. Menjalankan di laptop

```bash
git clone https://github.com/Achmad-ikwanul-mushthofa/wallet-blockchain.git
cd wallet-blockchain
npm install
npm run dev          # buka http://localhost:5173
```

- Secara bawaan aplikasi tersambung ke **BSC Testnet sungguhan**. Saldo dan riwayat yang tampil adalah data asli, dan
  transaksi yang dikirim benar-benar masuk testnet (memakai token uji di dompetmu sendiri).
- Pakai mode tampilan HP di DevTools browser, misalnya 390×844 untuk ukuran iPhone.
- Perintah lain: `npm run typecheck`, `npm run build` (hasil di `dist/`), dan `npm run preview`.
- Untuk menguji tanpa menyentuh testnet (fork lokal dengan anvil dari Foundry), lihat bagian
  "Uji lokal tanpa menyentuh testnet" di [README](../README.md). Ini opsional.

### Jebakan penting: di iPhone wajib HTTPS

Enkripsi dompet memakai Web Crypto (`crypto.subtle`), yang hanya tersedia di konteks aman: HTTPS atau `localhost`.
Membuka `http://192.168.x.x:5173` dari iPhone **tidak bisa dipakai untuk membuat atau membuka dompet**.
Untuk mencoba di iPhone, pakai link uji Vercel.

## 4. Struktur kode

```text
src/config.ts        jaringan, RPC, alamat kontrak, MASTER_WALLETS, durasi stake, APP_VERSION
src/abi.ts           ABI token TMP dan StakingTier
src/lib/vault.ts     membuat, menyimpan, dan membuka kunci terenkripsi; hitungan PIN salah
src/lib/chain.ts     baca data, kirim TMP/tBNB, stake (permit), tarik stake, pesan error
src/lib/activity.ts  riwayat transaksi dari event Transfer
src/lib/wallet.tsx   state dompet, muat ulang tiap 15 detik, kunci otomatis setelah 2 menit di latar belakang
src/lib/format.ts    format angka Indonesia (titik ribuan, koma desimal)
src/lib/back.ts      penanganan tombol kembali
src/components/      Layout (header, tombol kembali, menu bawah), PinPad, Sheet, TxStatus, Art
src/pages/           layar aplikasi; rute ada di src/App.tsx (HashRouter: /#/kirim, /#/stake, dan seterusnya)
android/             proyek Android (Capacitor); tidak perlu disentuh untuk versi web
docs/                panduan penguji (PDF) beserta sumbernya
```

Plugin Capacitor yang dipakai (`app`, `preferences`, `clipboard`, `share`, `browser`) punya implementasi web, jadi kode
yang sama jalan di browser. Bila menambah fitur yang hanya ada di satu platform, bedakan dengan
`Capacitor.isNativePlatform()` atau `Capacitor.getPlatform()`.

## 5. Tugas versi iPhone (PWA)

Urutan yang disarankan:

1. **Manifest dan ikon.**
   - Buat `public/manifest.webmanifest` berisi `name`, `short_name`, `start_url: "./"`, `display: "standalone"`,
     `theme_color: "#a50d22"`, `background_color`, dan ikon 192 serta 512 px.
   - Buat `apple-touch-icon` 180×180. Ambil gambarnya dari `public/images/logo-coin.png`.
   - Di `index.html` tambahkan `<link rel="manifest">`, `<link rel="apple-touch-icon">`,
     `<meta name="apple-mobile-web-app-capable" content="yes">`, `apple-mobile-web-app-title`, dan
     `apple-mobile-web-app-status-bar-style`.
2. **Ajak pengguna memasang ke Layar Utama sebelum membuat dompet.**
   - Safari menghapus data situs, termasuk dompet, bila situs tidak dibuka selama 7 hari. Aplikasi yang dipasang di
     Layar Utama punya penyimpanan sendiri.
   - Penyimpanan tab Safari dan aplikasi Layar Utama **terpisah**. Dompet yang dibuat di tab Safari tidak muncul saat
     aplikasi dibuka dari ikon Layar Utama, dan sebaliknya.
   - Jadi di layar awal (`src/pages/Onboarding.tsx`), bila terdeteksi iPhone yang belum mode standalone
     (`navigator.standalone !== true` dan bukan `display-mode: standalone`), tampilkan petunjuk:
     Bagikan → Tambahkan ke Layar Utama → buka dari ikon.
3. **Minta penyimpanan permanen.** Panggil `navigator.storage.persist()` bila tersedia, setelah dompet dibuat.
4. **Periksa tampilan di iPhone.**
   - Area poni dan garis bawah layar. Variabel `--safe-top` dan `--safe-bottom` di `src/index.css` sudah memakai
     `env(safe-area-inset-*)`.
   - Menu bawah, keypad PIN, lembar konfirmasi, dan keyboard angka.
   - Di mode standalone tidak ada tombol kembali milik Safari. Pastikan setiap layar punya tombol kembali di layar.
5. **Periksa perilaku.** Tombol Salin (clipboard), Bagikan (`navigator.share`), membuka BscScan di tab baru, kunci
   otomatis setelah 2 menit di latar belakang, dan jeda saat PIN salah berulang.
6. **Deploy ke Vercel.** Framework Vite, perintah build `npm run build`, folder output `dist`. Tidak perlu aturan
   rewrite karena aplikasi memakai HashRouter. Sepakati satu domain final sejak awal, karena dompet pengguna terikat ke
   alamat situs.

### Daftar uji di iPhone (salin ke deskripsi pull request)

- [ ] Dipasang ke Layar Utama, dibuka dari ikon, tampil layar penuh
- [ ] Membuat dompet, mencadangkan kunci privat, membuat PIN
- [ ] Aplikasi ditutup lalu dibuka lagi: dompet tetap ada dan meminta PIN
- [ ] Terima: alamat tersalin, kode QR tampil
- [ ] Kirim TMP dan kirim tBNB ke alamat lain
- [ ] Stake 3 bulan: tier dan halaman Token Terkunci berubah
- [ ] Aktivitas menampilkan transaksi dan tautan BscScan
- [ ] Dompet dihapus lalu dipulihkan dengan kunci privat: alamatnya sama
- [ ] `npm run typecheck` dan `npm run build` lolos (versi Android tidak rusak)

## 6. Aturan wajib

### Keamanan

- Jangan pernah mencatat (`console.log`), mengirim, atau menyimpan kunci privat atau PIN dalam bentuk terbuka, termasuk
  ke analytics atau log error.
- Jangan menambahkan skrip pihak ketiga (analytics, chat, iklan, skrip dari CDN). Di dompet web, skrip apa pun bisa
  membaca isi halaman. Setiap dependensi baru harus disebutkan dan dijelaskan alasannya di pull request.
- Repo ini **publik**. Jangan menaruh rahasia apa pun di sini; aplikasi ini memang tidak membutuhkan rahasia.
  File `.env` sudah diabaikan git.
- Kamu tidak memerlukan kunci dompet master, kunci admin/deployer, atau file kunci tanda tangan APK. Jangan memintanya,
  dan jangan menerimanya bila dikirim.

### Jangan diubah tanpa koordinasi dengan pemilik repo

Perubahan berikut bisa membuat dompet penguji tidak terbaca atau angka di aplikasi salah:

- `src/config.ts`: alamat kontrak, `MASTER_WALLETS`, `TGE_BLOCK`, `GAS_PRICE`, dan daftar RPC.
- `src/lib/vault.ts`: format penyimpanan (`tmp.vault.v1`), jumlah iterasi PBKDF2, dan cara enkripsi.
- Folder `android/` dan nomor versi (`package.json`, `android/app/build.gradle`). Rilis APK diurus pemilik repo.

### Isi tampilan (mengikuti whitepaper TMP)

- Selalu ada label "Token uji · tidak bernilai" dan nama jaringan BSC Testnet.
- Tidak ada harga Rupiah, grafik harga, tombol "Cairkan", atau janji imbal hasil stake.
- TMP bukan alat pembayaran. Pakai istilah tukar atau redeem, bukan "bayar".
- Tidak memakai nama atau logo merek pihak lain.
- Teks aplikasi berbahasa Indonesia.

### Alur kerja

- Jangan push langsung ke `main`. Buat branch (misalnya `web-iphone/manifest`), push, lalu buat pull request ke `main`.
- Satu pull request untuk satu perubahan. Tuliskan apa yang diubah, cara mengujinya, dan sertakan tangkapan layar dari
  iPhone.
- Sebelum membuat pull request, pastikan `npm run typecheck` dan `npm run build` berjalan tanpa error.
- Laporkan bug atau usulan lewat Issues di GitHub.
- Link versi web baru dibagikan ke penguji setelah disetujui pemilik proyek.

## 7. Token uji untuk mencoba

1. Buka link uji, buat dompet, lalu catat kunci privatnya.
2. Kirim alamat 0x dompetmu (menu Terima → Salin) ke pemilik repo.
3. Pemilik repo mengirim token uji dari dompet master, misalnya 1.000.000 TMP dan 0,002 tBNB untuk biaya transaksi.

Dompet terikat ke alamat situs. Vercel membuat link baru untuk setiap deployment, jadi pakai link per branch (alamatnya
tetap selama branch yang sama). Simpan kunci privat supaya dompet bisa dipulihkan di alamat lain.

## 8. Mencari kesalahan di iPhone

- Tanpa Mac, console Safari di iPhone tidak bisa dibuka dari laptop. Untuk sementara, tampilkan pesan error di layar
  (hanya di branch-mu), lalu hapus sebelum membuat pull request.
- Dengan Mac: di iPhone aktifkan Pengaturan → Safari → Lanjutan → Web Inspector, lalu buka Safari di Mac → menu Develop.

## 9. Pembagian peran

| Peran | Tugas |
| --- | --- |
| Pemilik repo | Meninjau dan menggabungkan pull request, merilis APK (kunci tanda tangan hanya ada di laptopnya), mengelola dompet master dan pembagian token, meminta persetujuan sebelum versi web dibagikan |
| Kontributor | Mengerjakan versi web untuk iPhone di branch sendiri, menguji di iPhone, membuat pull request |

## Bahan bacaan

- [README](../README.md): fitur, struktur, cara build APK, dan uji lokal.
- [Panduan penguji (PDF)](Panduan_Penggunaan_TMP_Wallet_Testnet.pdf): alur aplikasi dari sisi pengguna.
- Alamat kontrak di `src/config.ts` bisa diperiksa di https://testnet.bscscan.com.
