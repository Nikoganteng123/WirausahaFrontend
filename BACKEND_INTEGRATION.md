# 🔌 Backend Laravel Integration Guide

Dokumentasi untuk integrasi frontend Vue.js dengan backend Laravel.

---

## 📋 Daftar Isi

1. [Endpoint yang Dibutuhkan](#endpoint-yang-dibutuhkan)
2. [Struktur Response](#struktur-response)
3. [Upload File](#upload-file)
4. [Authentication Admin](#authentication-admin)
5. [Database Schema](#database-schema)
6. [QRIS Image Setup](#qris-image-setup)

---

## 🔌 Endpoint yang Dibutuhkan

### 1. GET /api/menus

Mengambil semua menu yang tersedia.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "kategori": "Mie",
      "nama": "Mie Suit",
      "harga": "15500.00",
      "level_opsional": null,
      "created_at": "2024-11-02T12:00:00.000000Z",
      "updated_at": "2024-11-02T12:00:00.000000Z"
    }
  ]
}
```

---

### 2. POST /api/orders

Membuat order baru.

**Request:**
```json
{
  "nama_pemesan": "John Doe",
  "items": [
    {
      "menu_id": 1,
      "quantity": 2
    },
    {
      "menu_id": 6,
      "quantity": 1
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order berhasil dibuat",
  "data": {
    "id": 1,
    "nama_pemesan": "John Doe",
    "total_amount": "45500.00",
    "status": "pending",
    "payment_proof": null,
    "created_at": "2024-11-02T20:00:00.000000Z",
    "updated_at": "2024-11-02T20:00:00.000000Z",
    "order_items": [
      {
        "id": 1,
        "order_id": 1,
        "menu_id": 1,
        "quantity": 2,
        "subtotal": "31000.00",
        "menu": {
          "id": 1,
          "nama": "Mie Suit",
          "harga": "15500.00"
        }
      }
    ]
  }
}
```

**Validation Rules:**
- `nama_pemesan`: required|string|max:255
- `items`: required|array|min:1
- `items.*.menu_id`: required|exists:menus,id
- `items.*.quantity`: required|integer|min:1

---

### 3. GET /api/orders/{id}

Mengambil detail order berdasarkan ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nama_pemesan": "John Doe",
    "total_amount": "45500.00",
    "status": "pending",
    "payment_proof": null,
    "created_at": "2024-11-02T20:00:00.000000Z",
    "updated_at": "2024-11-02T20:00:00.000000Z",
    "order_items": [...]
  }
}
```

---

### 4. POST /api/orders/{id}/payment-proof

Upload bukti pembayaran.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `payment_proof`: file (image, max: 5MB)
  - `order_id`: integer (optional, bisa dari URL)

**Response:**
```json
{
  "success": true,
  "message": "Bukti pembayaran berhasil diupload",
  "data": {
    "id": 1,
    "payment_proof": "payment-proofs/order_1_1234567890.jpg",
    "status": "pending_verification",
    "updated_at": "2024-11-02T20:05:00.000000Z"
  }
}
```

**Implementation:**
```php
// OrderController.php
public function uploadPaymentProof(Request $request, $id)
{
    $request->validate([
        'payment_proof' => 'required|image|mimes:jpeg,png,jpg|max:5120'
    ]);

    $order = Order::findOrFail($id);
    
    if ($request->hasFile('payment_proof')) {
        $file = $request->file('payment_proof');
        $filename = 'order_' . $order->id . '_' . time() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('payment-proofs', $filename, 'public');
        
        $order->payment_proof = $path;
        $order->status = 'pending_verification';
        $order->save();
    }

    return response()->json([
        'success' => true,
        'message' => 'Bukti pembayaran berhasil diupload',
        'data' => $order
    ]);
}
```

**Storage Setup:**
```bash
php artisan storage:link
```

Pastikan di `config/filesystems.php`:
```php
'public' => [
    'driver' => 'local',
    'root' => storage_path('app/public'),
    'url' => env('APP_URL').'/storage',
    'visibility' => 'public',
],
```

---

## 🔐 Authentication Admin

**Catatan Penting:**
- **Admin perlu login** untuk akses dashboard dan approve pesanan
- **Customer/User TIDAK perlu login** - mereka hanya isi nama saat checkout
- Buat user admin di database atau seeder

### Setup Admin User

**Via Seeder:**
```php
// database/seeders/AdminSeeder.php
use App\Models\User;
use Illuminate\Support\Facades\Hash;

public function run()
{
    User::create([
        'name' => 'Admin',
        'email' => 'admin@example.com',
        'password' => Hash::make('password123'),
        'role' => 'admin'
    ]);
}
```

**Via Tinker:**
```bash
php artisan tinker
```
```php
User::create([
    'name' => 'Admin',
    'email' => 'admin@example.com',
    'password' => Hash::make('password123'),
    'role' => 'admin'
]);
```

### 5. POST /api/admin/login

Login admin.

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login berhasil",
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com"
  }
}
```

**Implementation (Laravel Sanctum):**
```php
// AdminController.php
public function login(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'password' => 'required'
    ]);

    $user = User::where('email', $request->email)
                ->where('role', 'admin')
                ->first();

    if (!$user || !Hash::check($request->password, $user->password)) {
        return response()->json([
            'success' => false,
            'message' => 'Email atau password salah'
        ], 401);
    }

    $token = $user->createToken('admin-token')->plainTextToken;

    return response()->json([
        'success' => true,
        'message' => 'Login berhasil',
        'token' => $token,
        'user' => $user
    ]);
}
```

**Middleware:**
```php
// routes/api.php
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('admin')->group(function () {
        Route::get('/orders', [AdminController::class, 'getAllOrders']);
        // ... other admin routes
    });
});
```

---

### 6. GET /api/admin/orders

Mengambil semua order (dengan filter).

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `status`: filter by status (pending, paid, processing, completed, rejected)
- `paid_only`: boolean (hanya order yang sudah dibayar)
- `unpaid_only`: boolean (hanya order yang belum dibayar)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nama_pemesan": "John Doe",
      "total_amount": "45500.00",
      "status": "pending_verification",
      "payment_proof": "payment-proofs/order_1_1234567890.jpg",
      "created_at": "2024-11-02T20:00:00.000000Z",
      "updated_at": "2024-11-02T20:05:00.000000Z",
      "order_items": [
        {
          "id": 1,
          "quantity": 2,
          "subtotal": "31000.00",
          "menu": {
            "id": 1,
            "nama": "Mie Suit",
            "harga": "15500.00"
          }
        }
      ]
    }
  ],
  "summary": {
    "total": 10,
    "pending": 3,
    "paid": 2,
    "processing": 2,
    "completed": 3
  }
}
```

---

### 7. POST /api/admin/orders/{id}/approve

Approve pembayaran.

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Pembayaran berhasil di-approve",
  "data": {
    "id": 1,
    "status": "paid",
    "updated_at": "2024-11-02T20:10:00.000000Z"
  }
}
```

**Implementation:**
```php
public function approvePayment($id)
{
    $order = Order::findOrFail($id);
    
    if ($order->status !== 'pending_verification') {
        return response()->json([
            'success' => false,
            'message' => 'Order tidak dalam status pending verification'
        ], 400);
    }

    $order->status = 'paid';
    $order->save();

    return response()->json([
        'success' => true,
        'message' => 'Pembayaran berhasil di-approve',
        'data' => $order
    ]);
}
```

---

### 8. POST /api/admin/orders/{id}/reject

Tolak pembayaran.

**Request:**
```json
{
  "reason": "Bukti pembayaran tidak jelas"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Pembayaran ditolak",
  "data": {
    "id": 1,
    "status": "rejected",
    "rejection_reason": "Bukti pembayaran tidak jelas",
    "updated_at": "2024-11-02T20:10:00.000000Z"
  }
}
```

---

### 9. POST /api/admin/orders/{id}/jastip

Update status jastip.

**Request:**
```json
{
  "status": "processing"  // atau "completed"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Status jastip berhasil diupdate",
  "data": {
    "id": 1,
    "status": "processing",
    "updated_at": "2024-11-02T20:15:00.000000Z"
  }
}
```

**Implementation:**
```php
public function updateJastipStatus(Request $request, $id)
{
    $request->validate([
        'status' => 'required|in:processing,completed'
    ]);

    $order = Order::findOrFail($id);
    
    if ($order->status !== 'paid' && $request->status === 'processing') {
        return response()->json([
            'success' => false,
            'message' => 'Order harus dalam status paid untuk mulai jastip'
        ], 400);
    }

    if ($order->status !== 'processing' && $request->status === 'completed') {
        return response()->json([
            'success' => false,
            'message' => 'Order harus dalam status processing untuk selesai'
        ], 400);
    }

    $order->status = $request->status;
    $order->save();

    return response()->json([
        'success' => true,
        'message' => 'Status jastip berhasil diupdate',
        'data' => $order
    ]);
}
```

---

## 📊 Database Schema

### Orders Table
```php
Schema::create('orders', function (Blueprint $table) {
    $table->id();
    $table->string('nama_pemesan');
    $table->decimal('total_amount', 10, 2);
    $table->enum('status', [
        'pending',
        'pending_verification',
        'paid',
        'processing',
        'completed',
        'rejected'
    ])->default('pending');
    $table->string('payment_proof')->nullable();
    $table->text('rejection_reason')->nullable();
    $table->timestamps();
});
```

### Order Items Table
```php
Schema::create('order_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('order_id')->constrained()->onDelete('cascade');
    $table->foreignId('menu_id')->constrained()->onDelete('cascade');
    $table->integer('quantity');
    $table->decimal('subtotal', 10, 2);
    $table->timestamps();
});
```

### Menus Table
```php
Schema::create('menus', function (Blueprint $table) {
    $table->id();
    $table->string('kategori');
    $table->string('nama');
    $table->decimal('harga', 10, 2);
    $table->string('level_opsional')->nullable();
    $table->timestamps();
});
```

### Users Table (untuk Admin)
```php
Schema::create('users', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email')->unique();
    $table->timestamp('email_verified_at')->nullable();
    $table->string('password');
    $table->enum('role', ['admin', 'user'])->default('user');
    $table->rememberToken();
    $table->timestamps();
});
```

---

## 🖼️ QRIS Image Setup

### Cara Setup QRIS Image

1. **Siapkan QRIS Image:**
   - Buat atau download QRIS code Anda
   - Format: PNG atau JPG
   - Ukuran: minimal 300x300px (disarankan 500x500px)
   - Nama file: `qris.png` atau `qris.jpg`

2. **Letakkan di Public Folder:**
   ```
   public/qris.png
   ```
   Atau bisa juga di storage:
   ```
   storage/app/public/qris.png
   ```

3. **Update Frontend (opsional):**
   Jika QRIS image di storage, update URL di `Payment.vue`:
   ```js
   const qrisImageUrl = ref(
     `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/qris.png`
   )
   ```

4. **Atau dari Database/API:**
   Bisa juga return QRIS URL dari API:
   ```php
   // OrderController atau MenuController
   return response()->json([
       'qris_url' => asset('storage/qris.png')
   ]);
   ```

---

## 🔒 CORS Configuration

Pastikan CORS sudah dikonfigurasi di `config/cors.php`:

```php
'paths' => ['api/*'],

'allowed_methods' => ['*'],

'allowed_origins' => [
    'http://localhost:3000',
    env('FRONTEND_URL', 'http://localhost:3000')
],

'allowed_headers' => ['*'],

'exposed_headers' => [],

'max_age' => 0,

'supports_credentials' => false,
```

---

## 📝 Routes Example

```php
// routes/api.php

// Public routes
Route::get('/menus', [MenuController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{id}', [OrderController::class, 'show']);
Route::post('/orders/{id}/payment-proof', [OrderController::class, 'uploadPaymentProof']);

// Admin routes
Route::post('/admin/login', [AdminController::class, 'login']);

Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/orders', [AdminController::class, 'getAllOrders']);
    Route::get('/orders/{id}', [AdminController::class, 'getOrderDetail']);
    Route::post('/orders/{id}/approve', [AdminController::class, 'approvePayment']);
    Route::post('/orders/{id}/reject', [AdminController::class, 'rejectPayment']);
    Route::post('/orders/{id}/jastip', [AdminController::class, 'updateJastipStatus']);
});
```

---

## 🎯 Status Flow

```
pending → pending_verification → paid → processing → completed
                              ↓
                          rejected
```

**Penjelasan:**
1. **pending**: Order baru dibuat, belum ada bukti pembayaran
2. **pending_verification**: Bukti pembayaran sudah diupload, menunggu approval admin
3. **paid**: Pembayaran sudah di-approve admin
4. **processing**: Admin sedang melakukan jastip (membeli pesanan)
5. **completed**: Jastip selesai, pesanan sudah dibeli
6. **rejected**: Pembayaran ditolak admin

---

## 🧪 Testing Endpoints

### Test dengan cURL

```bash
# 1. Get menus
curl http://localhost:8000/api/menus

# 2. Create order
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "nama_pemesan": "Test User",
    "items": [{"menu_id": 1, "quantity": 2}]
  }'

# 3. Upload payment proof
curl -X POST http://localhost:8000/api/orders/1/payment-proof \
  -F "payment_proof=@/path/to/image.jpg"

# 4. Admin login
curl -X POST http://localhost:8000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'

# 5. Get orders (with token)
curl http://localhost:8000/api/admin/orders \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## ⚠️ Catatan Penting

1. **File Upload:**
   - Maksimal ukuran: 5MB
   - Format yang diizinkan: jpeg, png, jpg
   - Pastikan `storage:link` sudah dijalankan

2. **Authentication:**
   - Gunakan Laravel Sanctum untuk token-based auth
   - Token disimpan di localStorage frontend
   - Auto-inject di setiap request via axios interceptor

3. **Security:**
   - Validasi semua input
   - Sanitize file upload
   - Rate limiting untuk API
   - CORS hanya untuk frontend URL yang diizinkan

4. **Error Handling:**
   - Return format error yang konsisten
   - Include error message yang jelas
   - Status code yang sesuai (400, 401, 404, 422, 500)

---

**Version:** 1.0.0  
**Last Updated:** November 2024  
**Contact:** Backend Developer

