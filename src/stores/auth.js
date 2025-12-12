import { ref } from 'vue'

const token = ref(localStorage.getItem('admin_token') || null)
const user = ref(JSON.parse(localStorage.getItem('admin_user') || 'null'))

export function useAuth() {
  const setAuth = (authToken, userData) => {
    token.value = authToken
    user.value = userData
    localStorage.setItem('admin_token', authToken)
    localStorage.setItem('admin_user', JSON.stringify(userData))
  }

  const clearAuth = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
  }

  const isAuthenticated = () => {
    return !!token.value
  }

  return {
    token,
    user,
    setAuth,
    clearAuth,
    isAuthenticated
  }
}

