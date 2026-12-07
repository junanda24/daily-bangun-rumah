# Design — BANGUN RUMAH!

## Stack
Web artifact static (HTML + CSS + JS, client-side saja). Tanpa backend, tanpa
build step. Satu file `index.html` hasil export artifact disalin ke `src/`.

## Arsitektur (ikut ARCHITECTURE.md §1 — artifact static)
- `index.html` — struktur + mounting point.
- `<style>` — design token `:root` → komponen → responsive.
- `<script>` — pola baku: satu objek `state` → data konstanta (harga, persen
  breakdown, fase, checklist) terpisah dari logika → fungsi murni
  `computeRAB()`, `computePlan()`, `computeTimeline()` → `render()` →
  event handler tipis → `init()`. Satu modul `store` untuk localStorage
  (skenario + checklist + input terakhir). IIFE/module scope, tidak ada
  variabel global berserakan. Tidak ada god component, tidak ada logic bisnis
  di event handler.

## State — lima keranjang
1. **Lokal** — input kalkulator (luas, lantai, kelas, wilayah, toggle),
   tab aktif, fase timeline terpilih, mode rencana dana.
2. **URL** — tidak dipakai (bukan state shareable yang dibutuhkan).
3. **Server state** — tidak ada (tanpa backend).
4. **Global client UI** — tidak ada (tanpa modal global; toast kecil lokal).
5. **Form** — input angka biasa + validasi inline (clamp 20–500 m², dsb).
- **Persisted (localStorage, via modul `store`)** — checklist, skenario
  (maks 5), input terakhir.

## Dunia visual — "Blueprint" (local-impeccable, mode Operate)
- Latar biru blueprint gelap (#0E2A47 / #12395B) dengan grid garis putih
  tipis (background-image linear-gradient), kartu putih kertas (#FDFBF7)
  dengan sudut sedikit membulat, aksen oranye keselamatan (#F59E0B) untuk
  angka utama & CTA, teks gelap navy.
- Tipografi: judul display tebal (system stack, huruf besar, tracking ketat),
  angka memakai font monospace/tabular-nums agar sejajar.
- Ikon: bentuk geometris/SVG inline (bukan emoji — sesuai preferensi user:
  tanpa emoji di label UI).
- Mobile-first: satu kolom, tab bar bawah menempel (RAB · Dana · Timeline ·
  Checklist), kartu total menempel di atas saat scroll di tab RAB.

## Animasi & delight
- Angka total "count-up" saat berubah (requestAnimationFrame, ~400 ms).
- Bar breakdown melebar dari 0 ke persen target saat render.
- Denah blueprint SVG: garis denah digambar bertahap (stroke-dashoffset)
  sesuai fase yang dipilih; bagian selesai terisi warna amber.
- Progress ring checklist & progress bar rencana dana.
- Transisi tab halus; tanpa animasi berlebihan (ini alat serius — delight
  lewat rasa "terbangun", bukan confetti).

## Komponen / seksi
1. Header — judul "BANGUN RUMAH!", subjudul jujur, chip "Estimasi 2026".
2. Tab RAB — preset tipe (36/45/70/90/120), slider+input luas, pilih lantai,
   kelas spek (4 kartu radio dengan harga/m²), wilayah (3 pilihan), toggle
   arsitek & tanah, kartu total besar (angka + kisaran + peringatan tanah),
   rincian 13 kelompok (bar + Rp), baris kontingensi/PBG/arsitek, tombol
   simpan skenario + daftar skenario.
3. Tab Dana — input dana tersedia & nabung/bulan, hasil: bulan sampai cukup
   + tanggal, progress bar; mode target tanggal (input bulan/tahun → wajib
   nabung/bulan); kartu 3 tahap bertahap (55/25/20%) + tanggal tiap tahap.
4. Tab Timeline — total estimasi bulan, daftar 8 fase (durasi minggu),
   denah SVG interaktif (klik fase → bagian menyala + detail fase).
5. Tab Checklist — progress %, 12 item centang, tombol reset.
6. Seksi "Jebakan biaya" — 6 kartu biaya yang sering terlupa (pagar,
   carport, furnitur, naik daya listrik, septic tank, biaya pindah) dengan
   estimasi kasar.
7. Footer — disclaimer estimasi + sumber data + tanggal riset.

## Perhitungan (fungsi murni, diuji)
- `computeRAB({luas, lantai, kelas, wilayah, arsitek})` → {subtotal, low,
  high, breakdown[13], kontingensi, pbg, arsitekFee, total, totalLow,
  totalHigh}. Pembulatan ke Rp 1.000.
- `computePlan({total, dana, nabungBulanan})` → {bulan, tanggal, cukup}.
- `computeTarget({total, dana, targetDate})` → {wajibNabung}.
- `computeTimeline({luas, lantai})` → {fase[8] (minggu), totalBulan}.
- Tahap bertahap: [55%, 25%, 20%] dari total.
- Durasi fase (minggu, basis 45 m² 1 lantai): Persiapan 1 · Pondasi 3 ·
  Struktur 5 · Dinding 4 · Atap 3 · Finishing 6 · Instalasi 2 · Serah terima 1
  (= 25 minggu ≈ 6 bulan; skala = 0,7 + luas/150; lantai 2: +1 bulan total
  dan struktur +1 minggu). Total bulan = pembulatan total minggu / 4,33.

## Validasi & edge case
- Luas di-clamp 20–500; input kosong → pakai nilai terakhir yang valid.
- Dana ≥ total → "sudah cukup". Nabung 0 & dana kurang → pesan jujur.
- Target tanggal < 1 bulan ke depan → peringatan.
- Skenario penuh (5) → pesan hapus dulu.
- Semua teks Indonesia; tanpa lorem ipsum; tanpa emoji di label.
