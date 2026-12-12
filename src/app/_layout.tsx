import {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { SHEET_DETENT } from '@/components/form';
import { StoreProvider } from '@/store';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

const sheet = {
  presentation: 'formSheet' as const,
  sheetAllowedDetents: [SHEET_DETENT],
  sheetGrabberVisible: true,
  sheetCornerRadius: 30,
  // Com um detent só não há pra onde expandir: deixar `true` faz a sheet engolir o arrasto e o
  // formulário não rola (o "Horário" ficava preso atrás do botão).
  sheetExpandsWhenScrolledToEdge: false,
  contentStyle: { backgroundColor: colors.sheet },
};

export default function RootLayout() {
  const [loaded] = useFonts({
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.base } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="foco/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="nova-tarefa" options={sheet} />
        <Stack.Screen name="nova-rotina" options={sheet} />
      </Stack>
    </StoreProvider>
  );
}
