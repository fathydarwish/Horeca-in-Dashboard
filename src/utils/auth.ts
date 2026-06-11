// Auth utilities for API requests

export function getAuthToken(): string | null {
  return localStorage.getItem('admin_token') || sessionStorage.getItem('admin_token')
}

export function setAuthToken(token: string, remember: boolean = false): void {
  if (remember) {
    localStorage.setItem('admin_token', token)
  } else {
    sessionStorage.setItem('admin_token', token)
  }
}

export function clearAuthToken(): void {
  localStorage.removeItem('admin_token')
  sessionStorage.removeItem('admin_token')
}

export function getAuthHeaders(): HeadersInit {
  const token = getAuthToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  } else {
    // تحذير: لا يوجد token - قد تفشل الطلبات
    console.warn('⚠️ No auth token found. API requests may fail.')
    console.log('💡 To set a token, run in console: localStorage.setItem("admin_token", "YOUR_TOKEN")')
  }
  
  return headers
}

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = getAuthHeaders()
  
  return fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  })
}
