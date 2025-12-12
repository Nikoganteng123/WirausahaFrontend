# 🍜 Website Jasa Titip Mie Gacoan

Aplikasi website untuk jasa titip Mie Gacoan menggunakan **Vue.js 3** dengan integrasi pembayaran **Midtrans Snap.js** dan backend **Laravel**.

## 📋 Fitur

- ✅ **Halaman Menu** - Menampilkan menu berdasarkan kategori (Mie, Dimsum, Minuman)
- ✅ **Keranjang Belanja** - Tambah, ubah jumlah, dan hapus item dari keranjang
- ✅ **Pembayaran Midtrans** - Integrasi dengan Midtrans Snap.js untuk proses pembayaran
- ✅ **Halaman Konfirmasi** - Menampilkan konfirmasi pesanan setelah pembayaran berhasil
- ✅ **Responsive Design** - Tampilan yang responsif untuk berbagai ukuran layar

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Buat file `.env` di root project (atau copy dari `.env.example`):

```env
VITE_API_URL=http://localhost:8000/api
```

**Catatan:** Ganti dengan URL API Laravel Anda yang sebenarnya.

### 3. Jalankan Development Server

```bash
npm run dev
```

Website akan berjalan di `http://localhost:3000`

### 4. Build untuk Production

```bash
npm run build
```

File hasil build akan berada di folder `dist/`

## 📁 Struktur Project

```
├── src/
│   ├── views/              # Halaman-halaman aplikasi
│   │   ├── Menu.vue        # Halaman menu dengan kategori
│   │   ├── Cart.vue        # Halaman keranjang belanja
│   │   └── Success.vue     # Halaman konfirmasi pesanan
│   ├── services/           # Service untuk API calls
│   │   ├── api.js          # Konfigurasi Axios
│   │   ├── menuService.js  # Service untuk menu API
│   │   └── orderService.js # Service untuk order API
│   ├── stores/             # State management
│   │   └── cart.js         # Cart store dengan reactive state
│   ├── data/               # Data fallback
│   │   └── menuData.js     # Data menu jika API belum siap
│   ├── utils/              # Utility functions
│   │   └── formatter.js    # Format currency (Rupiah)
│   ├── App.vue             # Root component dengan navbar
│   ├── main.js             # Entry point aplikasi
│   └── style.css           # Global styles
├── index.html              # HTML utama
├── vite.config.js          # Konfigurasi Vite
├── package.json            # Dependencies dan scripts
└── .env                    # Environment variables
```

## 🎯 Halaman Aplikasi

### 1. Halaman Menu (`/menu`)

- Menampilkan menu berdasarkan kategori:
  - **Mie** (5 menu)
  - **Dimsum** (5 menu)
  - **Minuman** (13 menu)
- Setiap menu menampilkan:
  - Nama menu
  - Harga (format Rupiah)
  - Tombol "Tambah ke Keranjang"
- Data diambil dari endpoint: `GET /api/menus`

### 2. Halaman Keranjang (`/cart`)

- Menampilkan daftar item yang dipilih user
- Fitur:
  - Ubah jumlah item (tambah/kurang)
  - Hapus item dari keranjang
  - Menampilkan total harga semua item
  - Tombol "Pesan & Bayar"
- Saat checkout:
  1. Membuat order ke `POST /api/orders`
  2. Menerima `snap_token` dari backend
  3. Membuka popup Midtrans Snap.js
  4. Setelah pembayaran berhasil → redirect ke halaman Success

### 3. Halaman Konfirmasi (`/success`)

- Menampilkan pesan konfirmasi pesanan
- Menampilkan nomor order
- Informasi bahwa admin akan segera membeli pesanan
- Tombol "Kembali ke Menu"

## 🔌 API Integration

### Endpoint yang Digunakan

#### 1. Get All Menus
```
GET /api/menus
```

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Mie Suit",
      "price": 15500,
      "category": "Mie"
    },
    ...
  ]
}
```

#### 2. Create Order
```
POST /api/orders
```

**Request Body:**
```json
{
  "items": [
    {
      "menu_id": 1,
      "quantity": 2,
      "price": 15500
    }
  ],
  "total": 31000
}
```

**Response:**
```json
{
  "order_id": "ORD-123456",
  "snap_token": "xxx-token-midtrans-xxx"
}
```

## 💳 Integrasi Midtrans

Aplikasi menggunakan **Midtrans Snap.js** untuk pembayaran:

1. Script Midtrans dimuat secara dinamis
2. Setelah menerima `snap_token` dari backend, aplikasi memanggil `window.snap.pay(token)`
3. Callback handlers:
   - `onSuccess`: Redirect ke halaman Success
   - `onPending`: Redirect dengan status pending
   - `onError`: Menampilkan error message
   - `onClose`: User menutup dialog

**Konfigurasi:**
- Environment: Sandbox (untuk development)
- Production: Ganti script URL ke production Midtrans

## 📦 Dependencies

### Production Dependencies
- **vue** ^3.4.0 - Framework Vue.js
- **vue-router** ^4.2.5 - Routing untuk Vue
- **axios** ^1.6.0 - HTTP client untuk API calls

### Development Dependencies
- **@vitejs/plugin-vue** ^5.0.0 - Plugin Vue untuk Vite
- **vite** ^5.0.0 - Build tool dan dev server

## 🎨 Fitur UI/UX

- **Gradient Background** - Background dengan gradient ungu
- **Card Design** - Menu dan cart items menggunakan card design
- **Sticky Navbar** - Navbar tetap terlihat saat scroll
- **Cart Badge** - Badge menunjukkan jumlah item di keranjang
- **Responsive** - Tampilan menyesuaikan dengan ukuran layar
- **Loading States** - Menampilkan loading saat fetch data
- **Error Handling** - Menampilkan error dengan fallback data

## 🗂️ State Management

Aplikasi menggunakan **Vue 3 Composition API** dengan reactive state untuk cart:

- `cartItems` - Array item di keranjang
- `addToCart(menu)` - Tambah item ke keranjang
- `updateQuantity(id, quantity)` - Update jumlah item
- `removeFromCart(id)` - Hapus item dari keranjang
- `clearCart()` - Kosongkan keranjang (setelah order berhasil)
- `totalPrice` - Total harga (computed)
- `totalItems` - Total jumlah item (computed)

## 🍜 Daftar Menu

### Menu Mie
1. Mie Suit — Rp15.500
2. Mie Hompimpa Lv 1–4 — Rp15.500
3. Mie Hompimpa Lv 6–8 — Rp16.400
4. Mie Gacoan Lv 0–4 — Rp15.500
5. Mie Gacoan Lv 6–8 — Rp16.400

### Menu Dimsum
1. Siomay — Rp14.500
2. Udang Rambutan — Rp14.500
3. Udang Keju — Rp14.500
4. Lumpia Udang — Rp14.500
5. Pangsit Goreng — Rp15.500

### Menu Minuman
1. Es Gobak Sodor — Rp14.500
2. Es Teklek — Rp11.400
3. Es Sluku Bathok — Rp11.400
4. Es Petak Umpet — Rp14.500
5. Air Mineral — Rp9.500
6. Lemon Tea — Rp11.400
7. Chocoan — Rp13.600
8. Orange — Rp10.500
9. Teh — Rp9.500
10. Teh Tarik — Rp11.800
11. Vanilla Latte — Rp13.600
12. Thai Tea — Rp13.600
13. Green Thai Tea — Rp13.600

## 🔧 Konfigurasi

### Vite Configuration

Proxy API sudah dikonfigurasi untuk development:

```js
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true
    }
  }
}
```

### Environment Variables

| Variable | Deskripsi | Default |
|----------|-----------|---------|
| `VITE_API_URL` | Base URL untuk API Laravel | `http://localhost:8000/api` |

## 🚧 Catatan Penting

1. **Fallback Data**: Jika API belum siap, aplikasi menggunakan data fallback dari `src/data/menuData.js`
2. **Midtrans Sandbox**: Saat ini menggunakan Midtrans Sandbox. Untuk production, ganti ke production URL
3. **CORS**: Pastikan backend Laravel sudah dikonfigurasi CORS untuk mengizinkan request dari `http://localhost:3000`
4. **Environment**: File `.env` tidak di-commit ke Git (sudah ada di `.gitignore`)

## 📝 Development Tips

1. **Hot Reload**: Vite menyediakan hot reload otomatis saat develop
2. **Network Tab**: Gunakan browser DevTools untuk melihat API calls
3. **Console Logs**: Periksa console untuk debugging Midtrans integration
4. **Vue DevTools**: Install Vue DevTools extension untuk debugging Vue components

## 🔗 Link Penting

- **Vue.js Documentation**: https://vuejs.org/
- **Vue Router**: https://router.vuejs.org/
- **Vite**: https://vitejs.dev/
- **Midtrans Documentation**: https://docs.midtrans.com/
- **Axios**: https://axios-http.com/

## 📄 License

Project ini dibuat untuk keperluan pembelajaran dan tugas kuliah.

---

**Happy Coding! 🚀**#   W i r a u s a h a F r o n t e n d  
 