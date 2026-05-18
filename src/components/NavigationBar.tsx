/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { usePathname, useRouter } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { useUser } from '../context/UserContext';
import { rounded, spacing } from '../theme/spacing';

const NAV_ITEMS = [
  { id: 'locali', path: '/', icon: 'map', label: 'Clubbing' },
  { id: 'cultura', path: '/cultura', icon: 'image', label: 'Cultura' },
  { id: 'utilita', path: '/utilita', icon: 'briefcase', label: 'Utilità' },
];

const SPRING_CONFIG = { damping: 24, stiffness: 220, mass: 0.75 };

export const NavigationBar = () => {
  const { userData } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const isDark = userData.theme === 'DARK';

  const tabPositions = useRef<number[]>([]);
  const tabWidths = useRef<number[]>([]);

  const indicatorX = useSharedValue(-1000);
  const indicatorScale = useSharedValue(1);
  const indicatorWidth = useSharedValue(56);
  const indicatorOpacity = useSharedValue(pathname === '/profilo' ? 0 : 1);
  const indicatorColor = useSharedValue(
    pathname === '/cultura' ? '#2B5652' : pathname === '/utilita' ? '#DB7C37' : '#ECC03D'
  );

  // Active index for label animation
  const [activeIndex, setActiveIndex] = useState(
    () => Math.max(NAV_ITEMS.findIndex(i => i.path === pathname), 0)
  );

  const onTabLayout = useCallback(
    (index: number) => (e: LayoutChangeEvent) => {
      const { x, width } = e.nativeEvent.layout;
      tabPositions.current[index] = x;
      tabWidths.current[index] = width;

      // Once all tabs measured, snap indicator to active position
      if (tabPositions.current.filter(v => v !== undefined).length === NAV_ITEMS.length) {
        const ai = Math.max(NAV_ITEMS.findIndex(i => i.path === pathname), 0);
        const pos = tabPositions.current[ai] + tabWidths.current[ai] / 2 - 24;
        indicatorX.value = pos;
      }
    },
    [pathname]
  );

  const handlePress = useCallback(
    (index: number, path: string) => {
      const pos = tabPositions.current[index];
      if (pos !== undefined) {
        const nextColor = path === '/cultura' ? '#2B5652' : path === '/utilita' ? '#DB7C37' : '#ECC03D';
        indicatorColor.value = withTiming(nextColor, { duration: 250 });
        // Squeeze then fly
        indicatorScale.value = withTiming(0.78, {
          duration: 70,
          easing: Easing.out(Easing.quad),
        }, () => {
          const cx = tabPositions.current[index] + tabWidths.current[index] / 2 - 24;
          indicatorX.value = withSpring(cx, SPRING_CONFIG);
          indicatorScale.value = withSpring(1, { damping: 12, stiffness: 280 });
        });
      }
      setActiveIndex(index);
      router.push(path as any);
    },
    [router]
  );

  React.useEffect(() => {
    indicatorOpacity.value = withTiming(pathname === '/profilo' ? 0 : 1, { duration: 200 });
    const nextColor = pathname === '/cultura' ? '#2B5652' : pathname === '/utilita' ? '#DB7C37' : '#ECC03D';
    indicatorColor.value = withTiming(nextColor, { duration: 250 });
    const ai = Math.max(NAV_ITEMS.findIndex(i => i.path === pathname), 0);
    const pos = tabPositions.current[ai];
    if (pos !== undefined) {
      indicatorX.value = withSpring(
        tabPositions.current[ai] + tabWidths.current[ai] / 2 - 24,
        SPRING_CONFIG
      );
    }
    setActiveIndex(ai);
  }, [pathname]);

  const indicatorAnimStyle = useAnimatedStyle(() => ({
    opacity: indicatorOpacity.value,
    transform: [
      { translateX: indicatorX.value },
      { scale: indicatorScale.value },
    ],
  }));

  const ballAnimStyle = useAnimatedStyle(() => ({
    backgroundColor: indicatorColor.value,
    shadowColor: indicatorColor.value,
  }));

  const glowAnimStyle = useAnimatedStyle(() => ({
    backgroundColor: indicatorColor.value,
    opacity: 0.25,
  }));

  const getActiveTextColor = (path: string) => {
    if (path === '/cultura') return '#FFF';
    return '#111';
  };

  return (
    <Animated.View entering={FadeInUp.duration(450).springify()} style={styles.container}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <BlurView
          intensity={90}
          tint={isDark ? 'dark' : 'extraLight'}
          style={[
            styles.pill,
            {
              flex: 1,
              backgroundColor: isDark
                ? 'rgba(12, 12, 16, 0.82)'
                : 'rgba(255, 255, 255, 0.72)',
              borderColor: isDark
                ? 'rgba(255, 255, 255, 0.10)'
                : 'rgba(0, 0, 0, 0.07)',
            },
          ]}
        >
        {/* ── Sliding ball indicator ── */}
        <Animated.View
          style={[styles.indicatorWrapper, indicatorAnimStyle]}
          pointerEvents="none"
        >
          {/* Glow halo */}
          <Animated.View style={[styles.glow, glowAnimStyle]} />
          {/* The ball */}
          <Animated.View style={[styles.ball, ballAnimStyle]}>
            {/* Shine reflection */}
            <View style={styles.shine} />
          </Animated.View>
        </Animated.View>

        {/* ── Tabs ── */}
        {NAV_ITEMS.map((item, index) => {
          const isActive = pathname === item.path;
          const activeColor = getActiveTextColor(item.path);
          return (
            <Pressable
              key={item.id}
              onPress={() => handlePress(index, item.path)}
              onLayout={onTabLayout(index)}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.navItemPressed,
              ]}
            >
              <Feather
                name={item.icon as any}
                size={21}
                color={
                  isActive
                    ? activeColor
                    : isDark
                      ? 'rgba(255,255,255,0.36)'
                      : 'rgba(0,0,0,0.32)'
                }
              />
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isActive
                      ? activeColor
                      : isDark
                        ? 'rgba(255,255,255,0.36)'
                        : 'rgba(0,0,0,0.32)',
                    fontWeight: isActive ? '700' : '500',
                    opacity: isActive ? 1 : 0.75,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
        </BlurView>

        {/* ── Profile Bubble ── */}
        <Pressable onPress={() => router.push('/profilo')} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
          <BlurView
            intensity={90}
            tint={isDark ? 'dark' : 'extraLight'}
            style={[
              styles.profileBubble,
              {
                backgroundColor: isDark
                  ? 'rgba(12, 12, 16, 0.82)'
                  : 'rgba(255, 255, 255, 0.72)',
                borderColor: pathname === '/profilo'
                  ? '#FFCA28'
                  : isDark
                    ? 'rgba(255, 255, 255, 0.10)'
                    : 'rgba(0, 0, 0, 0.07)',
                borderWidth: pathname === '/profilo' ? 2 : 1,
              },
            ]}
          >
            {userData?.avatar ? (
              <Image source={{ uri: userData.avatar }} style={styles.profileAvatar} contentFit="cover" transition={200} />
            ) : (
              <Feather name="user" size={24} color={isDark ? '#FFF' : '#000'} />
            )}
          </BlurView>
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: spacing.safeArea,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 9999,
    elevation: 30,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: rounded.full,
    height: 68,
    overflow: 'hidden',
    borderWidth: 1,
  },
  profileBubble: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
  },
  profileAvatar: {
    width: '100%',
    height: '100%',
  },

  // ── Indicator ──
  indicatorWrapper: {
    position: 'absolute',
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    top: 10,   // (68 - 48) / 2
    left: 0,
    zIndex: 0,
  },
  glow: {
    position: 'absolute',
    width: 62,
    height: 62,
    borderRadius: 31,
  },
  ball: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'flex-start',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.60,
    shadowRadius: 12,
    elevation: 10,
  },
  shine: {
    marginTop: 8,
    width: 14,
    height: 7,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.6)',
    transform: [{ rotate: '-20deg' }],
  },

  // ── Tabs ──
  navItem: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    zIndex: 1,
    gap: 2,
  },
  navItemPressed: {
    opacity: 0.6,
  },
  tabLabel: {
    fontSize: 9,
    letterSpacing: 0.3,
    fontFamily: 'Manrope_600SemiBold',
  },
});
