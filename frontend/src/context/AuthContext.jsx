import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context.js'
import api from '../services/api.js'

const TOKEN_KEY = 'vybe.accessToken'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(window.localStorage.getItem(TOKEN_KEY)))

  const acceptSession = useCallback((data) => {
    window.localStorage.setItem(TOKEN_KEY, data.accessToken)
    setUser(data.user)
  }, [])

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY)
    if (!token) return
    api.get('/auth/me')
      .then(({ data }) => setUser(data.data.user))
      .catch(() => {
        window.localStorage.removeItem(TOKEN_KEY)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    acceptSession(data.data)
    return data.data.user
  }, [acceptSession])

  const register = useCallback(async (account) => {
    const { data } = await api.post('/auth/register', account)
    acceptSession(data.data)
    return data.data.user
  }, [acceptSession])

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
