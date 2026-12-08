const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'
const ROLE_KEY = 'userRole'
const CUSTOMER_KEY = 'auth_customer'

export function getApiBaseUrl() {
  return API_BASE_URL
}

export function normalizeRole(user, responseData = null) {
  const rawRole = user?.role ?? user?.user_role ?? responseData?.role
  const roleValue = typeof rawRole === 'object' && rawRole !== null
    ? (rawRole.name ?? rawRole.slug ?? rawRole.code)
    : rawRole
  const normalized = String(roleValue ?? '').trim().toUpperCase()
  if (normalized === 'CUSTOMER' || normalized === 'PELANGGAN') return 'CUSTOMER'
  if (normalized === 'ADMIN' || normalized === 'ADMINISTRATOR') return 'ADMIN'
  return ''
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function getStoredRole() {
  const role = localStorage.getItem(ROLE_KEY)
  return ['CUSTOMER', 'ADMIN'].includes(role) ? role : ''
}

export function getStoredAuth() {
  const token = getAuthToken()
  const user = getStoredUser()
  const role = getStoredRole() || normalizeRole(user)
  if (!token || !user || !['CUSTOMER', 'ADMIN'].includes(role)) {
    return null
  }
  return { token, user, role }
}

export function setStoredAuth({ token, user, customer = null, role = '' }) {
  const resolvedRole = role || normalizeRole(user)
  if (token) localStorage.setItem(TOKEN_KEY, token)
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
  if (resolvedRole) localStorage.setItem(ROLE_KEY, resolvedRole)
  if (customer) localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer))
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(ROLE_KEY)
  localStorage.removeItem(CUSTOMER_KEY)
  sessionStorage.removeItem('redirectAfterLogin')
}

export function resolvePostLoginRedirect(role, requestedPage) {
  const legacyDestinations = { checkout: '/checkout', cart: '/cart' }
  if (role === 'CUSTOMER') {
    if (Object.hasOwn(legacyDestinations, requestedPage)) {
      return legacyDestinations[requestedPage]
    }
    if (
      typeof requestedPage === 'string' &&
      requestedPage.startsWith('/') &&
      !requestedPage.startsWith('//') &&
      !requestedPage.startsWith('/admin')
    ) {
      return requestedPage
    }
    return '/'
  }

  if (role === 'ADMIN') {
    if (
      typeof requestedPage === 'string' &&
      requestedPage.startsWith('/admin')
    ) {
      return requestedPage
    }
    return '/admin/dashboard'
  }

  return '/'
}

async function parseJsonSafe(response) {
  return response.json().catch(() => ({}))
}

function extractErrorMessage(data, fallback) {
  if (data?.errors && typeof data.errors === 'object') {
    const messages = Object.values(data.errors).flat().filter(Boolean)
    if (messages.length > 0) return messages.join(' ')
  }
  return data?.message || data?.error || fallback
}

export async function loginUser({ email, password, device_name }) {
  const url = import.meta.env.VITE_LOGIN_API_URL || `${API_BASE_URL}/auth/login`
  const payload = { email, password }
  if (device_name) payload.device_name = device_name

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  const data = await parseJsonSafe(response)
  if (!response.ok) {
    const error = new Error(extractErrorMessage(data, 'Email atau kata sandi salah. Silakan coba lagi.'))
    error.status = response.status
    error.data = data
    throw error
  }

  const token = data.token ?? data.access_token ?? data.data?.token
  const user = data.user ?? data.data?.user
  const role = normalizeRole(user, data)
  if (!token || !user) {
    throw new Error('Login berhasil, tetapi data token atau user tidak lengkap dari API.')
  }
  if (!role) {
    throw new Error('Role akun belum dikenali. Periksa respons API Laravel.')
  }

  setStoredAuth({ token, user, role })
  return { token, user, role, data }
}

export async function registerUser(payload) {
  const url = import.meta.env.VITE_REGISTER_API_URL || `${API_BASE_URL}/auth/register`
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  const data = await parseJsonSafe(response)
  if (!response.ok || data?.success === false) {
    const error = new Error(extractErrorMessage(data, 'Pendaftaran gagal. Periksa kembali data Anda.'))
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}

export async function logoutUser() {
  const url = import.meta.env.VITE_LOGOUT_API_URL || `${API_BASE_URL}/auth/logout`
  const token = getAuthToken()
  let serverLogoutFailed = false

  if (token) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        signal: AbortSignal.timeout(5000),
      })
      if (!response.ok && response.status !== 401) {
        serverLogoutFailed = true
      }
    } catch {
      serverLogoutFailed = true
    }
  }

  clearStoredAuth()
  return { serverLogoutFailed }
}

export async function requestPasswordReset(email) {
  const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  })
  const data = await parseJsonSafe(response)
  if (!response.ok) {
    throw new Error(extractErrorMessage(data, 'Gagal mengirim tautan reset kata sandi.'))
  }
  return data
}

export async function resetPassword({ token, email, password, password_confirmation }) {
  const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token, email, password, password_confirmation }),
  })
  const data = await parseJsonSafe(response)
  if (!response.ok) {
    throw new Error(extractErrorMessage(data, 'Gagal mereset kata sandi.'))
  }
  return data
}

export async function fetchCurrentUser() {
  const token = getAuthToken()
  if (!token) return null

  const response = await fetch(`${API_BASE_URL}/user`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (response.status === 401 || response.status === 403) {
    clearStoredAuth()
    return null
  }

  if (!response.ok) {
    throw new Error('Gagal memverifikasi sesi pengguna.')
  }

  const data = await parseJsonSafe(response)
  const user = data?.user ?? data?.data ?? data
  if (user && typeof user === 'object' && user.id) {
    const role = normalizeRole(user, data)
    setStoredAuth({ token, user, role })
    return { token, user, role }
  }

  return getStoredAuth()
}
