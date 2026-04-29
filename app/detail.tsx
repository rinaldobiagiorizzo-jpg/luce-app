import React from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import { typography } from '../src/theme/typography';
import { rounded } from '../src/theme/spacing';
import { useUser } from '../src/context/UserContext';
import { colors } from '../src/theme/colors';

const { width, height } = Dimensions.get('window');

export default function QRIdentity() {
  const { userData } = useUser();
  const isDark = userData.theme === 'DARK';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#E0E0E0' }]}>
      {/* Reliable Grayscale Map Placeholder */}
      <Image
        source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=800&auto=format&fit=crop' }}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        opacity={0.3}
      />

      <Animated.View entering={SlideInDown.springify().mass(0.8).damping(24).stiffness(100)}>
        <BlurView intensity={isDark ? 80 : 70} tint={isDark ? "dark" : "light"} style={[styles.modal, { backgroundColor: isDark ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.4)' }]}>
          <View style={styles.headerRow}>
            <Feather name="x" size={24} color={isDark ? "#FFF" : "#424242"} />
            <Text style={[styles.modalTitle, { color: isDark ? '#AAA' : '#9E9E9E' }]}>LUCE DIGITAL PASS</Text>
            <Image
              source={{ uri: userData.avatar || 'https://i.pravatar.cc/100?img=11' }}
              style={styles.avatar}
            />
          </View>

          <Animated.Text entering={FadeIn.delay(300)} style={[styles.name, { color: isDark ? '#FFF' : '#212121' }]}>{userData.name}</Animated.Text>
          <Animated.Text entering={FadeIn.delay(400)} style={[styles.university, { color: isDark ? '#AAA' : '#9E9E9E' }]}>Roma, IT{'\n'}Membro Ufficiale Luce</Animated.Text>

          <Animated.View entering={FadeIn.delay(500)} style={[styles.qrContainer, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.6)' }]}>
            <QRCode
              value={`luce-identity-${userData.name.toLowerCase().replace(/\s/g, '')}`}
              size={150}
              color="#000"
              backgroundColor="transparent"
            />
          </Animated.View>

          <Animated.View entering={FadeIn.delay(600)} style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={[styles.statusText, { color: isDark ? '#AAA' : '#757575' }]}>PASS DIGITALE ATTIVO</Text>
          </Animated.View>

          <Animated.View entering={SlideInDown.delay(700).springify().mass(0.8).damping(24).stiffness(100)} style={[styles.button, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.5)' }]}>
            <Text style={[styles.buttonText, { color: isDark ? '#FFF' : '#424242' }]}>CONDIVIDI PROFILO</Text>
          </Animated.View>
        </BlurView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    width: width * 0.85,
    height: height * 0.7,
    borderRadius: 40,
    padding: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    overflow: 'hidden',
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 40,
  },
  modalTitle: {
    ...typography.labelSm,
    color: '#9E9E9E',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  name: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 28,
    color: '#212121',
    marginBottom: 8,
  },
  university: {
    ...typography.bodyMd,
    color: '#9E9E9E',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  qrContainer: {
    width: 200,
    height: 200,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFCA28',
    marginRight: 8,
  },
  statusText: {
    ...typography.labelSm,
    color: '#757575',
  },
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: rounded.full,
  },
  buttonText: {
    ...typography.labelSm,
    color: '#424242',
  },
});
