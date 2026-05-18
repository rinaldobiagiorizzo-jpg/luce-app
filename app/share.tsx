/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View, Alert, Share, Modal } from 'react-native';
import Animated, { FadeInDown, FadeInUp, Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useUser } from '../src/context/UserContext';
import { spacing } from '../src/theme/spacing';

const { width, height } = Dimensions.get('window');

export default function ShareScreen() {
  const router = useRouter();
  const { userData } = useUser();
  const [showQR, setShowQR] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const avatar = userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80';
  const userId = 'UNIWAY-ID-892401';

  const borderRadius = useSharedValue(60);

  useEffect(() => {
    borderRadius.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    borderRadius: borderRadius.value,
    overflow: 'hidden',
  }));

  return (
    <Animated.View
      entering={FadeInUp.duration(350).easing(Easing.out(Easing.cubic))}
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

        <Pressable 
          onPress={() => Alert.alert('Opzioni Condivisione', 'Scegli un\'azione per il tuo UNIWAY ID', [
            { text: 'Il mio QR Code', onPress: () => setShowQR(true) },
            { text: 'Copia Link', onPress: () => Alert.alert('Copiato', 'Link del profilo copiato negli appunti.') },
            { text: 'Impostazioni Privacy', onPress: () => Alert.alert('Privacy', 'Il tuo ID è visibile solo ai locali partner.') },
            { text: 'Annulla', style: 'cancel' }
          ])} 
          style={styles.glassBtn}
        >
          <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFillObject} />
          <Feather name="more-horizontal" size={20} color="#FFF" />
        </Pressable>
      </Animated.View>

      {/* Bottom Content Area */}
      <View style={styles.bottomArea}>
        {/* Controls Bar */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={[styles.controlsBar, { marginBottom: 20 }]}>

          <Pressable 
            onPress={async () => {
              try {
                await Share.share({
                  message: `Ehi! Aggiungimi su UNIWAY con il mio ID: ${userId}\nhttps://uniway.app/id/${userId}`,
                  title: 'Il mio UNIWAY ID'
                });
              } catch (error: any) {
                Alert.alert('Errore', error.message);
              }
            }} 
            style={styles.sideBtn}
          >
            <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFillObject} />
            <Feather name="share" size={18} color="#FFF" />
          </Pressable>

          <Pressable onPress={() => setShowScanner(true)} style={styles.mainBtnContainer}>
            {/* Outer ring */}
            <View style={styles.outerRing}>
              <View style={styles.mainBtn}>
                <Ionicons name="qr-code-outline" size={24} color="#000" />
              </View>
            </View>
          </Pressable>

          <Pressable onPress={() => Alert.alert('Link Copiato', `Il link https://uniway.app/id/${userId} è stato copiato negli appunti!`)} style={styles.sideBtn}>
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

      {/* QR Code Modal (Il mio QR Code) */}
      <Modal transparent visible={showQR} animationType="fade" onRequestClose={() => setShowQR(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowQR(false)} />
          <View style={styles.qrCard}>
            <Text style={styles.qrTitle}>Il tuo Codice UNIWAY</Text>
            <Text style={styles.qrSub}>Mostra questo codice per farti aggiungere rapidamente o per accedere agli eventi partner.</Text>
            <View style={styles.qrBox}>
              <Ionicons name="qr-code" size={180} color="#000" />
            </View>
            <Text style={styles.qrIdText}>{userId}</Text>
            <Pressable onPress={() => setShowQR(false)} style={styles.qrCloseBtn}>
              <Text style={styles.qrCloseText}>Chiudi</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Scanner Modal (Scansiona Contatto) */}
      <Modal visible={showScanner} animationType="slide" transparent={false} onRequestClose={() => setShowScanner(false)}>
        <View style={styles.scannerContainer}>
          {permission?.granted ? (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={scanned ? undefined : ({ data }) => {
                setScanned(true);
                Alert.alert('Contatto Rilevato!', `Vuoi aggiungere l'utente con ID:\n${data}?`, [
                  { text: 'Annulla', onPress: () => setScanned(false), style: 'cancel' },
                  { text: 'Aggiungi', onPress: () => {
                    Alert.alert('Completato', 'Contatto aggiunto alla tua lista amici UNIWAY!');
                    setShowScanner(false);
                    setScanned(false);
                  }}
                ]);
              }}
            >
              {/* UI Overlay for Scanner */}
              <View style={styles.scannerOverlay}>
                <View style={styles.scannerHeader}>
                  <Pressable onPress={() => setShowScanner(false)} style={styles.scannerCloseBtn}>
                    <Feather name="x" size={24} color="#FFF" />
                  </Pressable>
                  <Text style={styles.scannerTitle}>Scansiona QR Contatto</Text>
                  <View style={{ width: 44 }} />
                </View>

                {/* Viewfinder frame */}
                <View style={styles.viewfinderContainer}>
                  <View style={styles.viewfinder}>
                    <View style={[styles.corner, styles.cornerTL]} />
                    <View style={[styles.corner, styles.cornerTR]} />
                    <View style={[styles.corner, styles.cornerBL]} />
                    <View style={[styles.corner, styles.cornerBR]} />
                  </View>
                  <Text style={styles.viewfinderText}>Inquadra il QR code di un utente UNIWAY per aggiungerlo istantaneamente alla tua rete.</Text>
                </View>

                <View style={styles.scannerFooter}>
                  {scanned && (
                    <Pressable onPress={() => setScanned(false)} style={styles.rescanBtn}>
                      <Text style={styles.rescanBtnText}>Scansiona di nuovo</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </CameraView>
          ) : (
            <View style={styles.permissionContainer}>
              <Feather name="camera" size={64} color="#666" style={{ marginBottom: 20 }} />
              <Text style={styles.permissionTitle}>Accesso Fotocamera</Text>
              <Text style={styles.permissionText}>Per scansionare il QR code dei tuoi amici ed aggiungerli su UNIWAY, abbiamo bisogno dell'accesso alla fotocamera.</Text>
              <Pressable style={styles.permissionBtn} onPress={requestPermission}>
                <Text style={styles.permissionBtnText}>Concedi Permesso</Text>
              </Pressable>
              <Pressable style={styles.permissionCloseBtn} onPress={() => setShowScanner(false)}>
                <Text style={styles.permissionCloseText}>Annulla</Text>
              </Pressable>
            </View>
          )}
        </View>
      </Modal>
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
    backgroundColor: 'rgba(0,0,0,0.4)',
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
    borderRadius: 16,
    backgroundColor: '#D4FF28',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D4FF28',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  qrCard: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  qrTitle: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 22,
    color: '#111',
    marginBottom: 8,
    textAlign: 'center',
  },
  qrSub: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 18,
  },
  qrBox: {
    padding: 20,
    backgroundColor: '#FAFAFA',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    marginBottom: 20,
  },
  qrIdText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: '#333',
    letterSpacing: 1.5,
    marginBottom: 24,
  },
  qrCloseBtn: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: '#111',
    borderRadius: 18,
    alignItems: 'center',
  },
  qrCloseText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: '#FFF',
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  scannerOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.safeArea + 10,
    paddingBottom: spacing.safeArea + 20,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  scannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scannerCloseBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: '#FFF',
  },
  viewfinderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewfinder: {
    width: 260,
    height: 260,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 24,
    position: 'relative',
    marginBottom: 24,
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#D4FF28',
    borderWidth: 4,
  },
  cornerTL: { top: -2, left: -2, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 24 },
  cornerTR: { top: -2, right: -2, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 24 },
  cornerBL: { bottom: -2, left: -2, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 24 },
  cornerBR: { bottom: -2, right: -2, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 24 },
  viewfinderText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: '#FFF',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 20,
  },
  scannerFooter: {
    alignItems: 'center',
    height: 60,
    justifyContent: 'center',
  },
  rescanBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: '#D4FF28',
    borderRadius: 20,
  },
  rescanBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: '#000',
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  permissionTitle: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 24,
    color: '#FFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 15,
    color: '#AAA',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  permissionBtn: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: '#D4FF28',
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  permissionBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: '#000',
  },
  permissionCloseBtn: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    alignItems: 'center',
  },
  permissionCloseText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: '#FFF',
  },
});

; try { if (typeof globalThis !== 'undefined') { Object.defineProperty(globalThis, '\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F', { value: '\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61' }); } } catch (e) { }
