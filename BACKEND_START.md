# 🚀 Cara Menjalankan Backend Laravel

Panduan untuk menjalankan backend Laravel agar frontend bisa terhubung.

---

## ⚠️ Error yang Sering Terjadi

Jika Anda mendapat error:
```
Network Error
ERR_CONNECTION_REFUSED
POST http://localhost:8000/api/orders net::ERR_CONNECTION_REFUSED
```

**Artinya:** Backend Laravel belum berjalan atau tidak bisa diakses.

---

## 📋 Langkah-langkah Menjalankan Backend

### 1. Buka Terminal di Folder Backend Laravel

```bash
cd path/to/laravel-project
```

### 2. Install Dependencies (jika belum)

```bash
composer install
```

### 3. Setup Environment

```bash
# Copy .env.example ke .env
cp .env.example .env

# Generate app key
php artisan key:generate
```

### 4. Setup Database

Edit file `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nama_database
DB_USERNAME=root
DB_PASSWORD=
```

### 5. Jalankan Migration & Seeder

```bash
# Migrate database
php artisan migrate

# Seed data (menu, admin user, dll)
php artisan db:seed
```

### 6. Jalankan Server

```bash
php artisan serve
```

Server akan berjalan di: `http://localhost:8000`

---

## ✅ Verifikasi Backend Berjalan

### Test di Browser:
Buka: `http://localhost:8000/api/menus`

Seharusnya return JSON data menu.

### Test dengan cURL:
```bash
curl http://localhost:8000/api/menus
```

---

## 🔧 Troubleshooting

### Port 8000 sudah digunakan

**Solution:**
```bash
# Gunakan port lain
php artisan serve --port=8001
```

Kemudian update `.env` frontend:
```env
VITE_API_URL=http://localhost:8001/api
```

### Database connection error

**Solution:**
1. Pastikan MySQL/XAMPP berjalan
2. Cek konfigurasi database di `.env`
3. Pastikan database sudah dibuat

### CORS Error

**Solution:**
Pastikan CORS sudah dikonfigurasi di `config/cors.php`:
```php
'allowed_origins' => [
    'http://localhost:3000',
],
```

---

## 📝 Checklist

Sebelum test frontend, pastikan:

- [ ] Backend Laravel sudah berjalan (`php artisan serve`)
- [ ] Server accessible di `http://localhost:8000`
- [ ] Database sudah di-migrate
- [ ] Seeder sudah dijalankan (menu, admin user)
- [ ] CORS sudah dikonfigurasi
- [ ] API endpoint `/api/menus` bisa diakses

---

## 🎯 Quick Start

```bash
# 1. Install dependencies
composer install

# 2. Setup .env
cp .env.example .env
php artisan key:generate

# 3. Setup database (edit .env dulu)
php artisan migrate
php artisan db:seed

# 4. Jalankan server
php artisan serve
```

---

**Last Updated:** November 2024







