# 👤 Admin Setup Guide

Panduan untuk setup admin user di aplikasi.

---

## 📋 Overview

### Sistem Login

1. **Admin** → **Perlu Login**
   - Login di `/admin`
   - Akses dashboard untuk approve pesanan
   - Kelola status jastip

2. **Customer/User** → **TIDAK Perlu Login**
   - Bisa langsung pesan tanpa registrasi
   - Hanya isi nama pemesan saat checkout
   - Tidak ada sistem registrasi/login untuk customer

---

## 🔧 Setup Admin User

### Method 1: Via Seeder (Recommended)

**1. Buat Seeder:**
```bash
php artisan make:seeder AdminSeeder
```

**2. Edit Seeder:**
```php
// database/seeders/AdminSeeder.php
<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run()
    {
        // Cek apakah admin sudah ada
        $admin = User::where('email', 'admin@example.com')->first();
        
        if (!$admin) {
            User::create([
                'name' => 'Admin',
                'email' => 'admin@example.com',
                'password' => Hash::make('password123'),
                'role' => 'admin'
            ]);
            
            $this->command->info('Admin user created successfully!');
            $this->command->info('Email: admin@example.com');
            $this->command->info('Password: password123');
        } else {
            $this->command->info('Admin user already exists!');
        }
    }
}
```

**3. Jalankan Seeder:**
```bash
php artisan db:seed --class=AdminSeeder
```

---

### Method 2: Via Tinker

```bash
php artisan tinker
```

Kemudian jalankan:
```php
use App\Models\User;
use Illuminate\Support\Facades\Hash;

User::create([
    'name' => 'Admin',
    'email' => 'admin@example.com',
    'password' => Hash::make('password123'),
    'role' => 'admin'
]);
```

---

### Method 3: Via Migration

**1. Buat Migration:**
```bash
php artisan make:migration create_admin_user
```

**2. Edit Migration:**
```php
// database/migrations/xxxx_create_admin_user.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

return new class extends Migration
{
    public function up()
    {
        // Pastikan users table sudah ada
        if (Schema::hasTable('users')) {
            User::create([
                'name' => 'Admin',
                'email' => 'admin@example.com',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'email_verified_at' => now()
            ]);
        }
    }

    public function down()
    {
        User::where('email', 'admin@example.com')->delete();
    }
};
```

**3. Jalankan Migration:**
```bash
php artisan migrate
```

---

## 🔐 Default Credentials

Setelah setup, gunakan credentials berikut untuk login:

- **Email:** `admin@example.com`
- **Password:** `password123`

**⚠️ PENTING:** Ganti password setelah pertama kali login!

---

## 🛡️ Update Password Admin

### Via Tinker:
```bash
php artisan tinker
```
```php
$admin = User::where('email', 'admin@example.com')->first();
$admin->password = Hash::make('new_password_here');
$admin->save();
```

### Via Dashboard (jika sudah ada fitur):
- Login sebagai admin
- Buka menu "Change Password"
- Update password

---

## 👥 Multiple Admin Users

Untuk membuat admin tambahan:

```php
User::create([
    'name' => 'Admin 2',
    'email' => 'admin2@example.com',
    'password' => Hash::make('password123'),
    'role' => 'admin'
]);
```

---

## 🔒 Security Best Practices

1. **Ganti Password Default:**
   - Jangan gunakan password default di production
   - Gunakan password yang kuat (minimal 8 karakter, kombinasi huruf, angka, simbol)

2. **Role-Based Access:**
   - Pastikan middleware hanya allow user dengan role 'admin'
   - Validasi role di setiap admin endpoint

3. **Rate Limiting:**
   - Tambahkan rate limiting untuk login endpoint
   - Prevent brute force attacks

4. **Token Expiration:**
   - Set token expiration time yang wajar
   - Implement refresh token jika perlu

---

## 🧪 Testing Login

### Via Browser:
1. Buka `http://localhost:3000/admin`
2. Masukkan email dan password
3. Klik "Login"
4. Seharusnya redirect ke `/admin/dashboard`

### Via cURL:
```bash
curl -X POST http://localhost:8000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

---

## 📝 User Table Schema

Pastikan `users` table punya kolom `role`:

```php
Schema::table('users', function (Blueprint $table) {
    $table->enum('role', ['admin', 'user'])->default('user')->after('email');
});
```

---

## 🐛 Troubleshooting

### Error: "Email atau password salah"

**Solution:**
1. Pastikan user admin sudah dibuat
2. Cek email dan password yang digunakan
3. Pastikan password di-hash dengan benar
4. Cek role user adalah 'admin'

### Error: "Unauthenticated" saat akses dashboard

**Solution:**
1. Pastikan token dikirim di header Authorization
2. Cek token masih valid (belum expired)
3. Pastikan middleware auth:sanctum sudah di-setup
4. Cek user masih ada di database

### Admin tidak bisa login

**Solution:**
1. Cek apakah user ada di database:
   ```php
   User::where('email', 'admin@example.com')->first();
   ```
2. Reset password jika perlu
3. Cek role user adalah 'admin'

---

## ✅ Checklist Setup

- [ ] User table punya kolom `role`
- [ ] Admin user sudah dibuat
- [ ] Password sudah di-hash
- [ ] Role admin sudah di-set
- [ ] Login endpoint sudah di-test
- [ ] Dashboard bisa diakses setelah login
- [ ] Password default sudah diganti (untuk production)

---

**Last Updated:** November 2024







