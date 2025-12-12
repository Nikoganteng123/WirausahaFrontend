<template>
  <div class="payment-page">
    <div class="container">
      <h1 class="page-title">Pembayaran</h1>

      <div v-if="loading" class="loading">
        <p>Memuat data pembayaran...</p>
      </div>

      <div v-else-if="error" class="error-box">
        <p>{{ error }}</p>
        <router-link to="/cart" class="btn-back">Kembali ke Keranjang</router-link>
      </div>

      <div v-else class="payment-content">
        <!-- Order Info -->
        <div class="order-info-card">
          <h2>Detail Pesanan</h2>
          <div class="info-row">
            <span>Nomor Order:</span>
            <strong>{{ orderData.id }}</strong>
          </div>
          <div class="info-row">
            <span>Nama Pemesan:</span>
            <strong>{{ orderData.nama_pemesan }}</strong>
          </div>
          <div class="info-row">
            <span>Total Pembayaran:</span>
            <strong class="total-amount">{{ formatCurrency(orderData.total_amount) }}</strong>
          </div>
        </div>

        <!-- QRIS Section -->
        <div class="qris-section">
          <h2>Scan QRIS untuk Pembayaran</h2>
          <div class="qris-container">
            <img 
              :src="qrisImageUrl" 
              alt="QRIS Code" 
              class="qris-image"
              @error="handleImageError"
            />
            <p class="qris-note">
              Scan QR code di atas menggunakan aplikasi e-wallet atau mobile banking Anda
            </p>
          </div>
        </div>

        <!-- Upload Bukti Pembayaran -->
        <div class="upload-section">
          <h2>Upload Bukti Pembayaran</h2>
          <form @submit.prevent="handleUploadPayment">
            <!-- File Input Button -->
            <div class="file-input-wrapper">
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                @change="handleFileSelect"
                class="file-input"
                :disabled="uploading"
                id="payment-proof-input"
              />
              <label for="payment-proof-input" class="btn-attach" :class="{ 'disabled': uploading }">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                </svg>
                {{ paymentProof ? 'Ganti File' : 'Pilih File Bukti Pembayaran' }}
              </label>
              <span v-if="paymentProof" class="file-name">{{ paymentProof.name }}</span>
            </div>

            <!-- Drag and Drop Area (Optional) -->
            <div 
              class="upload-area" 
              :class="{ 'dragover': isDragging, 'has-file': paymentProof }"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleDrop"
              @click="!paymentProof && fileInput?.click()"
            >
              <div v-if="!paymentProof" class="upload-placeholder">
                <p>Atau drag & drop file di sini</p>
                <small>Format: JPG, PNG, maksimal 5MB</small>
              </div>
              <div v-else class="preview-container">
                <img :src="paymentProofPreview" alt="Preview" class="preview-image" />
                <button type="button" @click.stop="removeFile" class="btn-remove-file">
                  ✕ Hapus
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              :disabled="!paymentProof || uploading"
              class="btn-submit"
            >
              {{ uploading ? 'Mengupload...' : 'Kirim Bukti Pembayaran' }}
            </button>
          </form>
        </div>

        <div class="back-link">
          <router-link to="/menu">Kembali ke Menu</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { orderService } from '../services/orderService'
import { formatCurrency } from '../utils/formatter'

export default {
  name: 'Payment',
  setup() {
    const route = useRoute()
    const router = useRouter()
    
    const loading = ref(true)
    const error = ref(null)
    const orderData = ref({})
    // QRIS image dari folder lokal
    const qrisImageUrl = ref(new URL('../img/qrisstenly.jpg', import.meta.url).href)
    const paymentProof = ref(null)
    const paymentProofPreview = ref(null)
    const isDragging = ref(false)
    const uploading = ref(false)
    const fileInput = ref(null)

    // Load order data
    const loadOrder = async () => {
      const orderId = route.query.order_id
      if (!orderId) {
        error.value = 'Order ID tidak ditemukan'
        loading.value = false
        return
      }

      try {
        const response = await orderService.getOrder(orderId)
        orderData.value = response.data || response
        
        // Load QRIS image (bisa dari API atau static)
        // qrisImageUrl.value = response.qris_url || '/qris.png'
      } catch (err) {
        console.error('Error loading order:', err)
        error.value = 'Gagal memuat data pesanan'
      } finally {
        loading.value = false
      }
    }

    // Handle file select
    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      if (file) {
        validateAndSetFile(file)
      }
    }

    // Handle drag and drop
    const handleDrop = (event) => {
      isDragging.value = false
      const file = event.dataTransfer.files[0]
      if (file) {
        validateAndSetFile(file)
      }
    }

    // Validate and set file
    const validateAndSetFile = (file) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('File harus berupa gambar')
        return
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran file maksimal 5MB')
        return
      }

      paymentProof.value = file
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        paymentProofPreview.value = e.target.result
      }
      reader.readAsDataURL(file)
    }

    // Remove file
    const removeFile = () => {
      paymentProof.value = null
      paymentProofPreview.value = null
      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }

    // Handle image error
    const handleImageError = () => {
      console.warn('QRIS image not found')
      // Fallback ke placeholder
      qrisImageUrl.value = 'https://via.placeholder.com/300x300?text=QRIS+Code'
    }

    // Upload payment proof
    const handleUploadPayment = async () => {
      if (!paymentProof.value) return

      uploading.value = true

      try {
        const formData = new FormData()
        formData.append('payment_proof', paymentProof.value)
        formData.append('order_id', orderData.value.id)

        await orderService.uploadPaymentProof(orderData.value.id, formData)
        
        // Redirect ke success page
        router.push({
          name: 'Success',
          query: { 
            order_id: orderData.value.id,
            status: 'pending_verification'
          }
        })
      } catch (err) {
        console.error('Error uploading payment proof:', err)
        alert('Gagal mengupload bukti pembayaran. Silakan coba lagi.')
      } finally {
        uploading.value = false
      }
    }

    onMounted(() => {
      loadOrder()
    })

    return {
      loading,
      error,
      orderData,
      qrisImageUrl,
      paymentProof,
      paymentProofPreview,
      isDragging,
      uploading,
      fileInput,
      handleFileSelect,
      handleDrop,
      removeFile,
      handleImageError,
      handleUploadPayment,
      formatCurrency
    }
  }
}
</script>

<style scoped>
.payment-page {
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

.loading, .error-box {
  background: white;
  border-radius: 15px;
  padding: 40px;
  text-align: center;
}

.error-box {
  color: #ef4444;
}

.payment-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-info-card,
.qris-section,
.upload-section {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.order-info-card h2,
.qris-section h2,
.upload-section h2 {
  margin-bottom: 20px;
  color: #333;
  font-size: 1.5rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.info-row:last-child {
  border-bottom: none;
}

.total-amount {
  color: #667eea;
  font-size: 1.3rem;
}

.qris-container {
  text-align: center;
}

.qris-image {
  max-width: 300px;
  width: 100%;
  height: auto;
  border: 2px solid #ddd;
  border-radius: 10px;
  margin-bottom: 15px;
}

.qris-note {
  color: #666;
  font-size: 0.9rem;
}

.file-input-wrapper {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.file-input {
  display: none;
}

.btn-attach {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
  font-size: 0.95rem;
}

.btn-attach:hover:not(.disabled) {
  background: #5568d3;
  transform: translateY(-1px);
}

.btn-attach.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-attach svg {
  width: 20px;
  height: 20px;
}

.file-name {
  color: #666;
  font-size: 0.9rem;
  font-weight: 500;
}

.upload-area {
  border: 2px dashed #ddd;
  border-radius: 10px;
  padding: 30px;
  text-align: center;
  transition: all 0.3s;
  cursor: pointer;
  min-height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
}

.upload-area:not(.has-file):hover {
  border-color: #667eea;
  background: #f9fafb;
}

.upload-area.dragover {
  border-color: #667eea;
  background: #f0f4ff;
}

.upload-area.has-file {
  border-color: #10b981;
  background: #f0fdf4;
  cursor: default;
}

.upload-placeholder {
  width: 100%;
}

.upload-placeholder p {
  color: #666;
  margin-bottom: 5px;
  font-size: 0.9rem;
}

.upload-placeholder small {
  color: #999;
  font-size: 0.85rem;
}

.preview-container {
  position: relative;
  width: 100%;
}

.preview-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 10px;
  margin-bottom: 10px;
}

.btn-remove-file {
  padding: 8px 16px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.btn-submit {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 15px;
  transition: all 0.3s;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-back {
  display: inline-block;
  margin-top: 15px;
  padding: 10px 20px;
  background: #667eea;
  color: white;
  text-decoration: none;
  border-radius: 8px;
}

.back-link {
  text-align: center;
  margin-top: 20px;
}

.back-link a {
  color: white;
  text-decoration: none;
  font-weight: 600;
}

.back-link a:hover {
  text-decoration: underline;
}
</style>
