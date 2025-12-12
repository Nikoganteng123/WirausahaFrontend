<template>
  <div class="cart-page">
    <div class="container">
      <h1 class="page-title">Keranjang Belanja</h1>

      <!-- Empty Cart -->
      <div v-if="cartItems.length === 0" class="empty-cart">
        <p>Keranjang Anda kosong</p>
        <router-link to="/menu" class="btn-primary">
          Lihat Menu
        </router-link>
      </div>

      <!-- Cart Items -->
      <div v-else>
        <div class="cart-items">
          <div
            v-for="item in cartItems"
            :key="item.id"
            class="cart-item"
          >
            <div class="item-info">
              <h3>{{ item.name }}</h3>
              <p class="item-category">{{ item.category }}</p>
              <p class="item-price">{{ formatCurrency(item.price) }}</p>
            </div>
            
            <div class="item-controls">
              <div class="quantity-control">
                <button
                  @click="updateQuantity(item.id, item.quantity - 1)"
                  class="btn-quantity"
                >
                  -
                </button>
                <span class="quantity">{{ item.quantity }}</span>
                <button
                  @click="updateQuantity(item.id, item.quantity + 1)"
                  class="btn-quantity"
                >
                  +
                </button>
              </div>
              
              <p class="item-total">
                {{ formatCurrency(item.price * item.quantity) }}
              </p>
              
              <button
                @click="removeFromCart(item.id)"
                class="btn-remove"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>

        <!-- Cart Summary -->
        <div class="cart-summary">
          <!-- Input Nama Pemesan -->
          <div class="customer-info">
            <label for="customer-name">Nama Pemesan *</label>
            <input
              id="customer-name"
              v-model="customerName"
              type="text"
              placeholder="Masukkan nama Anda"
              class="customer-input"
              :disabled="processing"
            />
            <span v-if="customerNameError" class="error-message">
              {{ customerNameError }}
            </span>
          </div>

          <div class="summary-row">
            <span>Total Item:</span>
            <span class="total-items">{{ totalItems }} item</span>
          </div>
          <div class="summary-row total">
            <span>Total Harga:</span>
            <span class="total-price">{{ formatCurrency(totalPrice) }}</span>
          </div>
          <button
            @click="handleCheckout"
            :disabled="processing || !customerName.trim()"
            class="btn-checkout"
          >
            {{ processing ? 'Memproses...' : 'Pesan & Bayar' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '../stores/cart'
import { orderService } from '../services/orderService'
import { formatCurrency } from '../utils/formatter'

export default {
  name: 'Cart',
  setup() {
    const router = useRouter()
    const {
      cartItems,
      updateQuantity,
      removeFromCart,
      totalPrice,
      totalItems,
      clearCart
    } = useCart()

    const processing = ref(false)
    const customerName = ref('')
    const customerNameError = ref('')

    // Handle checkout dan pembayaran
    const handleCheckout = async () => {
      if (cartItems.value.length === 0) return
      
      // Validasi nama pemesan
      customerNameError.value = ''
      if (!customerName.value.trim()) {
        customerNameError.value = 'Nama pemesan harus diisi'
        return
      }

      processing.value = true

      try {
        // Format data sesuai dokumentasi API
        const orderData = {
          nama_pemesan: customerName.value.trim(),
          items: cartItems.value.map(item => ({
            menu_id: item.id,
            quantity: item.quantity
            // Harga tidak perlu dikirim, backend akan ambil dari database
          }))
        }

        console.log('Sending order data:', orderData)

        // Kirim ke API untuk membuat order
        const orderResponse = await orderService.createOrder(orderData)
        console.log('Order created:', orderResponse)
        
        // Ekstrak data dari response
        const orderDataResponse = orderResponse.data || orderResponse
        const orderId = orderDataResponse.id
        
        if (!orderId) {
          throw new Error('Order ID tidak ditemukan di response')
        }

        // Clear cart dan redirect ke halaman pembayaran
        clearCart()
        router.push({
          name: 'Payment',
          query: { order_id: orderId }
        })
      } catch (error) {
        console.error('Checkout error:', error)
        
        // Tampilkan error message yang lebih informatif
        let errorMessage = 'Terjadi kesalahan saat memproses pesanan.'
        
        // Network error - backend tidak berjalan
        if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error') || error.message?.includes('CONNECTION_REFUSED')) {
          errorMessage = 'Backend Laravel tidak berjalan!\n\n' +
            'Silakan jalankan backend Laravel dengan perintah:\n' +
            'php artisan serve\n\n' +
            'Pastikan backend berjalan di http://localhost:8000'
        }
        // Validation error dari Laravel
        else if (error.response && error.response.status === 422) {
          const errors = error.response.data?.errors || {}
          const errorMessages = Object.values(errors).flat()
          errorMessage = errorMessages.length > 0 
            ? errorMessages.join(', ')
            : error.response.data?.message || 'Data yang diisi tidak valid.'
          
          // Tampilkan error di field yang sesuai
          if (errors.nama_pemesan) {
            customerNameError.value = errors.nama_pemesan[0]
          }
        } 
        // Other server errors
        else if (error.response) {
          errorMessage = error.response.data?.message || errorMessage
        } 
        // Custom error message
        else if (error.message) {
          errorMessage = error.message
        }
        
        alert(errorMessage)
      } finally {
        processing.value = false
      }
    }

    onMounted(() => {
      // No need to load Midtrans script anymore
    })

    return {
      cartItems,
      updateQuantity,
      removeFromCart,
      totalPrice,
      totalItems,
      processing,
      handleCheckout,
      formatCurrency,
      customerName,
      customerNameError
    }
  }
}
</script>

<style scoped>
.cart-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.container {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  color: white;
  text-align: center;
  margin-bottom: 30px;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
}

.empty-cart {
  background: white;
  border-radius: 15px;
  padding: 60px 20px;
  text-align: center;
}

.empty-cart p {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 20px;
}

.cart-items {
  margin-bottom: 20px;
}

.cart-item {
  background: white;
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.item-info {
  flex: 1;
}

.item-info h3 {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 5px;
}

.item-category {
  color: #999;
  font-size: 0.9rem;
  margin-bottom: 5px;
}

.item-price {
  color: #667eea;
  font-weight: 600;
}

.item-controls {
  display: flex;
  align-items: center;
  gap: 15px;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 2px solid #ddd;
  border-radius: 8px;
  padding: 5px;
}

.btn-quantity {
  width: 30px;
  height: 30px;
  border: none;
  background: #667eea;
  color: white;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: bold;
  transition: all 0.3s;
}

.btn-quantity:hover {
  background: #764ba2;
}

.quantity {
  min-width: 30px;
  text-align: center;
  font-weight: 600;
}

.item-total {
  font-size: 1.2rem;
  font-weight: bold;
  color: #667eea;
  min-width: 120px;
  text-align: right;
}

.btn-remove {
  padding: 8px 16px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.btn-remove:hover {
  background: #dc2626;
}

.cart-summary {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.customer-info {
  margin-bottom: 20px;
}

.customer-info label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #333;
  font-size: 0.95rem;
}

.customer-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.customer-input:focus {
  outline: none;
  border-color: #667eea;
}

.customer-input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.error-message {
  display: block;
  color: #ef4444;
  font-size: 0.85rem;
  margin-top: 5px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 1.1rem;
}

.summary-row.total {
  font-size: 1.5rem;
  font-weight: bold;
  border-top: 2px solid #eee;
  padding-top: 15px;
  margin-top: 15px;
}

.total-price {
  color: #667eea;
}

.btn-checkout {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1.2rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 20px;
  transition: all 0.3s;
}

.btn-checkout:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-checkout:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  display: inline-block;
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

@media (max-width: 768px) {
  .cart-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .item-controls {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
