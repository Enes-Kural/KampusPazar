import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../src/context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: '#173b35',
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#f7faf8' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Öğrenci Girişi', headerShown: false }} />
        <Stack.Screen name="note/[id]" options={{ title: 'Not Detayı' }} />
      </Stack>
    </AuthProvider>
  );
}
