import axios from 'axios'

const TOKEN_KEY = 'pos.token'
const LOGIN_PATH = '/auth/login'

export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
export const saveToken = (token) => sessionStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY)

let onSignedOut = () => {}
/** AuthContext uses this to return to the login page after a 401. */
export const setSignedOutHandler = (handler) => {
  onSignedOut = handler
}

/** Every failed request becomes one of these. */
export class ApiError extends Error {
  constructor({ status = 0, code = 'NETWORK', message, fieldErrors = {} }) {
    super(message)
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

const client = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL, timeout: 20000 })

client.interceptors.request.use((config) => {
  const token = getToken()
  if (token && config.url !== LOGIN_PATH) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const { response, config } = error
    if (!response) {
      throw new ApiError({ message: 'Cannot reach the system. Check that it is running and try again.' })
    }
    // An old request may fail after a new login, so only the current token is ended.
    const sentCurrentToken = config.headers.Authorization === `Bearer ${getToken()}`
    if (response.status === 401 && config.url !== LOGIN_PATH && sentCurrentToken) {
      clearToken()
      onSignedOut()
    }
    throw new ApiError({
      status: response.status,
      code: response.data?.code ?? 'UNKNOWN',
      message: response.data?.message ?? 'Something went wrong. Please try again.',
      fieldErrors: response.data?.fieldErrors,
    })
  },
)

export default client
