/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface Photo {
  id: string;
  url: string;
  username?: string;
  locationName?: string;
  timestamp?: string;
  lat?: number;
  lng?: number;
}

interface Props {
  visible: boolean;
  photos: Photo[];
  initialIndex?: number;
  onClose: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Layout constants (derived from screen size)
// ─────────────────────────────────────────────────────────────────────────────

const { width, height } = Dimensions.get('window');

const CARD_W     = width * 0.80;
const PHOTO_SIZE = CARD_W - 28;    // square photo, 14px padding each side
const STRIP_H    = 108;            // polaroid bottom text area
const CARD_H     = 14 + PHOTO_SIZE + STRIP_H;
const MAP_W      = 88;
const MAP_H      = 56;
const SWIPE_THRESHOLD = width * 0.30;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Deterministic tilt angle (-3.5° … +3.5°) derived from photo ID. */
function seededRotation(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(31, h) + id.charCodeAt(i)) | 0;
  return ((h % 700) / 100) - 3.5;
}

/** Inline Leaflet HTML for the mini-map WebView. */
function buildMapHtml(lat: number, lng: number): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>*{margin:0;padding:0}html,body,#m{width:100%;height:100%;background:#0a0a0a;overflow:hidden}</style>
</head><body><div id="m"></div><script>
var m=L.map('m',{center:[${lat},${lng}],zoom:15,zoomControl:false,attributionControl:false,
  dragging:false,touchZoom:false,scrollWheelZoom:false,keyboard:false,tap:false});
L.tileLayer('https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',{maxZoom:19}).addTo(m);
L.circleMarker([${lat},${lng}],{radius:7,fillColor:'#FFCA28',fillOpacity:1,color:'#000',weight:2.5}).addTo(m);
</script></body></html>`;
}

// ─────────────────────────────────────────────────────────────────────────────
// MiniMap — renders a non-interactive Leaflet map with an amber location dot.
// Uses <iframe> on web and <WebView> on native.
// ─────────────────────────────────────────────────────────────────────────────

function MiniMap({ lat, lng }: { lat: number; lng: number }) {
  const html = buildMapHtml(lat, lng);

  if (Platform.OS === 'web') {
    return (
      <iframe
        srcDoc={html}
        scrolling="no"
        style={{ flex: 1, width: '100%', height: '100%', border: 'none', pointerEvents: 'none' } as any}
      />
    );
  }

  return (
    <WebView
      source={{ html }}
      style={{ flex: 1, backgroundColor: '#0a0a0a' }}
      scrollEnabled={false}
      bounces={false}
      pointerEvents="none"
      androidLayerType="hardware"
      originWhitelist={['*']}
      mixedContentMode="always"
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PolaroidCard — a single photo card with develop-in animation.
// ─────────────────────────────────────────────────────────────────────────────

interface PolaroidCardProps {
  photo: Photo;
  isTop: boolean;
}

function PolaroidCard({ photo, isTop }: PolaroidCardProps) {
  const developAnim = useRef(new Animated.Value(0)).current;
  const hasLocation = typeof photo.lat === 'number' && typeof photo.lng === 'number';

  useEffect(() => {
    if (!isTop) return;
    developAnim.setValue(0);
    Animated.timing(developAnim, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [isTop]);

  const photoOpacity    = developAnim.interpolate({ inputRange: [0, 1], outputRange: [0.05, 1] });
  const overlayOpacity  = developAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <View style={styles.polaroid}>
      {/* Amber brand accent — top edge */}
      <View style={styles.topAccent} />

      {/* Photo area */}
      <View style={styles.photoWrap}>
        <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: photoOpacity }]}>
          <Image source={{ uri: photo.url }} style={StyleSheet.absoluteFillObject} contentFit="cover" />
        </Animated.View>
        {/* Dark overlay that fades out as photo "develops" */}
        <Animated.View
          style={[StyleSheet.absoluteFillObject, { backgroundColor: '#080808', opacity: overlayOpacity }]}
          pointerEvents="none"
        />
        {/* Corner accent dots (decorative) */}
        <View style={[styles.corner, { top: 6, left: 6 }]} />
        <View style={[styles.corner, { top: 6, right: 6 }]} />
        <View style={[styles.corner, { bottom: 6, left: 6 }]} />
        <View style={[styles.corner, { bottom: 6, right: 6 }]} />
      </View>

      {/* Bottom strip */}
      <View style={styles.bottomStrip}>
        <View style={styles.stripLeft}>
          <View style={styles.locationBadge}>
            <Feather name="map-pin" size={9} color="#000" />
            <Text style={styles.locationText} numberOfLines={1}>
              {photo.locationName || 'Posizione'}
            </Text>
          </View>
          <Text style={styles.authorText}>{photo.username || 'io'}</Text>
          <Text style={styles.timeText}>{photo.timestamp || 'Adesso'}</Text>
        </View>

        {hasLocation && (
          <View style={styles.miniMap}>
            <MiniMap lat={photo.lat!} lng={photo.lng!} />
          </View>
        )}
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PhotoStoryModal — polaroid card-stack viewer with swipe-to-throw navigation.
// ─────────────────────────────────────────────────────────────────────────────

export const PhotoStoryModal: React.FC<Props> = ({ visible, photos, initialIndex = 0, onClose }) => {
  const [index, setIndex]       = useState(initialIndex);
  const [throwing, setThrowing] = useState(false);

  const backdrop    = useRef(new Animated.Value(0)).current;
  const cardScale   = useRef(new Animated.Value(0.78)).current;
  const cardY       = useRef(new Animated.Value(-height * 0.28)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const throwX      = useRef(new Animated.Value(0)).current;
  const throwY      = useRef(new Animated.Value(0)).current;
  const throwRot    = useRef(new Animated.Value(0)).current;
  const throwAlpha  = useRef(new Animated.Value(1)).current;
  const nextScale   = useRef(new Animated.Value(0.92)).current;

  const resetCard = useCallback(() => {
    cardScale.setValue(0.78);
    cardY.setValue(-height * 0.28);
    cardOpacity.setValue(0);
    throwX.setValue(0);
    throwY.setValue(0);
    throwRot.setValue(0);
    throwAlpha.setValue(1);
    nextScale.setValue(0.92);

    Animated.parallel([
      Animated.timing(backdrop,   { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.spring(cardScale,  { toValue: 1, tension: 60, friction: 9, useNativeDriver: true }),
      Animated.spring(cardY,      { toValue: 0, tension: 60, friction: 9, useNativeDriver: true }),
      Animated.timing(cardOpacity,{ toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (visible) {
      setIndex(initialIndex);
      setThrowing(false);
      resetCard();
    } else {
      backdrop.setValue(0);
    }
  }, [visible]);

  const throwCard = useCallback((dir: 1 | -1) => {
    if (throwing) return;
    setThrowing(true);

    Animated.parallel([
      Animated.timing(throwX,    { toValue: dir * width * 1.4, duration: 320, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      Animated.timing(throwY,    { toValue: 80, duration: 320, useNativeDriver: true }),
      Animated.timing(throwRot,  { toValue: dir * 25, duration: 320, useNativeDriver: true }),
      Animated.timing(throwAlpha,{ toValue: 0, duration: 260, delay: 80, useNativeDriver: true }),
      Animated.spring(nextScale, { toValue: 1, tension: 60, friction: 9, useNativeDriver: true }),
    ]).start(() => {
      const next = index + dir;
      if (next < 0 || next >= photos.length) {
        onClose();
      } else {
        setIndex(next);
        setThrowing(false);
        resetCard();
      }
    });
  }, [throwing, index, photos.length, onClose, resetCard]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dy) < 60,
      onPanResponderMove: (_, g) => {
        throwX.setValue(g.dx);
        throwY.setValue(Math.abs(g.dx) * 0.08);
        throwRot.setValue(g.dx * 0.04);
      },
      onPanResponderRelease: (_, g) => {
        const overThreshold = Math.abs(g.dx) > SWIPE_THRESHOLD;
        const isFlick = Math.abs(g.vx) > 1.2 && Math.abs(g.dx) > 40;

        if (g.dx < 0 && (overThreshold || isFlick)) {
          throwCard(1);
        } else if (g.dx > 0 && (overThreshold || isFlick)) {
          throwCard(-1);
        } else {
          Animated.parallel([
            Animated.spring(throwX,   { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
            Animated.spring(throwY,   { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
            Animated.spring(throwRot, { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
          ]).start();
        }
      },
    })
  ).current;

  if (!visible || photos.length === 0) return null;

  const current = photos[index];
  const nextPhoto = photos[index + 1];

  // Guard: index può essere momentaneamente out-of-bounds durante la transizione di swipe
  if (!current) return null;

  const baseRotation = seededRotation(current.id);

  const throwRotateDeg = throwRot.interpolate({
    inputRange:  [-40, 0, 40],
    outputRange: [`${baseRotation - 40}deg`, `${baseRotation}deg`, `${baseRotation + 40}deg`],
  });

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="none">
      {/* Backdrop */}
      <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#050505', opacity: backdrop }]} />

      {/* Header: counter + close */}
      <View style={styles.header}>
        <View style={styles.counterWrap}>
          <View style={styles.counterDot} />
          <Text style={styles.counterText}>
            {String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
          </Text>
        </View>
        <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={14}>
          <Feather name="x" size={17} color="rgba(255,255,255,0.5)" />
        </Pressable>
      </View>

      {/* Card stack */}
      <View style={styles.stackArea} pointerEvents="box-none">
        {/* Next card peeking from behind */}
        {nextPhoto && (
          <Animated.View
            style={[
              styles.peekCard,
              {
                transform: [
                  { scale: nextScale },
                  { rotate: `${seededRotation(nextPhoto.id) * 0.5}deg` },
                  { translateY: 8 },
                ],
              },
            ]}
          >
            <PolaroidCard photo={nextPhoto} isTop={false} />
          </Animated.View>
        )}

        {/* Active card — draggable */}
        <Animated.View
          style={{
            position: 'absolute',
            alignSelf: 'center',
            transform: [
              { translateX: throwX },
              { translateY: Animated.add(cardY, throwY) },
              { rotate: throwRotateDeg },
              { scale: cardScale },
            ],
            opacity: Animated.multiply(cardOpacity, throwAlpha),
          }}
          {...panResponder.panHandlers}
        >
          <PolaroidCard photo={current} isTop />
        </Animated.View>
      </View>

      {/* Swipe hint */}
      <View style={styles.hint} pointerEvents="none">
        {index > 0                  && <Feather name="chevron-left"  size={16} color="rgba(255,202,40,0.35)" />}
        <Text style={styles.hintText}>
          {photos.length === 1 ? 'Swipe per chiudere' : 'Swipe per sfogliare'}
        </Text>
        {index < photos.length - 1 && <Feather name="chevron-right" size={16} color="rgba(255,202,40,0.35)" />}
      </View>
    </Modal>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Header
  header: {
    position: 'absolute',
    top: 52,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 100,
  },
  counterWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  counterDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FFCA28',
  },
  counterText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 2.5,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Stack area
  stackArea: {
    ...StyleSheet.absoluteFillObject,
    top: 80,
    bottom: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peekCard: {
    position: 'absolute',
    alignSelf: 'center',
    opacity: 0.55,
  },

  // Polaroid card
  polaroid: {
    width: CARD_W,
    height: CARD_H,
    backgroundColor: '#0E0E0E',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,202,40,0.18)',
    overflow: 'hidden',
    paddingTop: 14,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.9,
    shadowRadius: 40,
    elevation: 30,
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#FFCA28',
  },
  photoWrap: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    backgroundColor: '#111',
    overflow: 'hidden',
    borderRadius: 2,
  },
  corner: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 1,
    backgroundColor: 'rgba(255,202,40,0.12)',
  },

  // Bottom strip (polaroid text area)
  bottomStrip: {
    height: STRIP_H,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 10,
    gap: 10,
  },
  stripLeft: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFCA28',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  locationText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 8,
    color: '#000',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    maxWidth: 100,
  },
  authorText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 17,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  timeText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 0.3,
  },
  miniMap: {
    width: MAP_W,
    height: MAP_H,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,202,40,0.22)',
    backgroundColor: '#111',
  },

  // Swipe hint
  hint: {
    position: 'absolute',
    bottom: 28,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  hintText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 11,
    color: 'rgba(255,255,255,0.2)',
    letterSpacing: 0.5,
  },
});

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
