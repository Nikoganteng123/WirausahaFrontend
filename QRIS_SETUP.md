# 🖼️ QRIS Image Setup Guide

Panduan untuk setup QRIS image di aplikasi.

---

## 📍 Lokasi File QRIS

### Opsi 1: Public Folder (Recommended)

Letakkan file QRIS di folder `public` Laravel:

```
laravel-project/
  └── public/
      └── qris.png  (atau qris.jpg)
```

**URL Access:**
```
http://localhost:8000/qris.png
```

### Opsi 2: Storage Folder

Letakkan file QRIS di storage:

```
laravel-project/
  └── storage/
      └── app/
          └── public/
              └── qris.png
```

**Jalankan:**
```bash
php artisan storage:link
```

**URL Access:**
```
http://localhost:8000/storage/qris.png
```

---

## 🎨 Spesifikasi QRIS Image

### Format File
- **Format:** PNG atau JPG
- **Ukuran:** Minimal 300x300px (disarankan 500x500px atau lebih besar)
- **Nama file:** `qris.png` atau `qris.jpg`

### Kualitas
- Resolusi tinggi (minimal 300 DPI)
- Background putih atau transparan
- QR code jelas dan mudah di-scan

---

## 🔧 Cara Generate QRIS

### 1. Dari Bank/E-Wallet
- Buka aplikasi bank atau e-wallet Anda
- Pilih menu "QRIS" atau "QR Code"
- Screenshot atau download QR code
- Simpan sebagai `qris.png`

### 2. Online Generator
- Gunakan generator QRIS online
- Input nomor rekening atau data pembayaran
- Download QR code
- Simpan sebagai `qris.png`

### 3. Dari Midtrans/Provider Payment
- Jika punya akun payment gateway
- Generate QRIS dari dashboard
- Download QR code
- Simpan sebagai `qris.png`

---

## ✅ Testing

### Test di Browser
Buka URL berikut di browser:
```
http://localhost:8000/qris.png
```

Jika gambar muncul, berarti setup sudah benar.

### Test di Frontend
1. Buka halaman Payment di frontend
2. QRIS image seharusnya muncul
3. Jika tidak muncul, cek console browser untuk error

---

## 🐛 Troubleshooting

### QRIS tidak muncul

**Problem:** Image tidak ditemukan (404 error)

**Solution:**
1. Pastikan file `qris.png` ada di folder `public/`
2. Pastikan nama file benar (case-sensitive)
3. Clear cache browser
4. Restart Laravel server

### QRIS muncul tapi tidak bisa di-scan

**Problem:** QR code tidak jelas atau terlalu kecil

**Solution:**
1. Gunakan QR code dengan resolusi lebih tinggi
2. Pastikan ukuran minimal 300x300px
3. Test scan dengan aplikasi e-wallet

### QRIS di storage tidak muncul

**Problem:** File di storage tapi tidak bisa diakses

**Solution:**
```bash
# Pastikan storage link sudah dibuat
php artisan storage:link

# Cek apakah link sudah ada
ls -la public/storage
```

---

## 📝 Update Frontend (Opsional)

Jika QRIS image di storage, update `Payment.vue`:

```js
const qrisImageUrl = ref(
  `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/qris.png`
)
```

Atau jika ingin dinamis dari API:

```js
// Load dari API
const loadQRIS = async () => {
  try {
    const response = await api.get('/qris-url')
    qrisImageUrl.value = response.data.url
  } catch (error) {
    console.error('Error loading QRIS:', error)
  }
}
```

---

## 🔒 Security Note

- Jangan commit QRIS image ke public repository jika mengandung informasi sensitif
- Gunakan `.gitignore` untuk exclude file QRIS jika perlu
- Pastikan hanya admin yang bisa update QRIS image

---

**Last Updated:** November 2024







