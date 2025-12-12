import { ref, computed } from 'vue'

// Cart state (reactive)
const cartItems = ref([])

export function useCart() {
  // Tambah item ke cart
  const addToCart = (menu) => {
    const existingItem = cartItems.value.find(item => item.id === menu.id)
    
    if (existingItem) {
      existingItem.quantity += 1
    } else {
      cartItems.value.push({
        id: menu.id,
        name: menu.name,
        price: menu.price,
        category: menu.category,
        quantity: 1
      })
    }
  }

  // Update quantity
  const updateQuantity = (id, quantity) => {
    const item = cartItems.value.find(item => item.id === id)
    if (item) {
      if (quantity <= 0) {
        removeFromCart(id)
      } else {
        item.quantity = quantity
      }
    }
  }

  // Hapus item dari cart
  const removeFromCart = (id) => {
    const index = cartItems.value.findIndex(item => item.id === id)
    if (index > -1) {
      cartItems.value.splice(index, 1)
    }
  }

  // Hapus semua item (setelah order berhasil)
  const clearCart = () => {
    cartItems.value = []
  }

  // Total harga
  const totalPrice = computed(() => {
    return cartItems.value.reduce((total, item) => {
      return total + (item.price * item.quantity)
    }, 0)
  })

  // Total items
  const totalItems = computed(() => {
    return cartItems.value.reduce((total, item) => {
      return total + item.quantity
    }, 0)
  })

  return {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalPrice,
    totalItems
  }
}
