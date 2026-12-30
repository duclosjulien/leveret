import { Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { Gabarito_700Bold } from '@expo-google-fonts/gabarito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { StoreProvider, useStore } from '@/lib/store';
import { C } from '@/lib/theme';

function Screens() {
  const { status } = useStore();
  const [loaded, error] = useFonts({ Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold, Gabarito_700Bold });
  if (status === 'loading' || (!loaded && !error)) return <View style={{ flex: 1, backgroundColor: C.yellow }} />;
  const half = { presentation: 'formSheet', sheetGrabberVisible: true, sheetCornerRadius: 28 } as const;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.white } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="foods" options={{ presentation: 'modal' }} />
      <Stack.Screen name="food" options={{ presentation: 'modal' }} />
      <Stack.Screen name="nutrient/[index]" options={{ ...half, sheetAllowedDetents: [0.8, 1] }} />
      <Stack.Screen name="goals" options={{ ...half, sheetAllowedDetents: [0.7, 1] }} />
    </Stack>
  );
}

export default function Layout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Screens />
    </StoreProvider>
  );
}
