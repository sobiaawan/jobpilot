import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// Use this in any component that needs the user, login, register or logout
export function useAuth() {
  return useContext(AuthContext)
}
