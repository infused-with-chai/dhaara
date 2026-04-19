import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [authed, setAuthed] = useState(() => localStorage.getItem('nritya_authed') === 'true')

  function login() {
    localStorage.setItem('nritya_authed', 'true')
    setAuthed(true)
  }

  function logout() {
    localStorage.removeItem('nritya_authed')
    setAuthed(false)
  }

  return (
    <AuthContext.Provider value={{ authed, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
