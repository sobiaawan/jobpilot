import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// Use this in any component that needs the user, login, register, startDemo or logout.
// A visitor in the demo is also a user, with "isDemo".
export function useAuth() {
  return useContext(AuthContext)
}
