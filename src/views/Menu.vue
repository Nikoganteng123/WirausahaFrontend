<template>
  <div class="menu-page">
    <div class="container">
      <h1 class="page-title">Menu Mie Gacoan</h1>
      
      <!-- Loading State -->
      <div v-if="loading" class="loading">
        <p>Memuat menu...</p>
      </div>

      <!-- Error State -->
      <div v-if="error" class="error">
        <p>{{ error }}</p>
      </div>

      <!-- Menu Categories -->
      <div v-if="!loading && !error">
        <!-- Category Filter Tabs -->
        <div class="category-tabs">
          <button
            v-for="category in categories"
            :key="category"
            @click="selectedCategory = category"
            :class="['tab', { active: selectedCategory === category }]"
          >
            {{ category }}
          </button>
        </div>

        <!-- Menu Items by Category -->
        <div class="menu-grid">
          <div
            v-for="menu in filteredMenus"
            :key="menu.id"
            class="menu-card"
          >
            <div class="menu-info">
              <h3 class="menu-name">{{ menu.nama || menu.name }}</h3>
              <p class="menu-price">{{ formatCurrency(parseFloat(menu.harga || menu.price)) }}</p>
            </div>
            <button
              @click="handleAddToCart(menu)"
              class="btn-add-cart"
            >
              Tambah ke Keranjang
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="filteredMenus.length === 0" class="empty-state">
          <p>Tidak ada menu untuk kategori ini.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useCart } from '../stores/cart'
import { menuService } from '../services/menuService'
import { menuData } from '../data/menuData'
import { formatCurrency } from '../utils/formatter'

export default {
  name: 'Menu',
  setup() {
    const menus = ref([])
    const loading = ref(true)
    const error = ref(null)
    const selectedCategory = ref('Mie')
    const { addToCart } = useCart()

    const categories = ['Mie', 'Dimsum', 'Minuman']
    
    // Normalize kategori dari API jika berbeda
    const normalizeCategory = (category) => {
      const categoryMap = {
        'Mie Gacoan': 'Mie',
        'Nasi Gacoan': 'Mie',
        'Mie': 'Mie',
        'Dimsum': 'Dimsum',
        'Minuman': 'Minuman'
      }
      return categoryMap[category] || category
    }

    // Filter menu berdasarkan kategori yang dipilih
    const filteredMenus = computed(() => {
      const filtered = menus.value.filter(menu => {
        const category = normalizeCategory(menu.kategori || menu.category)
        const match = category === selectedCategory.value
        return match
      })
      console.log('Filtered menus for', selectedCategory.value, ':', filtered)
      return filtered
    })

    // Load menu dari API atau fallback data
    const loadMenus = async () => {
      loading.value = true
      error.value = null
      
      try {
        // Coba ambil dari API
        const response = await menuService.getAllMenus()
        console.log('API Response:', response)
        
        // Handle berbagai format response
        let apiData = []
        if (Array.isArray(response)) {
          apiData = response
        } else if (response && response.data && Array.isArray(response.data)) {
          apiData = response.data
        } else if (response && Array.isArray(response.success)) {
          apiData = response.success
        }
        
        console.log('Extracted API Data:', apiData, 'Length:', apiData?.length)
        
        if (apiData && apiData.length > 0) {
          // Map data dari API ke format yang konsisten
          // Hapus duplikasi berdasarkan ID
          const uniqueMenus = new Map()
          apiData.forEach(menu => {
            const originalCategory = menu.kategori || menu.category
            const normalizedCat = normalizeCategory(originalCategory)
            const mappedMenu = {
              id: menu.id,
              name: menu.nama || menu.name,
              nama: menu.nama || menu.name,
              price: parseFloat(menu.harga || menu.price || 0),
              harga: parseFloat(menu.harga || menu.price || 0),
              category: normalizedCat,
              kategori: normalizedCat
            }
            // Gunakan ID sebagai key untuk prevent duplikasi
            if (!uniqueMenus.has(mappedMenu.id)) {
              uniqueMenus.set(mappedMenu.id, mappedMenu)
            }
          })
          menus.value = Array.from(uniqueMenus.values())
          console.log('Total mapped menus (unique):', menus.value.length)
        } else {
          // Jika data kosong atau tidak valid, gunakan fallback
          console.warn('API data kosong atau tidak valid, menggunakan data fallback')
          // Pastikan tidak ada duplikasi
          const uniqueMenus = new Map()
          menuData.forEach(menu => {
            const mappedMenu = {
              ...menu,
              name: menu.name,
              nama: menu.name,
              price: menu.price,
              harga: menu.price,
              category: menu.category,
              kategori: menu.category
            }
            if (!uniqueMenus.has(mappedMenu.id)) {
              uniqueMenus.set(mappedMenu.id, mappedMenu)
            }
          })
          menus.value = Array.from(uniqueMenus.values())
          console.log('Mapped fallback menus (unique):', menus.value.length, 'items')
        }
      } catch (err) {
        // Jika API error, gunakan fallback data
        console.warn('API tidak tersedia, menggunakan data fallback:', err)
        // Pastikan tidak ada duplikasi
        const uniqueMenus = new Map()
        menuData.forEach(menu => {
          const mappedMenu = {
            ...menu,
            name: menu.name,
            nama: menu.name,
            price: menu.price,
            harga: menu.price,
            category: menu.category,
            kategori: menu.category
          }
          if (!uniqueMenus.has(mappedMenu.id)) {
            uniqueMenus.set(mappedMenu.id, mappedMenu)
          }
        })
        menus.value = Array.from(uniqueMenus.values())
        console.log('Using fallback menuData (unique), total:', menus.value.length)
      } finally {
        loading.value = false
        console.log('Final menus count:', menus.value.length)
        console.log('Menu categories:', [...new Set(menus.value.map(m => m.category || m.kategori))])
      }
    }

    // Tambah ke cart dengan notification
    const handleAddToCart = (menu) => {
      // Normalize menu data untuk cart
      const cartMenu = {
        id: menu.id,
        name: menu.nama || menu.name,
        price: parseFloat(menu.harga || menu.price),
        category: menu.kategori || menu.category
      }
      addToCart(cartMenu)
      // Bisa tambahkan toast notification di sini
      alert(`${cartMenu.name} ditambahkan ke keranjang!`)
    }

    onMounted(() => {
      loadMenus()
    })

    return {
      menus,
      loading,
      error,
      selectedCategory,
      categories,
      filteredMenus,
      handleAddToCart,
      formatCurrency
    }
  }
}
</script>

<style scoped>
.menu-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  color: white;
  text-align: center;
  margin-bottom: 30px;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
}

.category-tabs {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.tab {
  padding: 12px 24px;
  border: none;
  background: white;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s;
  color: #667eea;
}

.tab:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.tab.active {
  background: #fbbf24;
  color: white;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.menu-card {
  background: white;
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.3s;
}

.menu-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0,0,0,0.2);
}

.menu-info {
  margin-bottom: 15px;
}

.menu-name {
  font-size: 1.2rem;
  color: #333;
  margin-bottom: 10px;
  font-weight: 600;
}

.menu-price {
  font-size: 1.4rem;
  color: #667eea;
  font-weight: bold;
}

.btn-add-cart {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-add-cart:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.loading, .error, .empty-state {
  text-align: center;
  padding: 40px;
  color: white;
  font-size: 1.2rem;
}

@media (max-width: 768px) {
  .menu-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
  
  .page-title {
    font-size: 2rem;
  }
}
</style>
