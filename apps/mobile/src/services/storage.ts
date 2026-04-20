/**
 * AsyncStorage wrapper for SawaariFy
 * Handles tokens, user data, and language persistence.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'

export interface StoredUser {
  id: string
  name: string
  phone: string
  email?: string
  photo?: string
  role: 'kiraydaar' | 'maalik' | 'both'
  kyc_status: 'pending' | 'verified' | 'rejected'
  trust_score?: number
}

const KEYS = {
  ACCESS_TOKEN:  'sawaarifly_access_token',
  REFRESH_TOKEN: 'sawaarifly_refresh_token',
  USER:          'sawaarifly_user',
  LANGUAGE:      'sawaarifly_language',
} as const

export async function saveTokens(access: string, refresh: string): Promise<void> {
  await AsyncStorage.multiSet([
    [KEYS.ACCESS_TOKEN,  access],
    [KEYS.REFRESH_TOKEN, refresh],
  ])
}

export async function getAccessToken(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.ACCESS_TOKEN)
}

export async function getRefreshToken(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.REFRESH_TOKEN)
}

export async function clearTokens(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.ACCESS_TOKEN, KEYS.REFRESH_TOKEN])
}

export async function saveUser(user: StoredUser): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user))
}

export async function getUser(): Promise<StoredUser | null> {
  const raw = await AsyncStorage.getItem(KEYS.USER)
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredUser
  } catch {
    return null
  }
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER)
}

export async function saveLanguage(lang: 'en' | 'hi' | 'hng'): Promise<void> {
  await AsyncStorage.setItem(KEYS.LANGUAGE, lang)
}

export async function getLanguage(): Promise<'en' | 'hi' | 'hng'> {
  const stored = await AsyncStorage.getItem(KEYS.LANGUAGE)
  if (stored === 'en' || stored === 'hi' || stored === 'hng') return stored
  return 'hng'
}

export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KEYS))
}
