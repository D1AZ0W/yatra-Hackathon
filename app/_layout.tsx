import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '@/context/AuthContext';
import { MapProvider } from '@/context/MapContext';
import { Colors } from '@/constants/theme';
import { seedFirestore } from '@/firebase/seed';

export default function RootLayout() {
  useEffect(() => {
    seedFirestore();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <MapProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="auth" />
            <Stack.Screen name="(passenger)" />
            <Stack.Screen name="(conductor)" />
            <Stack.Screen name="(admin)" />
          </Stack>
        </MapProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
