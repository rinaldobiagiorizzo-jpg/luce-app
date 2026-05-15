/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  interpolate,
  Extrapolation
} from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { useUser } from '../context/UserContext';

const { width } = Dimensions.get('window');

interface TopBarProps {
  title?: string;
  rightIcon?: keyof typeof Feather.glyphMap;
  onRightPress?: () => void;
  showBadge?: boolean;
}

export const TopBar = ({ rightIcon = 'grid', onRightPress, showBadge = false }: TopBarProps) => {
  const { userData } = useUser();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [qrString, setQrString] = useState(`UNW-ID-${Date.now()}`);
  const [timeLeft, setTimeLeft] = useState(120); 

  // Shared value for animation (0 = collapsed, 1 = expanded)
  const progress = useSharedValue(0);

  useEffect(() => {
    // Liquid glass soft spring
    progress.value = withSpring(expanded ? 1 : 0, {
      damping: 24,
      stiffness: 100,
      mass: 0.8
    });
  }, [expanded, progress]);

  // Use Dynamic User Data
  const user = {
    name: userData.name,
    surname: '',
    id: 'LUCE-ID-892401',
    city: 'Roma, IT',
    avatar: userData.avatar ?? undefined,
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setQrString(`UNW-ID-${Date.now()}`);
          return 120;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // --- ANIMATED STYLES ---
  // To avoid any layout stretching ("vomit-inducing" effect), we explicitly animate width and height 
  // without relying on flex layout transitions.

  const containerStyle = useAnimatedStyle(() => {
    return {
      width: interpolate(progress.value, [0, 1], [220, width - 40], Extrapolation.CLAMP),
      height: interpolate(progress.value, [0, 1], [52, 450], Extrapolation.CLAMP),
      borderRadius: interpolate(progress.value, [0, 1], [26, 32], Extrapolation.CLAMP),
    };
  });

  const collapsedOpacity = useAnimatedStyle(() => {
    return {
      opacity: interpolate(progress.value, [0, 0.4], [1, 0], Extrapolation.CLAMP),
      pointerEvents: expanded ? 'none' : 'auto',
    };
  });

  const expandedOpacity = useAnimatedStyle(() => {
    return {
      opacity: interpolate(progress.value, [0.6, 1], [0, 1], Extrapolation.CLAMP),
      pointerEvents: expanded ? 'auto' : 'none',
      transform: [
        { translateY: interpolate(progress.value, [0.6, 1], [20, 0], Extrapolation.CLAMP) }
      ]
    };
  });

  const handleContainerPress = () => {
    if (!expanded) setExpanded(true);
  };

  const isDark = userData.theme === 'DARK';

  return (
    <View style={styles.positionWrapper} pointerEvents="box-none">
      <Pressable onPress={handleContainerPress}>
        <Animated.View style={[styles.glassCard, containerStyle, { borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }]}>
          {/* Background Glass Layer */}
          <BlurView intensity={expanded ? 85 : 65} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFillObject} />

          {/* --- COLLAPSED CONTENT (Fades out) --- */}
          <Animated.View style={[styles.absoluteContent, collapsedOpacity]}>
            <View style={styles.headerRow}>
              <View style={styles.leftGroup}>
                <Image 
                  source={{ uri: user.avatar }} 
                  style={styles.smallAvatar} 
                  contentFit="cover"
                  transition={200}
                />
                <View style={styles.nameBlock}>
                  <Text style={styles.greetingText}>Ciao,</Text>
                  <Text style={[styles.nameText, { color: isDark ? '#FFF' : '#1C1B1B' }]}>{user.name}</Text>
                </View>
              </View>
              
              <View style={styles.rightGroup}>
                <Pressable style={styles.actionIcon} onPress={onRightPress}>
                  <Feather name={rightIcon} size={20} color={isDark ? "#FFF" : "#000"} />
                  {showBadge && <View style={styles.badge} />}
                </Pressable>
              </View>
            </View>
          </Animated.View>

          {/* --- EXPANDED CONTENT (Fades in) --- */}
          <Animated.View style={[styles.absoluteContent, expandedOpacity]}>
            {/* Close Button Top Right */}
            <Pressable style={styles.closeButton} onPress={() => setExpanded(false)}>
              <Feather name="x" size={24} color={isDark ? "#FFF" : "#000"} />
            </Pressable>

            {/* ID Header */}
            <Pressable 
              style={[styles.idHeader, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }]}
              onPress={() => {
                setExpanded(false);
                router.push('/share');
              }}
            >
              <Image 
                source={{ uri: user.avatar ?? undefined }} 
                style={styles.largeAvatar} 
                contentFit="cover"
                transition={200}
              />
              <View style={styles.idInfo}>
                <Text style={[styles.fullName, { color: isDark ? '#FFF' : '#212121' }]}>{user.name} {user.surname}</Text>
                <Text style={styles.idNumber}>{user.id}</Text>
                <Text style={[styles.city, { color: isDark ? 'rgba(255,255,255,0.6)' : '#757575' }]}>{user.city}</Text>
              </View>
            </Pressable>

            {/* QR Code Section */}
            <View style={styles.qrContainer}>
              <View style={styles.qrWrapper}>
                <QRCode
                  value={qrString}
                  size={160}
                  color="#212121"
                  backgroundColor="transparent"
                />
              </View>
              
              {/* Timer */}
              <View style={styles.timerBox}>
                <Feather name="refresh-cw" size={12} color="#757575" style={{marginRight: 6}} />
                <Text style={styles.timerText}>Aggiornamento tra {formatTime(timeLeft)}</Text>
              </View>
            </View>

            {/* Fallback Code */}
            <View style={[styles.fallbackBox, { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
              <Text style={styles.fallbackLabel}>CODICE DI EMERGENZA</Text>
              <Text style={[styles.fallbackCode, { color: isDark ? '#FFF' : '#212121' }]}>{qrString.slice(-10).toUpperCase()}</Text>
            </View>
          </Animated.View>

        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  positionWrapper: {
    position: 'absolute',
    top: spacing.safeArea,
    width: '100%',
    alignItems: 'center',
    zIndex: 1000,
  },
  glassCard: {
    overflow: 'hidden',
    borderColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  absoluteContent: {
    ...StyleSheet.absoluteFillObject,
    padding: 8,
  },
  
  /* COLLAPSED STYLES */
  headerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.silverMist,
    marginRight: 10,
  },
  nameBlock: {
    justifyContent: 'center',
  },
  greetingText: {
    ...typography.labelSm,
    fontSize: 10,
    color: '#757575',
  },
  nameText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: '#FFF', // Always white in collapsed for contrast? No, let's make it theme-aware
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    padding: 6,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accentAmber,
    borderWidth: 1,
    borderColor: '#FFF',
  },
  
  /* EXPANDED STYLES */
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 16,
    zIndex: 10,
    padding: 4,
  },
  idHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    padding: 16,
    borderRadius: 20,
    marginTop: 40, // Space for close button
    marginBottom: 20,
  },
  largeAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 16,
  },
  idInfo: {
    flex: 1,
  },
  fullName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: '#212121',
  },
  idNumber: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: '#FFCA28',
    marginTop: 2,
  },
  city: {
    ...typography.labelSm,
    color: '#757575',
    marginTop: 4,
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  qrWrapper: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    marginBottom: 16,
  },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  timerText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: '#616161',
  },
  fallbackBox: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  fallbackLabel: {
    ...typography.labelSm,
    color: '#9E9E9E',
    marginBottom: 4,
  },
  fallbackCode: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: '#212121',
    letterSpacing: 2,
  },
});

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
