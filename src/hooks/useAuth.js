import { useEffect, useState } from 'react'
import {
  login as apiLogin,
  getCurrentUser,
  logout as apiLogout
} from '../services/api'

export function useAuth () {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(null)

  useEffect(() => {
    getCurrentUser()
      .then(u => setUser(u))
      .finally(() => setChecking(false))
  }, [])

  async function login (email, password) {
    const u = await apiLogin(email, password)
    setUser(u)
    return u
  }

  function logout () {
    apiLogout()
    setUser(null)
  }

  return { user, checking, login, logout }
}
