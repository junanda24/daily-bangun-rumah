# Proposal — BANGUN RUMAH! Rencana Bangun Rumah

## Apa ini
Web app (frontend-only, tanpa backend, tanpa login) yang menjawab pertanyaan paling
sering ditanya keluarga Indonesia: **"Bangun rumah itu sebenarnya habis berapa,
dan mulai dari mana?"** Satu halaman, empat alat yang saling nyambung:

1. **Kalkulator RAB** — hitung estimasi biaya bangun rumah dari data harga 2026
   (riset web, 3+ sumber), lengkap dengan rincian 13 kelompok pekerjaan,
   dana cadangan 10%, PBG, dan jasa arsitek opsional.
2. **Rencana Dana** — dari dana yang sudah ada + kemampuan nabung/bulan, kapan
   rumah bisa mulai dibangun; atau sebaliknya, target tanggal → wajib nabung
   berapa. Termasuk opsi bangun bertahap per fase.
3. **Timeline Fase** — 8 fase pembangunan dengan estimasi durasi (diskala dari
   luas & jumlah lantai) + denah blueprint SVG yang "terbangun" selangkah demi
   selangkah.
4. **Checklist Dokumen & Persiapan** — 12 item yang harus beres sebelum galian
   pertama, tersimpan di localStorage.
5. **Skenario Tersimpan** — simpan sampai 5 skenario RAB, bandingkan, muat ulang.

## Kenapa ide ini mengejutkan
Kalkulator biaya bangun rumah di internet umumnya cuma `luas × harga/m²` lalu
selesai — satu angka, tanpa konteks. Yang ini membalik sudut pandang: bukan
"berapa harganya", tapi **"gimana caranya sampai bisa bangun"**. RAB-nya dipecah
sampai ke 13 kelompok pekerjaan (jadi user bisa ngecek penawaran kontraktor
masuk akal atau tidak), lalu disambung ke rencana menabung, timeline fase, dan
checklist dokumen — alur end-to-end dari "mimpi" sampai "galian pertama".
Efek kejut: orang yang cuma iseng cek harga pulang dengan rencana lengkap yang
bisa langsung dieksekusi.

## Kenapa bentuk web app (bukan npm/game)
- Butuh interaksi kaya (slider, grafik breakdown, timeline, checklist) yang
  paling enak di web mobile-first.
- Data harga statis (riset 2026) — tidak butuh server, tidak butuh login.
- State pribadi (skenario, checklist, rencana dana) cukup di localStorage.

## Kenapa tanpa backend
Semua logika adalah komputasi deterministik dari data statis hasil riset.
Tidak ada data yang berubah tiap hari, tidak ada akun, tidak ada kolaborasi.
Backend hanya menambah biaya & kompleksitas tanpa nilai.

## Data yang dipakai (riset 2026-12-08, terverifikasi dari web)
- Harga borongan per m² Jabodetabek 2026 — ljsstudio.id, arsitekrumah.co.id,
  inland.co.id, tokban.com:
  Ekonomis Rp 3,85 jt · Standar Rp 4,5 jt · Menengah Rp 5,5 jt · Premium mulai
  Rp 6 jt (dipakai titik tengah Rp 8,5 jt, kisaran 7,5–10 jt).
  Kisaran per kelas: Ekonomis 3,5–4,5 jt · Standar 4–5 jt · Menengah 5,5–7 jt ·
  Premium 7,5–10 jt.
- Rumah 2 lantai: +12% per m² (arsitekrumah.co.id: 1 lantai 4–4,5 jt vs
  2 lantai 4,75–5 jt).
- Wilayah: Jabodetabek ×1,00 · Kota besar Jawa ×0,93 · Luar Jawa ×1,05
  (estimasi dari selisih upah & logistik; Medan mulai 3,8–4 jt vs Jakarta 4,5 jt).
- Rincian 13 kelompok pekerjaan, persen dari total (builder.id, RAB tipe 45
  kelas menengah 2026): Persiapan 2,5% · Pondasi+galian 11% · Struktur beton
  17% · Dinding 15% · Atap 11% · Kusen/pintu/jendela 8% · Plafon 4,5% ·
  Lantai 8,5% · Pengecatan 3,5% · Listrik 3,5% · Plumbing+sanitair 6,5% ·
  Lain-lain 3% · Mandor/pengawasan 6% (= 100%).
- Dana cadangan 10% (builder.id, archimaxindonesia.com).
- PBG/IMB Rp 2–6 jt (builder.id; dipakai Rp 3,5 jt sebagai titik tengah).
- Jasa arsitek 3–5% dari nilai konstruksi (archimaxindonesia.com,
  fatihstudio.com; default 4%, opsional).
- Semua angka diberi label "estimasi 2026" + sumber di footer. Bukan penawaran
  resmi kontraktor.

## Uji standar TERCENGANG
- "Kalau Junan lihat jam 5 pagi, senyum kaget atau 'oh'?" → senyum: RAB
  terperinci + rencana nabung + denah yang terbangun sendiri itu bukan hal
  yang biasa ada di satu halaman.
- "Sekelas kata-angka / Berani Resign?" → TIDAK. 5 fitur saling nyambung,
  state bertahan (localStorage), alur end-to-end, data riset nyata.

## IP check
Semua aset visual original (SVG denah digambar via kode, ikon bentuk geometris).
Tidak ada foto/sprite/karakter berlisensi. Tidak ada klaim afiliasi dengan
kontraktor mana pun. Sumber data dicantumkan di footer.

## Anti-AI-slop
Copy Bahasa Indonesia natural, nada tukang yang jujur ("jangan kaget", "ini
yang sering bikin anggaran jebol"), tanpa frasa generik AI ("selamat datang di
aplikasi...", "fitur canggih..."). Angka dibulatkan ke ribuan terdekat yang
masuk akal, format Rp Indonesia.

## Kepatuhan
Mengikuti `CODE_STANDARDS.md` + `ARCHITECTURE.md` (artifact static: satu
state object, data terpisah dari logika, render murni, store localStorage
tunggal, IIFE/module scope). UI memakai `local-impeccable` (mode Operate,
dunia visual "blueprint") — skill `local-ui-ux-pro-max-skill` dibaca: isinya
hanya catatan recovery tanpa metode yang bisa dipakai, jadi dilewati dengan
alasan tercatat.
