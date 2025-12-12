import api from './api'

export const orderService = {
  // Buat order baru
  async createOrder(orderData) {
    try {
      const response = await api.post('/orders', orderData)
      return response.data
    } catch (error) {
      console.error('Error creating order:', error)
      
      // Handle network error
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        throw new Error('Tidak bisa terhubung ke server. Pastikan backend Laravel sudah berjalan di http://localhost:8000')
      }
      
      // Handle other errors
      if (error.response) {
        throw new Error(error.response.data?.message || 'Gagal membuat pesanan')
      }
      
      throw error
    }
  },

  // Get order by ID
  async getOrder(orderId) {
    try {
      const response = await api.get(`/orders/${orderId}`)
      return response.data
    } catch (error) {
      console.error('Error getting order:', error)
      throw error
    }
  },

  // Upload payment proof
  async uploadPaymentProof(orderId, formData) {
    try {
      const response = await api.post(`/orders/${orderId}/payment-proof`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data
    } catch (error) {
      console.error('Error uploading payment proof:', error)
      throw error
    }
  }
}
