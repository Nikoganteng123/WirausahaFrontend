# 📚 Dokumentasi Teknis - Website Jasa Titip Mie Gacoan

## 📖 Daftar Isi

1. [Overview](#overview)
2. [Arsitektur Aplikasi](#arsitektur-aplikasi)
3. [Struktur File Detail](#struktur-file-detail)
4. [Flow Aplikasi](#flow-aplikasi)
5. [API Integration](#api-integration)
6. [State Management](#state-management)
7. [Routing](#routing)
8. [Pembayaran Midtrans](#pembayaran-midtrans)

---

## 🎯 Overview

Aplikasi web untuk jasa titip Mie Gacoan yang memungkinkan user untuk:
1. Melihat daftar menu berdasarkan kategori
2. Menambah item ke keranjang
3. Melakukan checkout dan pembayaran via Midtrans
4. Melihat konfirmasi pesanan

**Tech Stack:**
- Vue.js 3 (Composition API)
- Vue Router 4
- Vite 5
- Axios
- Midtrans Snap.js

---

## 🏗️ Arsitektur Aplikasi

```
┌─────────────────────────────────────┐
│         Browser (User)              │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      Vue.js Frontend (Port 3000)     │
│  ┌──────────────────────────────┐    │
│  │  Router (Vue Router)        │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │  Views (Menu/Cart/Success)    │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │  Services (API Calls)        │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │  Stores (Cart State)         │    │
│  └──────────────────────────────┘    │
└──────────────┬──────────────────────┘
               │ HTTP/Axios
               ▼
┌─────────────────────────────────────┐
│    Laravel Backend API (Port 8000)  │
│  ┌──────────────────────────────┐    │
│  │  /api/menus                  │    │
│  │  /api/orders                 │    │
│  └──────────────────────────────┘    │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      Midtrans Payment Gateway        │
└──────────────────────────────────────┘
```

---

## 📁 Struktur File Detail

### `/src/services/`

#### `api.js`
Konfigurasi Axios dengan base URL dari environment variable.

**Kegunaan:**
- Centralized API configuration
- Auto include headers (Content-Type, Accept)
- Base URL dari `VITE_API_URL`

#### `menuService.js`
Service untuk operasi menu.

**Methods:**
- `getAllMenus()` - Ambil semua menu dari API
- `getMenusByCategory(category)` - Filter menu by kategori

#### `orderService.js`
Service untuk operasi order dan pembayaran.

**Methods:**
- `createOrder(orderData)` - Buat order dan dapatkan snap_token

### `/src/stores/`

#### `cart.js`
Cart state management menggunakan Vue 3 Composition API.

**State:**
```js
cartItems = ref([]) // Reactive array
```

**Functions:**
- `addToCart(menu)` - Tambah item, increment jika sudah ada
- `updateQuantity(id, quantity)` - Update jumlah, remove jika <= 0
- `removeFromCart(id)` - Hapus item
- `clearCart()` - Kosongkan semua

**Computed:**
- `totalPrice` - Total harga semua item
- `totalItems` - Total jumlah item (quantity)

### `/src/views/`

#### `Menu.vue`
Halaman utama menampilkan menu.

**Features:**
- Category tabs (Mie, Dimsum, Minuman)
- Grid layout untuk menu items
- Loading & error states
- Fallback ke data lokal jika API error
- "Tambah ke Keranjang" button

**Lifecycle:**
- `onMounted()` → Load menus dari API

#### `Cart.vue`
Halaman keranjang belanja.

**Features:**
- List semua item di cart
- Quantity controls (+, -)
- Remove item
- Total price calculation
- "Pesan & Bayar" button
- Midtrans Snap.js integration

**Flow:**
1. User klik "Pesan & Bayar"
2. `handleCheckout()` → POST `/api/orders`
3. Terima `snap_token`
4. `window.snap.pay(token)`
5. Callback handler → Redirect ke Success

#### `Success.vue`
Halaman konfirmasi setelah pembayaran.

**Features:**
- Success icon & message
- Order ID display
- Status message (pending/success)
- "Kembali ke Menu" button

---

## 🔄 Flow Aplikasi

### Flow 1: User Memilih Menu

```
User → Menu.vue
  ↓
Klik "Tambah ke Keranjang"
  ↓
addToCart(menu) → cart.js
  ↓
Cart items updated (reactive)
  ↓
Navbar badge updated
```

### Flow 2: User Checkout

```
User → Cart.vue
  ↓
Klik "Pesan & Bayar"
  ↓
handleCheckout()
  ↓
POST /api/orders (orderService)
  ↓
Terima { order_id, snap_token }
  ↓
window.snap.pay(snap_token)
  ↓
Midtrans Payment Dialog
  ↓
onSuccess callback
  ↓
clearCart()
  ↓
Redirect → Success.vue
```

### Flow 3: Load Menu Data

```
Menu.vue mounted
  ↓
menuService.getAllMenus()
  ↓
API call: GET /api/menus
  ↓
Success → Update menus state
Error → Use fallback data (menuData.js)
  ↓
Render menu cards
```

---

## 🔌 API Integration

### Request Format

**Base URL:** `VITE_API_URL` (default: `http://localhost:8000/api`)

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Accept": "application/json"
}
```

### Endpoints

#### 1. GET /api/menus

**Request:**
```http
GET /api/menus
```

**Response Success (200):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Mie Suit",
      "price": 15500,
      "category": "Mie"
    }
  ]
}
```

**Error Handling:**
- Jika API error → gunakan fallback data dari `menuData.js`

#### 2. POST /api/orders

**Request:**
```http
POST /api/orders
Content-Type: application/json

{
  "items": [
    {
      "menu_id": 1,
      "quantity": 2,
      "price": 15500
    },
    {
      "menu_id": 6,
      "quantity": 1,
      "price": 14500
    }
  ],
  "total": 45500
}
```

**Response Success (200):**
```json
{
  "order_id": "ORD-20240115-123456",
  "snap_token": "xxx-midtrans-token-xxx"
}
```

**Response Error (400/500):**
```json
{
  "message": "Error message"
}
```

---

## 💾 State Management

### Cart State Structure

```js
cartItems = [
  {
    id: 1,              // Menu ID
    name: "Mie Suit",    // Menu name
    price: 15500,        // Per item price
    category: "Mie",     // Menu category
    quantity: 2          // Jumlah item
  }
]
```

### State Updates

**Add to Cart:**
```js
// Jika item belum ada → push baru
// Jika item sudah ada → increment quantity
```

**Update Quantity:**
```js
// Jika quantity > 0 → update
// Jika quantity <= 0 → remove from cart
```

**Clear Cart:**
```js
// Setelah order berhasil → reset cartItems = []
```

---

## 🛣️ Routing

### Route Configuration

```js
const routes = [
  {
    path: '/',
    redirect: '/menu'  // Default redirect ke menu
  },
  {
    path: '/menu',
    name: 'Menu',
    component: Menu.vue
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart.vue
  },
  {
    path: '/success',
    name: 'Success',
    component: Success.vue,
    props: route => ({ 
      order_id: route.query.order_id 
    })
  }
]
```

### Navigation

- **Programmatic:**
  ```js
  router.push('/cart')
  router.push({ name: 'Success', query: { order_id: 'xxx' } })
  ```

- **Declarative:**
  ```vue
  <router-link to="/menu">Menu</router-link>
  ```

---

## 💳 Pembayaran Midtrans

### Setup

1. **Load Script:**
   ```js
   // Dinamis load dari CDN
   script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
   script.setAttribute('data-client-key', 'SB-Mid-client-xxx')
   ```

2. **Payment Flow:**
   ```js
   window.snap.pay(snap_token, {
     onSuccess: (result) => {
       // Payment berhasil
       // Clear cart
       // Redirect ke Success
     },
     onPending: (result) => {
       // Payment pending
       // Redirect dengan status pending
     },
     onError: (result) => {
       // Payment error
       // Show error message
     },
     onClose: () => {
       // User tutup dialog
       // Bisa tambahkan handling
     }
   })
   ```

### Callback Parameters

**onSuccess:**
```json
{
  "order_id": "ORD-xxx",
  "transaction_status": "settlement",
  "payment_type": "bank_transfer"
}
```

**onPending:**
```json
{
  "order_id": "ORD-xxx",
  "transaction_status": "pending"
}
```

---

## 🎨 Styling Approach

### CSS Methodology
- **Scoped Styles** - Setiap component punya `<style scoped>`
- **Global Styles** - Di `src/style.css` untuk reset & base styles
- **CSS Variables** - Bisa ditambahkan untuk theming

### Design System

**Colors:**
- Primary: `#667eea` (Purple)
- Secondary: `#764ba2` (Dark Purple)
- Success: `#10b981` (Green)
- Danger: `#ef4444` (Red)
- Warning: `#f59e0b` (Orange)

**Typography:**
- Font: System fonts (-apple-system, BlinkMacSystemFont, Segoe UI, etc.)
- Sizes: Responsive dengan rem units

**Spacing:**
- Consistent padding/margin dengan multiples of 5px/10px

---

## 🐛 Error Handling

### API Errors

```js
try {
  const data = await menuService.getAllMenus()
  menus.value = data
} catch (error) {
  // Fallback ke local data
  console.warn('API error, using fallback')
  menus.value = menuData
}
```

### Payment Errors

```js
window.snap.pay(token, {
  onError: (result) => {
    alert('Pembayaran gagal. Silakan coba lagi.')
    // Log untuk debugging
    console.error('Payment error:', result)
  }
})
```

---

## 📱 Responsive Design

### Breakpoints

- **Mobile:** < 768px
- **Tablet:** 768px - 1024px
- **Desktop:** > 1024px

### Mobile Optimizations

- Menu grid: `minmax(200px, 1fr)`
- Cart item: Vertical layout
- Touch-friendly buttons (min 44x44px)

---

## ✅ Checklist Development

- [x] Setup Vue 3 + Vite
- [x] Setup Vue Router
- [x] Setup Axios dengan base URL
- [x] Buat Cart Store (Composition API)
- [x] Halaman Menu dengan kategori
- [x] Halaman Cart dengan CRUD
- [x] Integrasi Midtrans Snap.js
- [x] Halaman Success
- [x] Navbar dengan cart badge
- [x] Responsive design
- [x] Error handling & fallback
- [x] Format currency Rupiah
- [ ] Toast notifications (optional)
- [ ] Loading skeleton (optional)
- [ ] Unit tests (optional)

---

**Last Updated:** 2024

**Version:** 1.0.0
