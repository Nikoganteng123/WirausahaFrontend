<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-container">
        <router-link to="/menu" class="nav-logo">
          🍜 Mie Gacoan Titip
        </router-link>
        <div class="nav-links">
          <router-link to="/menu" class="nav-link">Menu</router-link>
          <router-link to="/cart" class="nav-link cart-link">
            Keranjang
            <span v-if="totalItems > 0" class="cart-badge">{{ totalItems }}</span>
          </router-link>
        </div>
      </div>
    </nav>
    <main>
      <router-view />
    </main>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useCart } from './stores/cart'

export default {
  name: 'App',
  setup() {
    const { totalItems } = useCart()

    return {
      totalItems: computed(() => totalItems.value)
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: 100vh;
}

.navbar {
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: #667eea;
  text-decoration: none;
}

.nav-links {
  display: flex;
  gap: 20px;
  align-items: center;
}

.nav-link {
  font-weight: 600;
  color: #333;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s;
  position: relative;
}

.nav-link:hover {
  background: #f3f4f6;
  color: #667eea;
}

.nav-link.router-link-active {
  color: #667eea;
  background: #f3f4f6;
}

.cart-link {
  position: relative;
}

.cart-badge {
  position: absolute;
  top: -5px;
  right: 5px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: bold;
}

main {
  min-height: calc(100vh - 70px);
}
</style>
