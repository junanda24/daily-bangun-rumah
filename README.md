# BANGUN RUMAH! — Rencana Bangun Rumah

Web app mobile-first berbahasa Indonesia yang menjawab pertanyaan paling sering
ditanya keluarga Indonesia: **"Bangun rumah itu sebenarnya habis berapa, dan
mulai dari mana?"** Bukan sekadar `luas × harga/m²` — satu halaman berisi alur
lengkap dari mimpi sampai galian pertama: kalkulator RAB terperinci, rencana
menabung, timeline fase pembangunan, dan checklist dokumen.

Dirilis: 8 Desember 2026 · Repo: `junanda24/daily-bangun-rumah`

## Kenapa ide ini dipilih

Kalkulator biaya bangun rumah yang ada di internet umumnya berhenti di satu
angka. Yang ini membalik sudut pandang: bukan "berapa harganya", tapi
**"gimana caranya sampai bisa bangun"**. RAB dipecah sampai 13 kelompok
pekerjaan (jadi penawaran kontraktor bisa dicek masuk akal atau tidak), lalu
disambung ke rencana menabung, timeline fase, dan checklist dokumen — alur
end-to-end yang bisa langsung dieksekusi. Efek kejutnya: orang yang cuma iseng
cek harga pulang dengan rencana lengkap.

## Fitur

- **Kalkulator RAB** — preset Tipe 36/45/70/90/120, slider + input luas
  (20–500 m²), pilihan 1/2 lantai, 4 kelas spek (Ekonomis/Standar/Menengah/
  Premium), 3 wilayah (Jabodetabek/Kota besar Jawa/Luar Jawa), toggle jasa
  arsitek 4% dan peringatan harga tanah. Total dengan animasi count-up +
  kisaran harga.
- **Rincian 13 kelompok pekerjaan** — Persiapan, Pondasi & galian, Struktur
  beton, Dinding, Atap, Kusen/pintu/jendela, Plafon, Lantai, Pengecatan,
  Listrik, Plumbing & sanitair, Lain-lain, Mandor & pengawasan — masing-masing
  dengan persen, nilai Rp, dan bar proporsional. Jumlah rincian dijamin sama
  dengan subtotal (koreksi pembulatan Rp 1.000). Plus dana cadangan 10% dan
  biaya PBG.
- **Rencana Dana** — dari dana yang ada + tabungan/bulan: berapa bulan lagi
  sampai cukup + tanggal perkiraan + progress bar. Mode target tanggal:
  wajib nabung berapa per bulan. Kartu **Bangun bertahap** 3 tahap
  (Struktur s.d. atap 55% · Dinding & instalasi 25% · Finishing 20%) dengan
  biaya dan tanggal tercapai tiap tahap. Pesan jujur bila dana sudah cukup
  atau bila tabungan masih nol.
- **Timeline 8 fase** — Persiapan, Pondasi, Struktur, Dinding, Atap,
  Finishing, Instalasi, Serah terima — durasi minggu diskala dari luas &
  lantai, total estimasi bulan. **Denah blueprint SVG interaktif**: klik fase
  → bagian denah menyala + detail dan tips fase tampil.
- **Checklist dokumen & persiapan** — 12 item (sertifikat tanah, PBG, gambar
  kerja, survei tanah, kontraktor, kontrak, listrik PLN, air, septic tank,
  dana cadangan, izin tetangga/RT, pengawasan berkala) dengan progress ring,
  tersimpan di localStorage.
- **Skenario tersimpan** — simpan sampai 5 skenario RAB (nama + ringkasan),
  muat kembali, hapus, tersimpan di localStorage.
- **Jebakan biaya** — 6 kartu biaya yang sering terlupa: pagar, carport,
  furnitur dasar, naik daya listrik, septic tank & sumur resapan, biaya
  pindahan — lengkap dengan estimasi kasar.

## Cara pakai

1. Buka aplikasinya di HP.
2. Tab **RAB**: pilih preset tipe rumah (atau geser luas), lantai, kelas spek,
   dan wilayah — total langsung terhitung.
3. Tab **Dana**: isi dana yang sudah ada dan kemampuan nabung per bulan —
   lihat kapan bisa mulai bangun, atau pakai mode target tanggal.
4. Tab **Timeline**: ketuk tiap fase untuk melihat apa yang dikerjakan dan
   tipsnya sambil denah ikut terbangun.
5. Tab **Checklist**: centang dokumen yang sudah beres — progres tersimpan
   otomatis di HP.

## Data harga (estimasi 2026)

| Kelas | per m² | Kisaran per m² |
|---|---|---|
| Ekonomis | Rp 3.850.000 | Rp 3,5–4,5 jt |
| Standar | Rp 4.500.000 | Rp 4–5 jt |
| Menengah | Rp 5.500.000 | Rp 5,5–7 jt |
| Premium | Rp 8.500.000 | Rp 7,5–10 jt |

- Rumah 2 lantai: +12% per m². Wilayah: Jabodetabek ×1,00 · Kota besar Jawa
  ×0,93 · Luar Jawa ×1,05.
- Rincian persen pekerjaan, dana cadangan 10%, PBG Rp 2–6 jt, jasa arsitek
  3–5% — sumber: ljsstudio.id, arsitekrumah.co.id, inland.co.id, builder.id,
  archimaxindonesia.com (riset 8 Desember 2026).
- **Semua angka adalah estimasi untuk perencanaan awal, bukan penawaran resmi
  kontraktor. Harga final tergantung survei lokasi dan spesifikasi.**

Contoh terverifikasi: rumah 45 m², kelas Standar, 1 lantai, Jabodetabek →
subtotal Rp 202.500.000 + cadangan Rp 20.250.000 + PBG Rp 3.500.000 =
**total Rp 226.250.000** (kisaran Rp 201.500.000–Rp 251.000.000).

## Tech stack

- Web artifact static: HTML + CSS + JS murni (tanpa framework, tanpa backend,
  tanpa build step). State di satu objek, fungsi hitung murni, satu modul
  `store` untuk localStorage.
- Tema visual "blueprint": biru gelap + grid putih + aksen oranye keselamatan.
- Font: system stack (angka tabular-nums).

## Struktur folder

```
2026-12-08-bangun-rumah/
├── README.md
├── src/
│   └── index.html        # aplikasi lengkap (hasil export artifact)
├── tests/
│   └── verify.js         # harness verifikasi jsdom (62 tes)
└── openspec/
    └── changes/
        └── archive/
            └── 2026-12-08-bangun-rumah/
                ├── proposal.md
                ├── design.md
                ├── tasks.md
                └── specs/bangun-rumah/spec.md
```

## Menjalankan dari source

Tidak perlu build — buka `src/index.html` langsung di browser, atau jalankan
server statis apa pun, misal:

```bash
cd src && python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Verifikasi

`node tests/verify.js` — 62/62 tes hijau (butuh `jsdom`, tersedia di
`~/workspace/tagihkandulu/node_modules/jsdom`). Tes mencakup: angka RAB
eksak (45 m² Standar = Rp 226.250.000, Tipe 70 = Rp 350.000.000, arsitek ON =
Rp 234.350.000, lantai 2 = Rp 252.980.000, Luar Jawa = Rp 237.388.000),
jumlah rincian = subtotal, rencana dana (36 bulan, Desember 2029, target
Desember 2027 → Rp 14.688.000/bulan), timeline (45 m² = ±5,8 bulan/25 minggu;
70 m² = ±6,5 bulan/28 minggu), checklist persist setelah reload, skenario
(simpan 5, tolak ke-6, muat, hapus), dan nol error console.

Catatan verifikasi: satu temuan audit awal builder (input radio/switch
opacity-0 dianggap tak terjangkau) sudah diperbaiki dengan kontrol native yang
terlihat dan diaudit ulang bersih. Font Google Fonts gagal dimuat di sandbox
audit karena egress lockdown, tetapi termuat normal di halaman terbit.

## Link hasil

- Aplikasi web (artifact): `bangun-rumah-rencana-bangun-rumah`
  (card widget: web-artifact-build-completed-5695f251-a79a-47d0-8941-5618f748a0a8)
- Repo: https://github.com/junanda24/daily-bangun-rumah

## Catatan saat build

- Angka RAB memakai titik tengah per kelas untuk total, dengan kisaran
  low/high dari sumber yang sama — supaya pengguna melihat rentang, bukan
  angka tunggal yang menyesatkan.
- Harga tanah sengaja TIDAK dihitung (terlalu bervariasi per lokasi); aplikasi
  memperingatkan hal ini secara eksplisit bila toggle tanah dimatikan.
- Durasi fase memakai skala `0,7 + luas/150` dari durasi basis 45 m²;
  lantai 2 menambah 1 bulan total (struktur lebih berat).
- Semua aset visual original (SVG denah digambar via kode). Tidak ada
  foto/sprite/karakter berlisensi. Tidak ada emoji di label UI.
- Skill yang dipakai: openspec-web-builder (+ ARCHITECTURE.md,
  CODE_STANDARDS.md), local-impeccable (mode Operate, dunia "blueprint").
  Skill local-ui-ux-pro-max-skill dibaca: isinya hanya catatan recovery tanpa
  metode yang bisa dipakai, jadi dilewati dengan alasan tercatat.
