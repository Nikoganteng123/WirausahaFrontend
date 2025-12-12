import api from './api'

export const adminService = {
  // Login admin
  async login(credentials) {
    try {
      const response = await api.post('/admin/login', credentials)
      return response.data
    } catch (error) {
      console.error('Error logging in:', error)
      throw error
    }
  },

  // Get all orders
  async getAllOrders(filters = {}) {
    try {
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.paid_only) params.append('paid_only', filters.paid_only)
      
      const response = await api.get(`/admin/orders?${params.toString()}`)
      return response.data
    } catch (error) {
      console.error('Error fetching orders:', error)
      throw error
    }
  },

  // Get order detail
  async getOrderDetail(orderId) {
    try {
      const response = await api.get(`/admin/orders/${orderId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching order detail:', error)
      throw error
    }
  },

  // Approve payment
  async approvePayment(orderId) {
    try {
      const response = await api.post(`/admin/orders/${orderId}/approve`)
      return response.data
    } catch (error) {
      console.error('Error approving payment:', error)
      throw error
    }
  },

  // Reject payment
  async rejectPayment(orderId, reason) {
    try {
      const response = await api.post(`/admin/orders/${orderId}/reject`, { reason })
      return response.data
    } catch (error) {
      console.error('Error rejecting payment:', error)
      throw error
    }
  },

  // Update jastip status
  async updateJastipStatus(orderId, status) {
    try {
      const response = await api.post(`/admin/orders/${orderId}/jastip`, { status })
      return response.data
    } catch (error) {
      console.error('Error updating jastip status:', error)
      throw error
    }
  }
}

