# Spec — BANGUN RUMAH! (bangun-rumah)

## Data acuan (harga 2026, Jabodetabek)

| Kelas | per m² (titik) | Kisaran per m² |
|---|---|---|
| Ekonomis | Rp 3.850.000 | Rp 3,5–4,5 jt |
| Standar | Rp 4.500.000 | Rp 4–5 jt |
| Menengah | Rp 5.500.000 | Rp 5,5–7 jt |
| Premium | Rp 8.500.000 | Rp 7,5–10 jt |

- Faktor lantai: 1 lantai ×1,00 · 2 lantai ×1,12.
- Faktor wilayah: Jabodetabek ×1,00 · Kota besar Jawa ×0,93 · Luar Jawa ×1,05.
- Breakdown 13 kelompok (% dari subtotal konstruksi): Persiapan 2,5 ·
  Pondasi & galian 11 · Struktur beton 17 · Dinding 15 · Atap 11 ·
  Kusen, pintu & jendela 8 · Plafon 4,5 · Lantai 8,5 · Pengecatan 3,5 ·
  Listrik 3,5 · Plumbing & sanitair 6,5 · Lain-lain 3 · Mandor & pengawasan 6.
- Kontingensi 10% dari subtotal konstruksi. PBG Rp 3.500.000 (kisaran 2–6 jt).
- Jasa arsitek opsional 4% dari subtotal konstruksi (toggle, default mati).

## Requirements

### RAB-01 — Kalkulator RAB menghitung total dari input pengguna
- SHALL: aplikasi menghitung subtotal konstruksi = luas × harga/m² kelas ×
  faktor lantai × faktor wilayah.
- WHEN pengguna mengubah luas (20–500 m²), lantai, kelas, atau wilayah,
  THEN semua angka (subtotal, tiap kelompok pekerjaan, kontingensi, PBG,
  total) diperbarui langsung tanpa tombol hitung.
- WHEN luas 45 m², kelas Standar, 1 lantai, Jabodetabek, arsitek mati,
  THEN subtotal = Rp 202.500.000; kontingensi = Rp 20.250.000; PBG =
  Rp 3.500.000; total = Rp 226.250.000.

### RAB-02 — Kisaran harga ditampilkan
- SHALL: total ditampilkan sebagai angka titik + kisaran (dari low/high kelas).
- WHEN luas 45 m² kelas Standar, THEN kisaran total = Rp 201.500.000–
  Rp 251.000.000 (low = 45×4,0jt +10% +3,5jt; high = 45×5,0jt +10% +3,5jt).
  Angka kisaran dihitung dari low/high kelas dengan rumus yang sama.

### RAB-03 — Preset tipe rumah
- SHALL: tersedia preset sekali-tap: Tipe 36, Tipe 45, Tipe 70, Tipe 90,
  Tipe 120 (mengisi luas + memberi label tipe).
- WHEN preset ditekan, THEN luas terisi dan kalkulasi diperbarui.

### RAB-04 — Breakdown 13 kelompok pekerjaan
- SHALL: rincian menampilkan 13 kelompok dengan persen dan nilai Rp,
  diurutkan dari terbesar, dengan bar horizontal proporsional.
- WHEN total berubah, THEN tiap kelompok = persen × subtotal konstruksi
  (dibulatkan ke Rp 1.000).

### RAB-05 — Toggle arsitek & tanah
- SHALL: toggle "Pakai jasa arsitek (4%)" menambah baris arsitek ke total.
- SHALL: toggle "Tanah sudah punya" — bila mati, tampilkan peringatan
  "Harga tanah BELUM termasuk" yang jelas; bila hidup, peringatan hilang.
  (Harga tanah tidak dihitung — terlalu bervariasi per lokasi.)

### DANA-01 — Rencana dana: kapan cukup
- SHALL: dari input dana tersedia + tabungan/bulan, aplikasi menghitung
  jumlah bulan sampai total RAB tercapai dan tanggal perkiraan (bulan/tahun).
- WHEN dana tersedia ≥ total, THEN tampil "Dana sudah cukup — bisa mulai
  kapan saja" (bukan angka negatif).
- WHEN tabungan/bulan = 0 dan dana kurang, THEN tampil pesan jujur bahwa
  rencana tidak jalan tanpa tabungan.

### DANA-02 — Mode target tanggal
- SHALL: pengguna bisa beralih ke mode "Target tanggal mulai bangun":
  input bulan/tahun target → aplikasi menghitung wajib nabung/bulan.
- WHEN target sudah lewat atau kurang dari 1 bulan dari sekarang, THEN
  tampilkan peringatan validasi.

### DANA-03 — Bangun bertahap
- SHALL: ada tampilan 3 tahap (Tahap 1 Struktur s.d. atap 55% · Tahap 2
  Dinding & instalasi 25% · Tahap 3 Finishing 20%) dengan biaya tiap tahap
  dan tanggal tercapai per tahap mengikuti rencana dana.
- WHEN rencana dana berubah, THEN tanggal tiap tahap diperbarui.

### TIME-01 — Timeline 8 fase
- SHALL: menampilkan 8 fase (Persiapan, Pondasi, Struktur, Dinding, Atap,
  Finishing, Instalasi, Serah terima) dengan durasi minggu yang diskala dari
  luas & lantai, plus total estimasi bulan.
- WHEN luas berubah, THEN durasi tiap fase dan total ikut berubah
  (skala = 0,7 + luas/150; lantai 2 menambah 1 bulan total).

### TIME-02 — Denah blueprint terbangun
- SHALL: denah rumah SVG sederhana "terbangun" bertahap: tiap fase yang
  diklik/dipilih menyalakan bagian denah yang sesuai (pondasi → dinding →
  atap → dst), dengan animasi.
- WHEN fase dipilih, THEN bagian denah terkait menyala dan detail fase
  (durasi, apa yang dikerjakan, tips) tampil.

### CHECK-01 — Checklist dokumen & persiapan
- SHALL: 12 item checklist (sertifikat tanah, PBG, gambar kerja, survei
  tanah, pilih kontraktor, kontrak kerja, listrik PLN, air bersih, septic
  tank, dana cadangan, tetangga/RT, jadwal pengawasan) bisa dicentang,
  progres % tampil, dan keadaan tersimpan di localStorage.
- WHEN halaman dimuat ulang, THEN centangan tetap seperti sebelumnya.

### SKEN-01 — Skenario tersimpan
- SHALL: pengguna bisa menyimpan skenario RAB saat ini dengan nama (maks 5),
  melihat daftarnya (nama, luas, kelas, total), memuat kembali, dan menghapus.
- WHEN daftar penuh (5) dan pengguna menyimpan lagi, THEN tampilkan pesan
  bahwa daftar penuh — hapus dulu salah satu.
- WHEN halaman dimuat ulang, THEN daftar skenario tetap ada (localStorage).

### UMUM-01 — Mobile-first & tanpa error
- SHALL: layout mobile-first (lebar ≤480px rapi), tab navigasi bawah
  (RAB · Dana · Timeline · Checklist) bekerja, tidak ada tombol mati, tidak
  ada teks placeholder/lorem ipsum, tidak ada error console.
- SHALL: semua angka Rp diformat Indonesia (Rp 202.500.000), dibulatkan ke
  Rp 1.000.
- SHALL: footer mencantumkan "Estimasi 2026, bukan penawaran resmi" +
  sumber data (ljsstudio.id, arsitekrumah.co.id, inland.co.id, builder.id).
