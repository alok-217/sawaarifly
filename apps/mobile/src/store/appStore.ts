/**
 * Zustand app-level store for SawaariFy.
 * Holds language, city, and permission state.
 */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'

interface AppState {
  language: 'en' | 'hi' | 'hng'
  city: string | null
  cityId: string | null
  locationPermissionGranted: boolean
}

interface AppActions {
  setLanguage: (lang: 'en' | 'hi' | 'hng') => void
  setCity: (name: string, id: string) => void
  setLocationGranted: (granted: boolean) => void
}

export type AppStore = AppState & AppActions

const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // State
      language: 'hng',
      city: null,
      cityId: null,
      locationPermissionGranted: false,

      // Actions
      setLanguage: (lang) => set({ language: lang }),
      setCity: (name, id) => set({ city: name, cityId: id }),
      setLocationGranted: (granted) => set({ locationPermissionGranted: granted }),
    }),
    {
      name: 'sawaarifly_app',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

export default useAppStore
