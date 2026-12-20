<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Buka tautan di jendela rute</h1>

<p align="center">
  <sub>oleh</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Klik tautan di satu jendela browser. Tautan itu terbuka di jendela yang Anda pilih.<br>
  Halaman yang Anda klik tetap di tempatnya.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="Lisensi: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome dan Edge versi 116 atau lebih baru">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 bahasa antarmuka">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <b>Bahasa Indonesia</b> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>Ini adalah terjemahan dari <a href="../../README.md">README bahasa Inggris</a>. Jika ada perbedaan, versi bahasa Inggris yang paling terbaru.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay beraksi: di “Window 1”, panel LinkRelay diatur untuk mengirim tautan ke “Window 2”; saat “How tide tables are made” diklik di “Window 1”, halamannya terbuka sebagai tab baru di “Window 2” sementara “Window 1” tidak berubah.">
</p>

Simpan hasil pencarian, daftar bacaan, atau dokumentasi di satu jendela dan baca setiap tautannya di jendela lain: di monitor kedua, di samping catatan Anda, atau di jendela tempat Anda sedang bekerja. LinkRelay adalah ekstensi untuk Chrome dan Microsoft Edge. Ekstensi ini berjalan sepenuhnya di browser Anda: tanpa akun, tanpa analitik, dan tanpa permintaan jaringan sendiri.

## Instalasi

**Chrome Web Store:** [Tambahkan LinkRelay ke Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Jika perlindungan yang ditingkatkan (Enhanced protection) di Chrome aktif, saat memasang mungkin muncul “This extension is not trusted by Enhanced Safe Browsing”. Chrome menampilkan pesan ini untuk ekstensi dari developer baru sampai mereka mematuhi kebijakan toko selama beberapa bulan ([Bantuan Chrome](https://support.google.com/chrome/answer/2664769?hl=id)). Pilih **Continue to install** untuk menambahkan LinkRelay.

**Add-on Microsoft Edge:** [Dapatkan LinkRelay untuk Edge](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Add-on Firefox:** [Tambahkan LinkRelay ke Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/).

**Dari kode sumber** (Chrome atau Edge 116+):

1. Unduh repositori ini (Code → Download ZIP) lalu ekstrak, atau gunakan `git clone`.
2. Buka `chrome://extensions` (atau `edge://extensions`) dan aktifkan **Mode developer**.
3. Klik **Muat yang belum dibuka** lalu pilih folder `linkrelay` (folder yang berisi `manifest.json`).
4. Sematkan LinkRelay dari menu ikon kepingan puzzle di toolbar.

## Cara memakai

1. Buka dua jendela browser.
2. Di jendela tempat Anda membaca, buka sebuah situs lalu klik ikon LinkRelay (atau tekan <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Pilih jendela tujuan tautan, lalu tekan **Mulai kirim tautan**.
4. Klik sebuah tautan. Tautan itu terbuka di jendela lain, dan ikon menampilkan **ON** selama tautan dari tab ini sedang dikirim.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="Panel LinkRelay: “Off for this tab”, tombol pilihan This tab / Whole window, “Window 2” dipilih sebagai tujuan, dan tombol “Start sending links”.">
</p>

## Fitur

- **Satu tab atau seluruh jendela.** Kirim tautan hanya dari tab ini, atau dari semua tab di jendela, termasuk tab yang Anda buka nanti di situs yang sudah Anda izinkan.
- **Tab baru atau satu tab yang dipakai ulang.** Buka setiap tautan di tab baru, atau terus pakai satu tab di jendela lain. Tab lain tidak pernah disentuh.
- **Tetap di tempat Anda.** Pilih apakah akan berpindah ke tab baru dan apakah jendela itu dibawa ke depan.
- **Nama jendela**, sehingga “Jendela 2” bisa diganti menjadi “Riset”.
- **Jeda semua** dengan satu klik saat tautan perlu terbuka seperti biasa untuk sementara.
- **Daftar situs.** Izinkan atau blokir situs tertentu, atau kirim tautan hanya dari situs yang ada di daftar Anda.
- **Klik biasa tetap biasa.** Ctrl-klik, Cmd-klik, klik tengah, klik kanan, dan tautan unduhan berfungsi seperti biasa.
- **Selalu buka tautan tertentu di jendela lain.** Daftarkan situs seperti `google.com/maps`, dan tautan ke situs itu terbuka di jendela lain dari halaman mana pun, tanpa memulai rute. Atau daftarkan situs yang semua tautannya harus dibuka di sana.
- **Alt+Shift+klik** (⌥⇧-klik di Mac) membuka satu tautan di jendela lain.
- **Menu klik kanan opsional:** “Buka tautan di jendela rute”.
- **12 bahasa:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. Antarmuka mengikuti bahasa browser Anda, atau pilih sendiri di Setelan.
- **Mode terang dan gelap**, serta enam warna ikon toolbar.

## Privasi dan izin

LinkRelay tidak pernah menyimpan tautan yang Anda klik maupun riwayat penjelajahan Anda, dan tidak mengirim apa pun ke mana pun. Rute disimpan di memori sesi dan berakhir saat Anda menutup browser. Rinciannya ada di [PRIVACY.md](../../linkrelay/PRIVACY.md) dan [SECURITY.md](../../linkrelay/SECURITY.md).

| Izin | Alasan |
|---|---|
| `activeTab` | Mengklik ikon memberi akses sementara ke tab itu saja, agar klik tautan di dalamnya bisa dikirim. |
| `scripting` | Menambahkan pendengar klik ke tab yang Anda atur. Hanya membaca alamat tautan yang Anda klik. |
| `storage` | Menyimpan rute di memori sesi dan menyimpan setelan Anda di perangkat ini. |
| `contextMenus` *(opsional)* | Hanya jika Anda mengaktifkan menu klik kanan di Setelan. |
| Akses situs *(opsional)* | Tidak ada di dialog instalasi. Halaman selamat datang yang terbuka setelah instalasi menjelaskan mengapa LinkRelay memerlukannya dan apa yang tidak akan dilakukannya, lalu meminta semua situs web; Anda bisa memilih **Nanti saja**. Anda juga bisa mengizinkan satu situs dengan **Selalu izinkan**, atau semua situs web di Setelan, agar setiap tab di sebuah jendela bisa mengirim tautan. Anda dapat menghapusnya kapan saja. |

## Bahasa

Antarmuka tersedia dalam 12 bahasa. Terjemahan selain bahasa Inggris, Mandarin, dan Jepang masih baru dan belum ditinjau oleh penutur asli, jadi koreksi sangat kami harapkan: buka issue atau pull request untuk `linkrelay/lib/locales/<bahasa>.js`. [CONTRIBUTING.md](../../CONTRIBUTING.md) menjelaskan cara menambahkan bahasa baru.

## Pengembangan

Tidak ada langkah build dan tidak ada dependensi runtime: folder `linkrelay` adalah ekstensinya. Node.js 22 atau lebih baru hanya diperlukan untuk pengujian dan alat bantu.

```sh
cd linkrelay
npm test          # tes unit dan integrasi (node:test, API chrome.* tiruan)
npm run check     # pemeriksaan sintaks dan manifest
npm run package   # dist/linkrelay-<version>.zip untuk Chrome Web Store
```

`linkrelay/TESTING.md` mencantumkan cakupan tes otomatis dan daftar periksa manual untuk browser sungguhan. Panduan pengguna yang lengkap (status badge, akses situs, urutan prioritas aturan, keterbatasan yang diketahui) ada di [`linkrelay/README.md`](../../linkrelay/README.md), dan spesifikasi produk aslinya ada di [`LinkRelay.md`](../../LinkRelay.md).

```
linkrelay/            ekstensinya (muat folder ini sebagai ekstensi yang belum dibuka)
├── manifest.json
├── background.js     service worker
├── content.js        pendengar klik yang disisipkan ke tab yang punya rute
├── popup.*  options.*  welcome.*  ui.css
├── lib/              perutean, status, izin, i18n, dan locales/
├── _locales/         string manifest dalam 12 bahasa
├── tests/            suite node:test dan smoke test di browser sungguhan
└── tools/            skrip pemeriksaan dan pengemasan
store-assets/         tangkapan layar dan ubin promosi Chrome Web Store
docs/media/           video demo dan video selamat datang, beserta sumbernya
docs/store/           listing toko, alasan izin, jawaban privasi
```

## Berkontribusi

Laporan bug, terjemahan, dan pull request sangat diterima. Mohon baca [CONTRIBUTING.md](../../CONTRIBUTING.md) terlebih dahulu. LinkRelay sengaja memegang beberapa aturan: tanpa permintaan jaringan, tanpa analitik, tanpa kode jarak jauh, dan tanpa izin yang tidak diperlukan.

## Lisensi

Copyright (C) 2026 Eureky Labs

LinkRelay adalah perangkat lunak bebas: Anda dapat mendistribusikan ulang dan/atau memodifikasinya di bawah ketentuan GNU General Public License versi 3, sebagaimana diterbitkan oleh Free Software Foundation (GPL-3.0-only). Perangkat lunak ini didistribusikan dengan harapan dapat berguna, tetapi TANPA JAMINAN APA PUN, bahkan tanpa jaminan tersirat tentang KELAYAKAN UNTUK DIPERDAGANGKAN atau KESESUAIAN UNTUK TUJUAN TERTENTU. Lihat [LICENSE](../../LICENSE). Teks lisensi dalam bahasa Inggris di LICENSE adalah yang resmi.

Nama dan logo Eureky Labs adalah merek dagang Eureky Labs dan tidak termasuk dalam lisensi GPL; lihat [TRADEMARKS.md](../../TRADEMARKS.md).

Materi pihak ketiga:

- Font [Inter](https://rsms.me/inter/) yang disertakan berada di bawah SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- Ikon antarmuka di `linkrelay/lib/icons.js` berasal dari [Lucide](https://lucide.dev) (Lisensi ISC).
- Demo, tangkapan layar, dan video selamat datang dibuat dengan kit [Stageshow](https://github.com/benjitaylor/skills) (Lisensi MIT); sumbernya ada di [`docs/media/source/`](../../docs/media/source/).
