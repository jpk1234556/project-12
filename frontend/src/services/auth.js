const KEY = 'sms_auth'

export function saveAuth(auth, user) {
  localStorage.setItem(KEY, JSON.stringify({ auth, user }))
}

export function getToken() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    return s?.auth?.access || null
  } catch {
    return null
  }
}

export function getUser() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    return s?.user || null
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem(KEY)
}
