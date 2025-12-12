import api from './api'

export const menuService = {
  // Ambil semua menu dari API
  async getAllMenus() {
    try {
      const response = await api.get('/menus')
      console.log('Raw API response:', response)
      // Return data sesuai format response Laravel
      if (response.data && response.data.data) {
        return response.data // { success: true, data: [...] }
      } else if (response.data) {
        return response.data // { data: [...] } atau [...]
      }
      return response // fallback
    } catch (error) {
      console.error('Error fetching menus:', error)
      throw error
    }
  },

  // Ambil menu berdasarkan kategori
  async getMenusByCategory(category) {
    try {
      const response = await api.get(`/menus?category=${category}`)
      return response.data
    } catch (error) {
      console.error('Error fetching menus by category:', error)
      throw error
    }
  }
}
