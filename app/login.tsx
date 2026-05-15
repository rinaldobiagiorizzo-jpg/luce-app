/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Dimensions, Pressable, StatusBar,
  StyleSheet, Text, View,
} from 'react-native';
import { PanGestureHandler } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { useUser } from '../src/context/UserContext';

const { width, height } = Dimensions.get('window');
const SPHERE_SIZE = width * 0.75;
const SPHERE_R = SPHERE_SIZE / 2;

// ─── Photo Bubble Data ──────────────────────────────────────────────────────────
const BUBBLE_PHOTOS = [
  'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=120&q=80',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=120&q=80',
  'https://images.unsplash.com/photo-1514190051997-0f6f39ca5cde?w=120&q=80',
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=120&q=80',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=120&q=80',
  'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=120&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=120&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=120&q=80',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=120&q=80',
  'https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=120&q=80',
  'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=120&q=80',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=120&q=80',
];

// Bubbles arranged in a circular "explosion" around center
const BUBBLE_CONFIGS = (() => {
  const configs: { size: number; angle: number; dist: number; delay: number }[] = [];
  const count = 12;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const ring = i % 2 === 0 ? 1 : 1.6;
    configs.push({
      size: 38 + Math.floor(Math.random() * 28),
      angle,
      dist: (SPHERE_R * 0.7) + (SPHERE_R * 0.5 * ring),
      delay: i * 60,
    });
  }
  return configs;
})();

// ─── Glass Sphere ───────────────────────────────────────────────────────────────
function GlassSphere({ translateY, scale }: {
  translateY: SharedValue<number>;
  scale: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View style={[st.sphereContainer, style]}>
      {/* Soft outer glow */}
      <View style={st.sphereGlowOuter} />
      <View style={st.sphereGlowInner} />

      {/* Main sphere body */}
      <View style={st.sphereBody}>
        {/* Base fill — subtle gradient simulation */}
        <View style={st.sphereBase} />

        {/* Primary specular highlight (top-left) */}
        <View style={st.sphereHighlight1} />
        {/* Secondary softer highlight */}
        <View style={st.sphereHighlight2} />
        {/* Third ambient highlight (smaller) */}
        <View style={st.sphereHighlight3} />

        {/* Bottom caustic/reflection */}
        <View style={st.sphereCaustic} />

        {/* Edge rim light */}
        <View style={st.sphereRimLight} />
      </View>

      {/* Outer ring */}
      <View style={st.sphereOuterRing} />
    </Animated.View>
  );
}

// ─── Photo Bubble ───────────────────────────────────────────────────────────────
function PhotoBubble({ photo, config, active }: {
  photo: string;
  config: typeof BUBBLE_CONFIGS[0];
  active: boolean;
}) {
  const opacity = useSharedValue(0);
  const posX = useSharedValue(0);
  const posY = useSharedValue(0);
  const bubbleScale = useSharedValue(0);

  // Gentle floating oscillation
  const floatY = useSharedValue(0);

  useEffect(() => {
    if (active) {
      const targetX = Math.cos(config.angle) * config.dist;
      const targetY = Math.sin(config.angle) * config.dist;

      opacity.value = withDelay(config.delay, withTiming(1, { duration: 400 }));
      bubbleScale.value = withDelay(config.delay, withSpring(1, {
        damping: 8, stiffness: 120, mass: 0.8,
      }));
      posX.value = withDelay(config.delay, withSpring(targetX, {
        damping: 14, stiffness: 80, mass: 1,
      }));
      posY.value = withDelay(config.delay, withSpring(targetY, {
        damping: 14, stiffness: 80, mass: 1,
      }));

      // Start floating after settling
      floatY.value = withDelay(config.delay + 800, withRepeat(
        withSequence(
          withTiming(-6, { duration: 2000 + Math.random() * 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(6, { duration: 2000 + Math.random() * 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1, true
      ));
    }
  }, [active]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: posX.value },
      { translateY: posY.value + floatY.value },
      { scale: bubbleScale.value },
    ],
  }));

  return (
    <Animated.View style={[st.photoBubble, {
      width: config.size,
      height: config.size,
      borderRadius: config.size / 2,
      marginLeft: -config.size / 2,
      marginTop: -config.size / 2,
    }, animStyle]}>
      <Image
        source={{ uri: photo }}
        style={{
          width: config.size,
          height: config.size,
          borderRadius: config.size / 2,
        }}
        contentFit="cover"
      />
      {/* Bubble shine */}
      <View style={[st.bubbleShine, {
        width: config.size * 0.35,
        height: config.size * 0.2,
        top: config.size * 0.12,
        left: config.size * 0.18,
        borderRadius: config.size * 0.1,
      }]} />
    </Animated.View>
  );
}

// ─── Swipe Arrow ────────────────────────────────────────────────────────────────
function SwipeArrow({ opacity }: { opacity: SharedValue<number> }) {
  const arrowY = useSharedValue(0);

  useEffect(() => {
    arrowY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1, true
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: arrowY.value }],
  }));

  return (
    <Animated.View style={[st.arrowWrap, style]} pointerEvents="none">
      <View style={st.arrowCircle}>
        <Feather name="chevron-up" size={22} color="rgba(0,0,0,0.35)" />
      </View>
      <Text style={st.hintText}>Swipe per entrare</Text>
    </Animated.View>
  );
}

// ─── Main Screen ────────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const { setIsLoggedIn } = useUser();
  const [phase, setPhase] = useState<0 | 1>(0); // 0=intro, 1=revealed

  // Sphere animation values
  const sphereY = useSharedValue(height * 0.42);
  const sphereScale = useSharedValue(1);

  // Text animations
  const introOpacity = useSharedValue(1);
  const introY = useSharedValue(0);

  // Brand reveal (post-swipe)
  const brandOpacity = useSharedValue(0);
  const brandY = useSharedValue(40);

  // Plus icon
  const plusOpacity = useSharedValue(0);
  const plusScale = useSharedValue(0.5);

  // Hint arrow
  const hintOpacity = useSharedValue(1);

  // Login button
  const btnOpacity = useSharedValue(0);
  const btnY = useSharedValue(30);

  useEffect(() => {
    // Pulse hint opacity
    hintOpacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1, true
    );

    // Subtle sphere breathing
    sphereScale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.98, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ),
      -1, true
    );
  }, []);

  const triggerReveal = useCallback(() => {
    if (phase === 1) return;
    setPhase(1);

    // Stop hint
    hintOpacity.value = withTiming(0, { duration: 200 });

    // Sphere rises to center with spring physics
    sphereY.value = withSpring(-SPHERE_SIZE * 0.08, {
      damping: 18,
      stiffness: 90,
      mass: 1.2,
    });
    sphereScale.value = withSpring(0.85, {
      damping: 15,
      stiffness: 100,
    });

    // Intro text fades up and out
    introOpacity.value = withTiming(0, { duration: 350 });
    introY.value = withTiming(-30, { duration: 350, easing: Easing.in(Easing.cubic) });

    // Plus icon appears with bounce
    plusOpacity.value = withDelay(500, withTiming(1, { duration: 300 }));
    plusScale.value = withDelay(500, withSpring(1, { damping: 8, stiffness: 200 }));

    // Brand text slides up
    brandOpacity.value = withDelay(650, withTiming(1, { duration: 450 }));
    brandY.value = withDelay(650, withSpring(0, { damping: 14, stiffness: 100 }));

    // Login button
    btnOpacity.value = withDelay(900, withTiming(1, { duration: 400 }));
    btnY.value = withDelay(900, withSpring(0, { damping: 14, stiffness: 100 }));
  }, [phase]);

  const handlePan = useCallback(({ nativeEvent }: any) => {
    if (nativeEvent.translationY < -25 || nativeEvent.velocityY < -250) {
      triggerReveal();
    }
  }, [triggerReveal]);

  // ── Animated Styles ──
  const introStyle = useAnimatedStyle(() => ({
    opacity: introOpacity.value,
    transform: [{ translateY: introY.value }],
  }));

  const brandStyle = useAnimatedStyle(() => ({
    opacity: brandOpacity.value,
    transform: [{ translateY: brandY.value }],
  }));

  const plusStyle = useAnimatedStyle(() => ({
    opacity: plusOpacity.value,
    transform: [{ scale: plusScale.value }],
  }));

  const btnStyle = useAnimatedStyle(() => ({
    opacity: btnOpacity.value,
    transform: [{ translateY: btnY.value }],
  }));

  return (
    <PanGestureHandler onGestureEvent={handlePan}>
      <Animated.View style={st.root}>
        <StatusBar barStyle="dark-content" />

        {/* ── Ambient light blobs ── */}
        <View style={[st.ambientBlob, st.ambientBlob1]} />
        <View style={[st.ambientBlob, st.ambientBlob2]} />
        <View style={[st.ambientBlob, st.ambientBlob3]} />

        {/* ── INTRO TEXT ── */}
        <Animated.View style={[st.introWrap, introStyle]} pointerEvents="none">
          <Text style={st.introSmall}>UniWay</Text>
          <Text style={st.introTitle}>
            Una nuova era{'\n'}di vivere la città{'\n'}è arrivata.
          </Text>
        </Animated.View>

        {/* ── SPHERE AREA (center anchor) ── */}
        <View style={st.sphereAnchor} pointerEvents="none">
          {/* Photo bubbles (behind sphere, z-index) */}
          {BUBBLE_PHOTOS.map((photo, i) => (
            <PhotoBubble
              key={i}
              photo={photo}
              config={BUBBLE_CONFIGS[i]}
              active={phase === 1}
            />
          ))}

          {/* Glass Sphere */}
          <GlassSphere translateY={sphereY} scale={sphereScale} />

          {/* Plus icon (centered, appears after reveal) */}
          <Animated.View style={[st.plusWrap, plusStyle]} pointerEvents="none">
            <Text style={st.plusIcon}>+</Text>
          </Animated.View>
        </View>

        {/* ── BRAND + LOGIN (after swipe) ── */}
        <Animated.View
          style={[st.brandWrap, brandStyle]}
          pointerEvents={phase === 1 ? 'auto' : 'none'}
        >
          <Image source={require('../assets/images/logo.png')} style={st.brandLogo} contentFit="contain" />
          <Text style={st.brandName}>UniWay</Text>
          <Text style={st.brandSub}>La prima piattaforma per{'\n'}vivere la tua città.</Text>

          <Animated.View style={btnStyle}>
            <Pressable
              style={({ pressed }) => [st.loginBtn, pressed && st.loginBtnPressed]}
              onPress={() => setIsLoggedIn(true)}
            >
              <View style={st.loginBtnDot} />
              <Text style={st.loginBtnText}>Continua con UniWay</Text>
              <Feather name="arrow-right" size={18} color="#1A1A1A" />
            </Pressable>
          </Animated.View>

          <Text style={st.disclaimer}>
            Accedendo accetti i Termini di Servizio
          </Text>
        </Animated.View>

        {/* ── SWIPE ARROW HINT ── */}
        <SwipeArrow opacity={hintOpacity} />
      </Animated.View>
    </PanGestureHandler>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFCF5',
    alignItems: 'center',
    overflow: 'hidden',
  },

  // ── Ambient blobs ──
  ambientBlob: {
    position: 'absolute',
    borderRadius: 200,
  },
  ambientBlob1: {
    top: height * 0.08,
    left: -60,
    width: 220,
    height: 220,
    backgroundColor: 'rgba(255,202,40,0.12)',
  },
  ambientBlob2: {
    top: height * 0.35,
    right: -80,
    width: 280,
    height: 280,
    backgroundColor: 'rgba(255,179,0,0.08)',
  },
  ambientBlob3: {
    bottom: height * 0.15,
    left: width * 0.3,
    width: 200,
    height: 200,
    backgroundColor: 'rgba(255,213,79,0.1)',
  },

  // ── Intro text ──
  introWrap: {
    position: 'absolute',
    top: height * 0.13,
    left: 0, right: 0,
    alignItems: 'center',
    paddingHorizontal: 44,
  },
  introSmall: {
    color: 'rgba(0,0,0,0.3)',
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  introTitle: {
    color: '#1A1A1A',
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 36,
    lineHeight: 46,
    textAlign: 'center',
    letterSpacing: -0.8,
  },

  // ── Sphere anchor (center of screen) ──
  sphereAnchor: {
    position: 'absolute',
    top: height * 0.5,
    left: width / 2,
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Sphere ──
  sphereContainer: {
    width: SPHERE_SIZE,
    height: SPHERE_SIZE,
    marginLeft: -SPHERE_R,
    marginTop: -SPHERE_R,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sphereGlowOuter: {
    position: 'absolute',
    width: SPHERE_SIZE + 60,
    height: SPHERE_SIZE + 60,
    borderRadius: (SPHERE_SIZE + 60) / 2,
    backgroundColor: 'rgba(255,202,40,0.1)',
    top: -30, left: -30,
  },
  sphereGlowInner: {
    position: 'absolute',
    width: SPHERE_SIZE + 20,
    height: SPHERE_SIZE + 20,
    borderRadius: (SPHERE_SIZE + 20) / 2,
    backgroundColor: 'rgba(255,202,40,0.15)',
    top: -10, left: -10,
  },
  sphereBody: {
    width: SPHERE_SIZE,
    height: SPHERE_SIZE,
    borderRadius: SPHERE_R,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,250,230,0.5)',
  },
  sphereBase: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: SPHERE_R,
    backgroundColor: 'rgba(220,228,240,0.35)',
  },
  sphereHighlight1: {
    position: 'absolute',
    top: '8%',
    left: '12%',
    width: '50%',
    height: '28%',
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.70)',
    transform: [{ rotate: '-18deg' }, { scaleY: 0.7 }],
  },
  sphereHighlight2: {
    position: 'absolute',
    top: '20%',
    left: '22%',
    width: '28%',
    height: '14%',
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.40)',
    transform: [{ rotate: '-15deg' }],
  },
  sphereHighlight3: {
    position: 'absolute',
    top: '38%',
    right: '12%',
    width: '12%',
    height: '8%',
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  sphereCaustic: {
    position: 'absolute',
    bottom: '6%',
    left: '18%',
    right: '18%',
    height: '10%',
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  sphereRimLight: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    borderBottomLeftRadius: SPHERE_R,
    borderBottomRightRadius: SPHERE_R,
    backgroundColor: 'rgba(200,210,230,0.08)',
  },
  sphereOuterRing: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: SPHERE_R,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
  },

  // ── Plus icon ──
  plusWrap: {
    position: 'absolute',
    top: height * 0.5 - 24,
    left: width / 2 - 24,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusIcon: {
    fontSize: 44,
    color: 'rgba(0,0,0,0.18)',
    fontWeight: '200',
    includeFontPadding: false,
  },

  // ── Photo bubbles ──
  photoBubble: {
    position: 'absolute',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  bubbleShine: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.45)',
    transform: [{ rotate: '-20deg' }],
  },

  // ── Brand text ──
  brandWrap: {
    position: 'absolute',
    bottom: height * 0.1,
    left: 0, right: 0,
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  brandLogo: {
    width: 60,
    height: 60,
    marginBottom: 8,
    borderRadius: 16,
  },
  brandName: {
    color: '#1A1A1A',
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 42,
    letterSpacing: -1.5,
    marginBottom: 8,
  },
  brandSub: {
    color: 'rgba(0,0,0,0.4)',
    fontFamily: 'Manrope_400Regular',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: 36,
  },

  // ── Login button ──
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#FFCA28',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 50,
    shadowColor: '#FFCA28',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    minWidth: width * 0.72,
  },
  loginBtnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  loginBtnDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000000',
  },
  loginBtnText: {
    color: '#000000',
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
  },
  disclaimer: {
    color: 'rgba(0,0,0,0.18)',
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    marginTop: 16,
    textAlign: 'center',
  },

  // ── Swipe hint ──
  arrowWrap: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
    gap: 10,
  },
  arrowCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  hintText: {
    color: 'rgba(0,0,0,0.22)',
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    letterSpacing: 0.5,
  },
});

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
