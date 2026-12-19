# AR Kampus — Navigasi Ruangan (PWA)

Aplikasi mobile **navigasi ruangan kampus** dengan marker quest AR, rute per lantai,
mini-map, jadwal kuliah, dan fasilitas kampus. Dibuat dengan **Tailwind CSS** yang
sudah dibundel lokal (tetap tampil tanpa internet), tanpa build tool.

## Fitur
- **Panah chevron emas menempel di lantai** (default), mengalir ke arah tujuan —
  seperti panah di permukaan jalan.
- **Beam kuning** hanya muncul jika tujuan **dekat (< 15 m)** dan lokasi **tanpa atap**
  (toggle "Area terbuka" di Pengaturan, atau pilih Gedung = Luar Kampus). Di dalam
  gedung/beratap, beam otomatis tidak muncul dan kembali ke chevron lantai.
- Kompas bar dan panah pinggir saat tujuan di luar pandangan.
- **Indoor positioning**: QR marker (`BarcodeDetector`) + input manual gedung/lantai/titik.
  BLE beacon & Wi-Fi RTT tidak tersedia di browser — butuh aplikasi native.
- **Rute langkah-demi-langkah** termasuk naik/turun tangga, lift, dan eskalator.
- **Mini-map per lantai**: titik Anda, tujuan, jalur rute, tombol ganti lantai.
- **Jadwal kuliah**: pilih mata kuliah → langsung dinavigasikan; pengingat 10 menit.
- **Fasilitas terdekat**: toilet, musholla, kantin, parkir, ATM, wifi, **lift & eskalator**.
- **Panah bertahap** di panel langkah yang menyala mengikuti progres rute.
- Mode Demo (tanpa GPS/kompas), sensor kompas + GPS, PWA installable & offline.

## Menjalankan
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\Projek VR\serve.ps1"
```
Lalu buka `http://localhost:8080`. Untuk kamera/GPS di ponsel, deploy ke HTTPS
(Netlify / Vercel / GitHub Pages).

---

## APK Android (untuk tes di HP)
File siap pakai: **`AR-Kampus-debug.apk`** (~0,2 MB, sudah ditandatangani kunci debug).

**Cara install cepat lewat kabel (adb):**
```powershell
& "C:\Users\hilmi\AppData\Local\Android\Sdk\platform-tools\adb.exe" install -r "D:\Projek VR\AR-Kampus-debug.apk"
```
Pastikan USB debugging aktif di HP.

**Cara manual:** salin APK ke HP → buka → izinkan *Install from unknown sources*.

Catatan:
- Aplikasi berjalan **penuh offline** (aset web dibungkus di dalam APK).
- Saat pertama dibuka, izinkan **Kamera** dan **Lokasi**.
- Minimal SDK 24 (Android 7.0+), target SDK 35.
- Setelah mengubah file web (`index.html`, `app.js`, dll.), jalankan ulang:
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "D:\Projek VR\build-apk.ps1"
  ```

## Cara memasukkan data kelas & ruangan

Semua data ada di **`app.js`**. Contoh kasus: **Kelas 300 berada di Gedung A lantai 3**.
Ada **4 langkah**:

### 1. Buat simpul ruangan di `NODES`
Simpul = titik di peta. `x` = posisi ke timur, `y` = posisi ke utara (rentang 0–100).

```js
{ id: 'A3_300', name: 'Kelas 300', building: 'Gedung A', floor: 3, x: 30, y: 18, kind: 'room' }
```

Artinya:
- `id` unik → pakai pola `<huruf gedung><lantai>_<nama>` → `A3_300`
- `building` harus persis salah satu dari `BUILDINGS`
- `floor` angka (1/2/3), bukan tulisan "Lantai 3"
- `x`, `y` = letak ruangan di peta lantai (boleh diasumsikan)
- `kind`: `room` | `corridor` | `stairs` | `lift` | `escalator` | `facility`

Kalau lantai 3 belum ada koridor/tangga, buat juga simpulnya:

```js
{ id: 'A3_c', name: 'Koridor A Lt.3', building: 'Gedung A', floor: 3, x: 50, y: 50, kind: 'corridor' },
{ id: 'A3_s', name: 'Tangga A Lt.3', building: 'Gedung A', floor: 3, x: 18, y: 50, kind: 'stairs' },
{ id: 'A3_l', name: 'Lift A Lt.3', building: 'Gedung A', floor: 3, x: 82, y: 50, kind: 'lift' },
```

### 2. Hubungkan di `LINKS`
Tanpa ini, rute tidak bisa sampai ke ruangan. Format: `[dari, ke, jenis]`.

```js
['A3_c', 'A3_300', 'walk'],   // dari koridor ke kelas
['A3_c', 'A3_s', 'walk'],     // koridor ke tangga
['A2_s', 'A3_s', 'stairs'],   // tangga lantai 2 -> 3
['A2_l', 'A3_l', 'lift']      // lift lantai 2 -> 3
```

Jenis yang dikenal: `walk`, `stairs`, `lift`, `escalator`.

### 3. Daftarkan di `ROOMS` agar muncul di daftar & pencarian
```js
{ id: 'a300', name: 'Kelas 300', building: 'Gedung A', floor: 'Lantai 3', type: 'Kelas', node: 'A3_300' }
```
`node` **harus sama** dengan `id` simpul di langkah 1.

### 4. (Opsional) masukkan ke jadwal `SCHEDULE`
```js
{ course: 'Pemrograman Mobile', lecturer: 'Pak Hilmi', day: 'Senin', time: '08:00', room: 'a300' }
```
`room` merujuk ke `id` di `ROOMS` (`a300`).

### 5. (Opsional) pasang QR marker
Cetak/tempel QR dengan isi:

```
A|3|A3_300
```

Format: `<kode gedung>|<lantai>|<id simpul>`. Kode gedung: `A`, `B`, `C`, `D`, `P` (Pusat).
Boleh juga langsung pakai id simpul saja: `A3_300`.

Untuk fasilitas (toilet, lift, dll.), caranya sama, tapi daftarkan di `FACILITIES`:
```js
{ id: 'f14', name: 'Toilet A Lt.3', building: 'Gedung A', floor: 'Lantai 3', type: 'Toilet', node: 'A3_toilet' }
```

## Ringkasan hubungan data
```
NODES   → titik fisik (gedung, lantai, koordinat peta)
LINKS   → jalur antar titik (jalur + tangga/lift/eskalator)
ROOMS   → ruangan yang tampil di pencarian (node = id NODES)
FACILITIES → fasilitas (node = id NODES)
SCHEDULE → jadwal (room = id ROOMS)
QR      → kode "A|3|A3_300" = posisi awal pengguna
```

## Catatan
- Data bawaan adalah contoh; ganti dengan data kampus Anda sebelum dipakai nyata.
- Koordinat `x/y` dipakai untuk mini-map & arah relatif, bukan koordinat GPS.
- Untuk akurasi industri (tanpa scan QR), dibutuhkan BLE beacon + aplikasi native Android/iOS.
