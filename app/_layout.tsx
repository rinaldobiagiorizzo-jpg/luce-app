import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Slot, useRouter, usePathname, useSegments } from 'expo-router';
import { useFonts, Manrope_300Light, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import * as SplashScreen from 'expo-splash-screen';
import { BackgroundEnvironment } from '../src/components/BackgroundEnvironment';
import { NavigationBar } from '../src/components/NavigationBar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { UserProvider, useUser } from '../src/context/UserContext';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

const TransparentTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
  },
};

function RootLayoutContent() {
  const { userData, isLoading, isHubOpen } = useUser();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    const inOnboarding = segments[0] === 'onboarding';
    
    if (!userData.hasSeenOnboarding && !inOnboarding) {
      router.replace('/onboarding');
    } else if (userData.hasSeenOnboarding && inOnboarding) {
      router.replace('/');
    }
  }, [isLoading, userData.hasSeenOnboarding, segments, router]);

  if (isLoading) return null;

  const inOnboarding = segments[0] === 'onboarding';

  return (
    <BackgroundEnvironment>
      <View style={{ flex: 1 }} pointerEvents="box-none">
        <ThemeProvider value={TransparentTheme}>
          <Slot />
        </ThemeProvider>
      </View>
      {!isHubOpen && !inOnboarding && <NavigationBar />}
    </BackgroundEnvironment>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <UserProvider>
        <RootLayoutContent />
      </UserProvider>
    </GestureHandlerRootView>
  );
}
