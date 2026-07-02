# Panduan Pengislaman Mualaf — HCF Johor

Aplikasi web mudah alih (mobile-first) untuk memandu proses pengislaman/pendaftaran mualaf,
lengkap dengan mod **Admin** supaya kandungan boleh dikemaskini terus dari pelayar tanpa coding.

## 📁 Struktur Fail

```
.
├── index.html              # Fail utama aplikasi
├── css/
│   └── style.css           # Semua gaya custom (selain Tailwind CDN)
├── js/
│   ├── tailwind-config.js  # Konfigurasi tema Tailwind (warna, font)
│   └── app.js               # Logik aplikasi (tab, mod admin, simpan, WhatsApp, dll.)
├── images/
│   ├── contoh-laporan-polis.jpg   # Contoh/sampel Laporan Polis (Lampiran C)
│   └── contoh-akuan-sumpah.jpg    # Contoh/sampel Akuan Sumpah (Lampiran D)
└── README.md
```

## 🚀 Cara Guna (GitHub Pages)

1. Push semua fail dalam folder ini ke repo GitHub anda (kekalkan struktur folder di atas).
2. Buka **Settings → Pages** dalam repo tersebut.
3. Pilih branch (contoh: `main`) dan folder `/ (root)`, kemudian **Save**.
4. GitHub akan berikan pautan seperti `https://<username>.github.io/<repo>/` — itu URL aplikasi anda.

Boleh juga terus dibuka secara offline dengan double-click `index.html` (perlu semua folder `css/`, `js/`, `images/` berada sekali).

## 🔑 Mod Admin

- Tekan ikon gembok di penjuru atas aplikasi.
- Kod admin lalai: **`HCFJ1448`**
  - Untuk tukar kod, edit pemboleh ubah `PASSCODE` di dalam `js/app.js`.
- Selepas masuk mod admin, admin boleh:
  - Edit terus mana-mana teks bergaris putus-putus emas (klik & taip).
  - Tambah/buang item dalam senarai (butang `+` / `×`).
  - Muat naik/tukar lampiran (gambar/PDF) di tab **Lampiran**.
  - Tukar logo di header.
  - Tukar nombor WhatsApp untuk borang "Hantar Maklumat".
  - Tekan **💾 Simpan** untuk simpan perubahan dalam sesi semasa, atau **⬇ Muat Turun Fail** untuk muat turun salinan `index.html` yang telah dikemaskini (disyorkan — kemudian ganti fail `index.html` dalam repo GitHub dengan versi baru ini supaya perubahan kekal untuk semua pengguna).
  - **✕ Keluar** untuk keluar dari mod admin.

> ⚠️ Nota: Penyimpanan automatik (`window.storage`) hanya berfungsi di dalam persekitaran Claude.ai (artifact). Selepas di-host di GitHub Pages, cara **rasmi** untuk kekalkan perubahan admin ialah: edit → **Muat Turun Fail** → ganti `index.html` di repo → push/commit semula.

## 📱 Nombor WhatsApp

Nombor lalai untuk butang "Hantar Maklumat ke WhatsApp" ditetapkan sebagai:
```
+60 13-774 8402
```
Admin boleh tukar bila-bila masa melalui butang **"✎ Tukar Nombor WhatsApp"** dalam tab Dokumen (mod admin sahaja).

## 🖼️ Lampiran Contoh

- **Lampiran C — Contoh Laporan Polis**: `images/contoh-laporan-polis.jpg`
- **Lampiran D — Contoh Akuan Sumpah**: `images/contoh-akuan-sumpah.jpg`

Kedua-dua contoh ini dipaparkan secara lalai untuk semua pengguna. Admin boleh gantikan dengan fail baru melalui tab **Lampiran** dalam mod admin (kemudian muat turun & push semula fail `index.html` supaya perubahan kekal).

## 🛠️ Teknologi

- HTML + [Tailwind CSS](https://tailwindcss.com/) (via CDN)
- Vanilla JavaScript (tiada framework/build step diperlukan)
- Font: Google Fonts — Amiri & Plus Jakarta Sans

Tiada proses *build* diperlukan — cukup buka `index.html` dalam pelayar atau host terus di GitHub Pages / Netlify / Vercel / mana-mana static hosting.
