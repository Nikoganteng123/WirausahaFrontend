<template>
  <div class="admin-dashboard">
    <nav class="admin-nav">
      <div class="nav-container">
        <h1 class="nav-title">Admin Dashboard</h1>
        <div class="nav-actions">
          <span class="admin-name">{{ user?.name || 'Admin' }}</span>
          <button @click="handleLogout" class="btn-logout">Logout</button>
        </div>
      </div>
    </nav>

    <div class="dashboard-content">
      <!-- Filter Tabs -->
      <div class="filter-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="selectedTab = tab.key"
          :class="['tab', { active: selectedTab === tab.key }]"
        >
          {{ tab.label }}
          <span v-if="tab.count" class="badge">{{ tab.count }}</span>
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading">
        <p>Memuat data...</p>
      </div>

      <!-- Orders List -->
      <div v-else class="orders-list">
        <div
          v-for="order in filteredOrders"
          :key="order.id"
          class="order-card"
        >
          <div class="order-header">
            <div>
              <h3>Order #{{ order.id }}</h3>
              <p class="order-customer">{{ order.nama_pemesan }}</p>
            </div>
            <span :class="['status-badge', `status-${order.status}`]">
              {{ getStatusLabel(order.status) }}
            </span>
          </div>

          <div class="order-details">
            <div class="detail-row">
              <span>Total:</span>
              <strong>{{ formatCurrency(parseFloat(order.total_amount)) }}</strong>
            </div>
            <div class="detail-row">
              <span>Tanggal:</span>
              <span>{{ formatDate(order.created_at) }}</span>
            </div>
          </div>

          <!-- Order Items -->
          <div class="order-items">
            <h4>Items:</h4>
            <ul>
              <li v-for="item in order.order_items" :key="item.id">
                {{ item.menu?.nama || item.menu?.name }} x{{ item.quantity }}
              </li>
            </ul>
          </div>

          <!-- Payment Proof -->
          <div v-if="order.payment_proof" class="payment-proof">
            <h4>Bukti Pembayaran:</h4>
            <img 
              :src="getPaymentProofUrl(order.payment_proof)" 
              alt="Payment Proof"
              class="proof-image"
              @click="viewImage(getPaymentProofUrl(order.payment_proof))"
            />
          </div>

          <!-- Actions -->
          <div class="order-actions">
            <!-- Status: pending_verification - Sudah ada bukti, bisa approve/tolak -->
            <template v-if="order.status === 'pending_verification'">
              <button @click="approvePayment(order.id)" class="btn-approve">
                ✓ Approve Pembayaran
              </button>
              <button @click="rejectPayment(order.id)" class="btn-reject">
                ✕ Tolak Pembayaran
              </button>
            </template>

            <!-- Status: pending - Belum ada bukti, hanya info -->
            <template v-else-if="order.status === 'pending'">
              <span class="status-info">
                ⏳ Menunggu user upload bukti pembayaran
              </span>
            </template>

            <!-- Status: paid - Tampilkan tombol mulai jastip -->
            <template v-else-if="order.status === 'paid'">
              <button 
                @click="updateJastipStatus(order.id, 'processing')"
                class="btn-jastip"
              >
                🛒 Mulai Jastip
              </button>
            </template>

            <!-- Status: processing - Tampilkan tombol selesai jastip -->
            <template v-else-if="order.status === 'processing'">
              <button 
                @click="updateJastipStatus(order.id, 'completed')"
                class="btn-complete"
              >
                ✓ Selesai Jastip
              </button>
            </template>

            <!-- Status: completed atau rejected - Hanya tampilkan detail -->
            <template v-else>
              <span class="status-info">
                Status: {{ getStatusLabel(order.status) }}
              </span>
            </template>

            <button @click="viewOrderDetail(order.id)" class="btn-detail">
              📋 Detail
            </button>
          </div>
        </div>

        <div v-if="filteredOrders.length === 0" class="empty-state">
          <p>Tidak ada pesanan</p>
        </div>
      </div>
    </div>

    <!-- Image Modal -->
    <div v-if="showImageModal" class="image-modal" @click="showImageModal = false">
      <img :src="modalImageUrl" alt="Preview" class="modal-image" />
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { adminService } from '../../services/adminService'
import { useAuth } from '../../stores/auth'
import { formatCurrency } from '../../utils/formatter'

export default {
  name: 'AdminDashboard',
  setup() {
    const router = useRouter()
    const { user, clearAuth, isAuthenticated } = useAuth()

    // Check authentication
    if (!isAuthenticated()) {
      router.push('/admin')
    }

    const loading = ref(true)
    const orders = ref([])
    const selectedTab = ref('all')
    const showImageModal = ref(false)
    const modalImageUrl = ref('')

    const tabs = [
      { key: 'all', label: 'Semua' },
      { key: 'pending', label: 'Menunggu Approval' },
      { key: 'pending_verification', label: 'Verifikasi Pembayaran' },
      { key: 'paid', label: 'Sudah Dibayar' },
      { key: 'processing', label: 'Sedang Jastip' },
      { key: 'completed', label: 'Selesai' },
      { key: 'rejected', label: 'Ditolak' }
    ]

    // Filter orders
    const filteredOrders = computed(() => {
      if (selectedTab.value === 'all') {
        return orders.value
      }
      // Filter khusus untuk "Menunggu Approval" - include pending dan pending_verification
      if (selectedTab.value === 'pending') {
        return orders.value.filter(order => 
          order.status === 'pending' || order.status === 'pending_verification'
        )
      }
      return orders.value.filter(order => order.status === selectedTab.value)
    })

    // Update tab counts
    const updateTabCounts = () => {
      tabs.forEach(tab => {
        if (tab.key === 'all') {
          tab.count = orders.value.length
        } else {
          tab.count = orders.value.filter(o => o.status === tab.key).length
        }
      })
    }

    // Load orders
    const loadOrders = async () => {
      loading.value = true
      try {
        const response = await adminService.getAllOrders()
        orders.value = response.data || response
        updateTabCounts()
      } catch (error) {
        console.error('Error loading orders:', error)
        alert('Gagal memuat data pesanan')
      } finally {
        loading.value = false
      }
    }

    // Approve payment
    const approvePayment = async (orderId) => {
      if (!confirm('Yakin ingin approve pembayaran ini?\n\nSetelah di-approve, status akan berubah menjadi "Sudah Dibayar" dan Anda bisa mulai melakukan jastip.')) return

      try {
        await adminService.approvePayment(orderId)
        alert('✅ Pembayaran berhasil di-approve!\n\nStatus order sekarang: Sudah Dibayar')
        loadOrders()
      } catch (error) {
        console.error('Error approving payment:', error)
        const errorMsg = error.response?.data?.message || error.message || 'Gagal approve pembayaran'
        alert('❌ ' + errorMsg)
      }
    }

    // Reject payment
    const rejectPayment = async (orderId) => {
      const reason = prompt('Alasan penolakan:')
      if (!reason) return

      try {
        await adminService.rejectPayment(orderId, reason)
        alert('Pembayaran ditolak')
        loadOrders()
      } catch (error) {
        console.error('Error rejecting payment:', error)
        alert('Gagal menolak pembayaran')
      }
    }

    // Update jastip status
    const updateJastipStatus = async (orderId, status) => {
      const statusLabel = status === 'processing' ? 'mulai jastip' : 'selesai jastip'
      if (!confirm(`Yakin ingin ${statusLabel}?`)) return

      try {
        await adminService.updateJastipStatus(orderId, status)
        alert(`Status berhasil diupdate`)
        loadOrders()
      } catch (error) {
        console.error('Error updating jastip status:', error)
        alert('Gagal update status')
      }
    }

    // View order detail
    const viewOrderDetail = (orderId) => {
      // Bisa buat modal atau halaman detail
      alert(`Order ID: ${orderId}\nFitur detail akan dikembangkan`)
    }

    // View image
    const viewImage = (url) => {
      modalImageUrl.value = url
      showImageModal.value = true
    }

    // Get payment proof URL
    const getPaymentProofUrl = (proofPath) => {
      if (!proofPath) return ''
      // Jika path sudah full URL
      if (proofPath.startsWith('http')) return proofPath
      // Jika relative path, tambahkan base URL
      return `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${proofPath}`
    }

    // Format date
    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    // Get status label
    const getStatusLabel = (status) => {
      const labels = {
        'pending': 'Menunggu Pembayaran',
        'pending_verification': 'Menunggu Verifikasi',
        'paid': 'Sudah Dibayar',
        'processing': 'Sedang Jastip',
        'completed': 'Selesai',
        'rejected': 'Ditolak'
      }
      return labels[status] || status
    }

    // Logout
    const handleLogout = () => {
      if (confirm('Yakin ingin logout?')) {
        clearAuth()
        router.push('/admin')
      }
    }

    onMounted(() => {
      loadOrders()
    })

    return {
      user,
      loading,
      orders,
      selectedTab,
      tabs,
      filteredOrders,
      showImageModal,
      modalImageUrl,
      approvePayment,
      rejectPayment,
      updateJastipStatus,
      viewOrderDetail,
      viewImage,
      getPaymentProofUrl,
      formatDate,
      formatCurrency,
      getStatusLabel,
      handleLogout
    }
  }
}
</script>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  background: #f5f5f5;
}

.admin-nav {
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-title {
  color: #667eea;
  font-size: 1.5rem;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.admin-name {
  color: #666;
  font-weight: 600;
}

.btn-logout {
  padding: 8px 16px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.dashboard-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.filter-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tab {
  padding: 10px 20px;
  background: white;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab:hover {
  border-color: #667eea;
}

.tab.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.badge {
  background: rgba(255,255,255,0.3);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.order-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.order-header h3 {
  margin: 0;
  color: #333;
}

.order-customer {
  color: #666;
  margin: 5px 0 0 0;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.status-pending {
  background: #fef3c7;
  color: #d97706;
}

.status-paid {
  background: #dbeafe;
  color: #2563eb;
}

.status-processing {
  background: #e0e7ff;
  color: #6366f1;
}

.status-completed {
  background: #d1fae5;
  color: #059669;
}

.status-rejected {
  background: #fee2e2;
  color: #dc2626;
}

.order-details {
  margin-bottom: 15px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  color: #666;
}

.order-items {
  margin-bottom: 15px;
  padding: 15px;
  background: #f9fafb;
  border-radius: 8px;
}

.order-items h4 {
  margin: 0 0 10px 0;
  font-size: 0.9rem;
  color: #666;
}

.order-items ul {
  margin: 0;
  padding-left: 20px;
}

.payment-proof {
  margin-bottom: 15px;
}

.payment-proof h4 {
  margin: 0 0 10px 0;
  font-size: 0.9rem;
}

.proof-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid #ddd;
}

.order-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.order-actions button {
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.3s;
}

.order-actions button:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.status-info {
  color: #666;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 8px 12px;
  background: #f3f4f6;
  border-radius: 6px;
}

.btn-approve {
  background: #10b981;
  color: white;
}

.btn-reject {
  background: #ef4444;
  color: white;
}

.btn-jastip {
  background: #6366f1;
  color: white;
}

.btn-complete {
  background: #059669;
  color: white;
}

.btn-detail {
  background: #6b7280;
  color: white;
}

.loading, .empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.image-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  cursor: pointer;
}

.modal-image {
  max-width: 90%;
  max-height: 90%;
  border-radius: 10px;
}
</style>
