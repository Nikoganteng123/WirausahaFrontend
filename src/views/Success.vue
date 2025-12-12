<template>
  <div class="success-page">
    <div class="container">
      <div class="success-card">
        <div class="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>
        
        <h1 class="success-title">Pesanan Anda Berhasil Diterima!</h1>
        
        <div v-if="orderId" class="order-info">
          <p class="order-label">Nomor Order:</p>
          <p class="order-number">{{ orderId }}</p>
        </div>

        <div class="message-box">
          <p class="message">
            Terima kasih atas pesanan Anda! 
          </p>
          <p v-if="status === 'pending_verification'" class="pending-message">
            Bukti pembayaran Anda sedang diverifikasi oleh admin. Kami akan segera memproses pesanan Anda.
          </p>
          <p v-else-if="status === 'pending'" class="pending-message">
            Silakan lakukan pembayaran dan upload bukti pembayaran.
          </p>
          <p v-else class="message">
            Admin akan segera membeli pesanan Anda setelah pembayaran terverifikasi.
          </p>
        </div>

        <div class="actions">
          <router-link to="/menu" class="btn-primary">
            Kembali ke Menu
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

export default {
  name: 'Success',
  setup() {
    const route = useRoute()
    
    const orderId = computed(() => route.query.order_id || null)
    const status = computed(() => route.query.status || 'success')

    return {
      orderId,
      status
    }
  }
}
</script>

<style scoped>
.success-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.container {
  max-width: 600px;
  width: 100%;
}

.success-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.success-icon {
  color: #10b981;
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
}

.success-title {
  color: #333;
  font-size: 2rem;
  margin-bottom: 30px;
  font-weight: 700;
}

.order-info {
  background: #f3f4f6;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 30px;
}

.order-label {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 5px;
}

.order-number {
  color: #667eea;
  font-size: 1.5rem;
  font-weight: bold;
}

.message-box {
  margin-bottom: 30px;
}

.message {
  color: #555;
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 10px;
}

.pending-message {
  color: #f59e0b;
  font-size: 1rem;
  margin-top: 10px;
}

.actions {
  margin-top: 30px;
}

.btn-primary {
  display: inline-block;
  padding: 14px 28px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-decoration: none;
  border-radius: 10px;
  font-weight: 600;
  font-size: 1.1rem;
  transition: all 0.3s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

@media (max-width: 768px) {
  .success-card {
    padding: 30px 20px;
  }

  .success-title {
    font-size: 1.5rem;
  }
}
</style>
