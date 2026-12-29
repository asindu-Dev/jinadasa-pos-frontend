import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '@/api/authApi'
import { clearToken, getToken, saveToken, setSignedOutHandler } from '@/api/axiosClient'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => ({ user: null, checking: Boolean(getToken()), error: null }))

  const restore = useCallback(
    () =>
      authApi.getCurrentUser().then(
        (user) => setState({ user, checking: false, error: null }),
        (error) => setState({ user: null, checking: false, error: error.status === 401 ? null : error }),
      ),
    [],
  )

  useEffect(() => {
    setSignedOutHandler(() => setState({ user: null, checking: false, error: null }))
    if (getToken()) restore()
  }, [restore])

  const value = useMemo(
    () => ({
      ...state,
      isOwner: state.user?.role === 'OWNER',
      retry: restore,
      async signIn(credentials) {
        const { token, user } = await authApi.login(credentials)
        saveToken(token)
        setState({ user, checking: false, error: null })
        return user
      },
      async signOut() {
        try {
          await authApi.logout()
        } catch {
          // The browser forgets the token even if the server cannot be reached.
        }
        clearToken()
        setState({ user: null, checking: false, error: null })
      },
    }),
    [state, restore],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
