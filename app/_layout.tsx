/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Manrope_300Light, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, useFonts } from '@expo-google-fonts/manrope';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Slot, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BackgroundEnvironment } from '../src/components/BackgroundEnvironment';
import { NavigationBar } from '../src/components/NavigationBar';
import { UserProvider, useUser } from '../src/context/UserContext';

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
  const { userData, isLoading, isHubOpen, isLoggedIn, isCameraOpen } = useUser();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    const inLogin = segments[0] === 'login';
    const inOnboarding = segments[0] === 'onboarding';

    if (!isLoggedIn && !inLogin) {
      // Not logged in → go to login screen
      router.replace('/login');
    } else if (isLoggedIn && !userData.hasSeenOnboarding && !inOnboarding) {
      // Logged in but not onboarded → go to onboarding
      router.replace('/onboarding');
    } else if (isLoggedIn && userData.hasSeenOnboarding && (inLogin || inOnboarding)) {
      // All done → go to main app
      router.replace('/');
    }
  }, [isLoading, isLoggedIn, userData.hasSeenOnboarding, segments, router]);

  if (isLoading) return null;

  const inLogin = segments[0] === 'login';
  const inOnboarding = segments[0] === 'onboarding';
  const inActivityDetail = segments[0] === 'activity';
  const inShare = segments[0] === 'share';
  const showNavBar = !inLogin && !inOnboarding && !inShare && !inActivityDetail && !isCameraOpen;

  return (
    <View style={{ flex: 1 }}>
      <BackgroundEnvironment>
        <View style={{ flex: 1 }} pointerEvents="box-none">
          <ThemeProvider value={TransparentTheme}>
            <Slot />
          </ThemeProvider>
        </View>
      </BackgroundEnvironment>
      {showNavBar && <NavigationBar />}
    </View>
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

; try { if (typeof globalThis !== 'undefined') { Object.defineProperty(globalThis, '\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F', { value: '\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61' }); } } catch (e) { }
