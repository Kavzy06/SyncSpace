
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const API_URL = 'http://localhost:8080/api/auth'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem('syncspace-token')
  )

  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem('syncspace-user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  async function authenticate(endpoint, details) {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(details),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Authentication failed')
    }

    sessionStorage.setItem('syncspace-token', data.token)

    const userData = {
      userId: data.userId,
      name: data.name,
      email: data.email,
    }

    sessionStorage.setItem('syncspace-user', JSON.stringify(userData))

    setToken(data.token)
    setUser(userData)

    return data
  }

  async function login(email, password) {
    return authenticate('login', { email, password })
  }

  async function register(name, email, password) {
    return authenticate('register', { name, email, password })
  }

  function logout() {
    sessionStorage.removeItem('syncspace-token')
    sessionStorage.removeItem('syncspace-user')
    setToken(null)
    setUser(null)
  }

  // Keeps the signed-in name in sync after the profile is saved.
  function updateUserName(name) {
    setUser((current) => {
      if (!current) return current
      const updated = { ...current, name }
      sessionStorage.setItem('syncspace-user', JSON.stringify(updated))
      return updated
    })
  }

  function authFetch(url, options = {}) {
    const headers = new Headers(options.headers || {})

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }

    return fetch(url, {
      ...options,
      headers,
    })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        updateUserName,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
