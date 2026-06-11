import { computed, ref } from 'vue'

export interface AdminSessionData {
  admin_id?: number
  username?: string
  displayName?: string
  fullName?: string
  first_name?: string
  last_name?: string
  email?: string
  [key: string]: unknown
}

const STORAGE_KEY = 'admin_session'

const readSession = (): AdminSessionData => {
  if (typeof window === 'undefined') return {}
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return {}
  try {
    return JSON.parse(raw)
  } catch (error) {
    console.warn('Failed to parse admin session data from storage', error)
    return {}
  }
}

const writeSession = (data: AdminSessionData) => {
  if (typeof window === 'undefined') return
  if (Object.keys(data).length === 0) {
    localStorage.removeItem(STORAGE_KEY)
    return
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.warn('Failed to persist admin session data', error)
  }
}

const sessionState = ref<AdminSessionData>(readSession())

export const setAdminSession = (payload: AdminSessionData) => {
  const nextState = {
    ...sessionState.value,
    ...payload,
  }
  sessionState.value = nextState
  writeSession(nextState)
}

export const clearAdminSession = () => {
  sessionState.value = {}
  writeSession({})
}

export const useAdminSession = () => {
  const adminSession = computed(() => sessionState.value)
  const fullName = computed(() => {
    const first = sessionState.value.first_name?.toString().trim()
    const last = sessionState.value.last_name?.toString().trim()
    return [first, last].filter(Boolean).join(' ').trim()
  })
  const displayName = computed(() => {
    return (
      fullName.value ||
      sessionState.value.displayName ||
      sessionState.value.username ||
      'Admin'
    )
  })
  const email = computed(() => sessionState.value.email || '')

  return {
    fullName,
    adminSession,
    displayName,
    email,
  }
}
