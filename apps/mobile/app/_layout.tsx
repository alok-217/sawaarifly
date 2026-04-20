import { Stack, router } from 'expo-router'
import { useEffect } from 'react'
import '../src/i18n'
import useAuthStore from '../src/store/authStore'

export default function RootLayout() {
  const { isAuthenticated, isLoading, user } = useAuthStore()

  useEffect(() => {
    if (isLoading) return

    if (!isAuthenticated) {
      router.replace('/(auth)/language')
      return
    }

    // Redirect to role-appropriate home
    const role = user?.role
    if (role === 'maalik') {
      router.replace('/(maalik)/dashboard')
    } else {
      router.replace('/(kiraydaar)/home')
    }
  }, [isAuthenticated, isLoading, user])

  return (
    <Stack
      screenOptions={{
        headerStyle:      { backgroundColor: '#1B2D4F' },
        headerTintColor:  '#FFFFFF',
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle:     { backgroundColor: '#F5F6F9' },
        headerShown:      false,
      }}
    />
  )
}
