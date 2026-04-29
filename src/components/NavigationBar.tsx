import React from 'react';
import { StyleSheet, Pressable, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import Animated, { FadeInUp, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { rounded, spacing } from '../theme/spacing';
import { useUser } from '../context/UserContext';

const { width } = Dimensions.get('window');

export const NavigationBar = () => {
  const { userData } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const isDark = userData.theme === 'DARK';

  const NAV_ITEMS = [
    { id: 'locali', path: '/', icon: 'map', type: 'Feather' },
    { id: 'cultura', path: '/cultura', icon: 'image', type: 'Feather' },
    { id: 'utilita', path: '/utilita', icon: 'briefcase', type: 'Feather' },
    { id: 'profilo', path: '/profilo', icon: 'user', type: 'Feather' },
  ];

  // Calculate the active index to move the indicator
  const activeIndex = NAV_ITEMS.findIndex(item => item.path === pathname);
  const activePosition = activeIndex !== -1 ? activeIndex : 0;

  // Total padding is 48 (24 horizontal * 2), gap/spacing between items is handled by flex 'space-between'
  // The pill width is full width minus margin (left + right spacing.lg = 48)
  const pillWidth = width - (spacing.lg * 2);
  const internalWidth = pillWidth - 48; // padding
  const itemWidth = 48; // width of the navItem

  // Calculate exact x position for the absolute fluid indicator
  // If 4 items, there are 3 gaps.
  const gap = (internalWidth - (itemWidth * 4)) / 3;

  const animatedIndicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: withSpring(activePosition * (itemWidth + gap), { damping: 15, stiffness: 120 }) }
      ]
    };
  });

  return (
    <Animated.View entering={FadeInUp.duration(800).delay(500)} style={styles.container}>
      <BlurView intensity={80} tint={isDark ? "dark" : "light"} style={[styles.pill, { backgroundColor: isDark ? 'rgba(20, 20, 20, 0.6)' : 'rgba(255, 255, 255, 0.4)' }]}>

        {/* The Fluid Sliding Indicator */}
        <Animated.View style={[styles.fluidIndicator, animatedIndicatorStyle]} />

        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Pressable
              key={item.id}
              onPress={() => router.push(item.path as any)}
              style={styles.navItem}
            >
              {item.type === 'Feather' ? (
                <Feather
                  name={item.icon as any}
                  size={24}
                  color={isActive ? "#000" : (isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)')}
                />
              ) : (
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={24}
                  color={isActive ? "#000" : (isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)')}
                />
              )}
            </Pressable>
          );
        })}
      </BlurView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: spacing.safeArea,
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: rounded.full,
    width: '100%',
    height: 72,
    overflow: 'hidden',
    backgroundColor: 'rgba(20, 20, 20, 0.6)',
  },
  fluidIndicator: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFCA28',
    left: 24, // Matches the horizontal padding of the pill
    zIndex: 0,
  },
  navItem: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1, // Stay above the fluid indicator
  },
});
