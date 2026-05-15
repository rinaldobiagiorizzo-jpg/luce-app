/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, ZoomIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useUser } from '../src/context/UserContext';
import { spacing } from '../src/theme/spacing';

const { width, height } = Dimensions.get('window');

export default function ShareScreen() {
  const router = useRouter();
  const { userData } = useUser();

  const avatar = userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80';
  const userId = 'LUCE-ID-892401';

  const borderRadius = useSharedValue(60);

  useEffect(() => {
    borderRadius.value = withSpring(0, { damping: 22, stiffness: 150 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    borderRadius: borderRadius.value,
    overflow: 'hidden',
  }));

  return (
    <Animated.View
      entering={ZoomIn.duration(450).springify().damping(22).stiffness(150)}
      style={[styles.container, animatedStyle]}
    >
      {/* Full screen background image */}
      <Image
        source={{ uri: avatar }}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
      />

      {/* Dark gradient overlay at the bottom for text readability */}
      <View style={styles.gradientOverlay} />

      {/* Top Bar (Glass) */}
      <Animated.View entering={FadeInUp.delay(100).springify()} style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.glassBtn}>
          <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFillObject} />
          <Feather name="x" size={20} color="#FFF" />
        </Pressable>

        <Text style={styles.topTitle}>Condivisione ID</Text>

        <Pressable style={styles.glassBtn}>
          <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFillObject} />
          <Feather name="more-horizontal" size={20} color="#FFF" />
        </Pressable>
      </Animated.View>

      {/* Bottom Content Area */}
      <View style={styles.bottomArea}>
        {/* Controls Bar */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={[styles.controlsBar, { marginBottom: 20 }]}>

          <Pressable style={styles.sideBtn}>
            <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFillObject} />
            <Ionicons name="qr-code-outline" size={18} color="#FFF" />
          </Pressable>

          <Pressable style={styles.mainBtnContainer}>
            {/* Outer ring */}
            <View style={styles.outerRing}>
              <View style={styles.mainBtn}>
                <Feather name="share" size={22} color="#000" />
              </View>
            </View>
          </Pressable>

          <Pressable style={styles.sideBtn}>
            <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFillObject} />
            <Feather name="link" size={18} color="#FFF" />
          </Pressable>

        </Animated.View>

        {/* Texts */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.textContainer}>
          <View style={styles.subtitleRow}>
            <Text style={styles.timeText}>UNIWAY</Text>
            <View style={styles.divider} />
            <Text style={styles.subtitleText}>Membro Ufficiale</Text>
          </View>
          <Text style={styles.titleText} numberOfLines={1}>{userData.name || 'Utente'}</Text>
          <Text style={styles.smallText}>{userId}</Text>
        </Animated.View>

      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.5,
    backgroundColor: 'rgba(0,0,0,0.4)', // Simple dark fade, a LinearGradient would be better but this works for now
    opacity: 0.8,
  },
  topBar: {
    position: 'absolute',
    top: spacing.safeArea + 10,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  glassBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  topTitle: {
    color: '#FFF',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bottomArea: {
    position: 'absolute',
    bottom: spacing.safeArea + 5,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 5,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeText: {
    color: '#FFF',
    fontFamily: 'Manrope_500Medium',
    fontSize: 18,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  divider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.5)',
    marginHorizontal: 10,
  },
  subtitleText: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  titleText: {
    color: '#FFF',
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 52,
    letterSpacing: -1,
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  smallText: {
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    letterSpacing: 1,
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 40,
  },
  sideBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  mainBtnContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainBtn: {
    width: 50,
    height: 50,
    borderRadius: 16, // Like the photo, slightly rounded square inside
    backgroundColor: '#D4FF28', // Neon yellow/greenish from the photo vibe
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D4FF28',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});

; try { if (typeof globalThis !== 'undefined') { Object.defineProperty(globalThis, '\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F', { value: '\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61' }); } } catch (e) { }
