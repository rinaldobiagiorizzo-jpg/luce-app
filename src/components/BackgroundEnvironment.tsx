/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { usePathname } from 'expo-router';
import { useUser } from '../context/UserContext';
import MapComponent from './MapComponent';
import { PhotoStoryModal } from './PhotoStoryModal';
import type { Photo } from './PhotoStoryModal';
import { SHARED_ACTIVITIES } from '../data/sharedData';
import { spacing } from '../theme/spacing';
import ReanimatedLib, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';

// ─────────────────────────────────────────────────────────────────────────────
// Seed data — placeholder stories until real photos are captured
// ─────────────────────────────────────────────────────────────────────────────

const SEED_STORIES: Photo[] = [
  { id: 'ph1', lat: 41.8986, lng: 12.4769, url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&h=800&fit=crop', username: 'alessandro_99', locationName: 'Pantheon',         timestamp: '1h fa' },
  { id: 'ph4', lat: 41.8954, lng: 12.4754, url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=800&fit=crop', username: 'sara_v',        locationName: "Campo de' Fiori", timestamp: '12h fa' },
];

// Rome fallback for initial map region
const ROME = { latitude: 41.9028, longitude: 12.4964, latitudeDelta: 0.05, longitudeDelta: 0.05 };

// Distance threshold for grouping nearby photos (metres)
const PHOTO_GROUP_RADIUS = 150;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Returns all photos within PHOTO_GROUP_RADIUS metres of a given photo. */
function groupByProximity(photos: Photo[], anchor: Photo): Photo[] {
  return photos.filter(p => {
    const dLat = ((p.lat ?? 0) - (anchor.lat ?? 0)) * 111_000;
    const dLng = ((p.lng ?? 0) - (anchor.lng ?? 0)) * 111_000 * Math.cos((anchor.lat ?? 0) * (Math.PI / 180));
    return Math.sqrt(dLat ** 2 + dLng ** 2) < PHOTO_GROUP_RADIUS;
  });
}

/** Maps Activity type string to route-visible types for the current tab. */
const ROUTE_TYPES: Record<string, string[]> = {
  '/':        ['FOOD', 'NIGHTLIFE'],
  '/cultura': ['CULTURE'],
  '/utilita': ['SERVICES'],
};

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export const BackgroundEnvironment = ({ children }: { children: React.ReactNode }) => {
  const { userData, selectedActivityId, setSelectedActivityId, isCameraOpen, setIsCameraOpen, isHubOpen } = useUser();
  const pathname = usePathname();

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0)).current;

  const [stories, setStories]               = useState<Photo[]>(SEED_STORIES);
  const [userLocation, setUserLocation]     = useState<{ latitude: number; longitude: number } | null>(null);
  const [locateMeTrigger, setLocateMeTrigger] = useState(0);
  const [mapMode, setMapMode]               = useState<'2D' | '3D'>('3D');
  const [selectedPhotoId, setSelectedPhotoId]   = useState<string | null>(null);
  const [locationStories, setLocationStories]   = useState<Photo[]>([]);

  // ── Location ──────────────────────────────────────────────────────────────
  const fetchLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    try {
      const loc = await Location.getCurrentPositionAsync({});
      setUserLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      setLocateMeTrigger(n => n + 1);
    } catch (err) {
      console.warn('[Location]', err);
    }
  }, []);

  // Continuous GPS tracking (moment by moment)
  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      try {
        // Initial position
        const loc = await Location.getCurrentPositionAsync({});
        setUserLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });

        // Start watching position continuously
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.LocationAccuracy.Highest, // Highest accuracy for real-time tracking
            timeInterval: 1000, // Update at least every second
            distanceInterval: 1, // Update every 1 meter of movement
          },
          (newLocation) => {
            setUserLocation({
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            });
          }
        );
      } catch (err) {
        console.warn('[Location Watch]', err);
      }
    })();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  // ── FAB visibility: slide down when sheet is open ─────────────────────────
  const fabTranslateY = useSharedValue(0);
  useEffect(() => {
    fabTranslateY.value = withTiming(isHubOpen ? 120 : 0, {
      duration: 320,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  }, [isHubOpen, fabTranslateY]);

  const fabAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: fabTranslateY.value }],
    opacity: 1 - fabTranslateY.value / 120,
  }));

  // ── Camera ────────────────────────────────────────────────────────────────
  const handleCapture = useCallback(async () => {
    if (!cameraRef.current) return;

    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();

    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: false });
      const lat = userLocation?.latitude ?? 41.9028;
      const lng = userLocation?.longitude ?? 12.4964;
      const newStory: Photo = {
        id: `story_${Date.now()}`,
        lat: lat + (Math.random() * 0.002 - 0.001),
        lng: lng + (Math.random() * 0.002 - 0.001),
        url: photo?.uri ?? userData.avatar ?? 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600',
        username: userData.name ?? 'Io',
        locationName: 'La mia Posizione',
        timestamp: 'Ora',
      };
      setStories(prev => [...prev, newStory]);
      setTimeout(() => setIsCameraOpen(false), 300);
    } catch (err) {
      console.warn('[Camera capture]', err);
      setIsCameraOpen(false);
    }
  }, [flashAnim, userLocation, userData, setIsCameraOpen]);

  // ── 3D toggle ─────────────────────────────────────────────────────────────
  const toggle3D = useCallback(() => {
    setMapMode(prev => {
      const next = prev === '2D' ? '3D' : '2D';
      if (next === '3D') {
        Animated.loop(
          Animated.sequence([
            Animated.timing(glowAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.timing(glowAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
          ])
        ).start();
      } else {
        glowAnim.stopAnimation();
      }
      return next;
    });
  }, [glowAnim]);

  // ── Markers (filtered per route) ──────────────────────────────────────────
  const markers = useMemo(() => {
    const path  = pathname.endsWith('/') && pathname !== '/' ? pathname.slice(0, -1) : pathname;
    const types = ROUTE_TYPES[path] ?? [];
    return SHARED_ACTIVITIES
      .filter(a => types.includes(a.type))
      .map(a => ({
        id: a.id,
        lat: a.lat,
        lng: a.lng,
        color: a.color,
        title: a.title,
        type: a.type,
        coverImg: a.coverImg,
        popularity: parseInt(String(a.participants).replace(/\D/g, ''), 10) || 5,
      }));
  }, [pathname]);

  // ── Photo press — group nearby, open viewer ───────────────────────────────
  const handlePhotoPress = useCallback((id: string) => {
    const anchor = stories.find(p => p.id === id);
    if (!anchor) return;
    const group = groupByProximity(stories, anchor);
    setLocationStories(group.length > 0 ? group : [anchor]);
    setSelectedPhotoId(id);
  }, [stories]);

  const handleStoryClose = useCallback(() => {
    setSelectedPhotoId(null);
    setLocationStories([]);
  }, []);

  // ── Derived values ────────────────────────────────────────────────────────
  const showMap      = pathname !== '/onboarding';
  const showControls = ![ '/login', '/profilo', '/share', '/onboarding'].includes(pathname) && !pathname.startsWith('/activity');
  const initialRegion = userLocation
    ? { ...ROME, latitude: userLocation.latitude, longitude: userLocation.longitude }
    : ROME;

  const storyIndex = Math.max(0, locationStories.findIndex(p => p.id === selectedPhotoId));

  return (
    <View style={styles.container}>
      {/* Map (hidden on onboarding) */}
      {showMap && (
        <View style={styles.mapWrapper}>
          <MapComponent
            initialRegion={initialRegion}
            markers={markers}
            selectedMarkerId={selectedActivityId}
            onMarkerPress={setSelectedActivityId}
            theme={userData.theme}
            userLocation={userLocation}
            locateMeTrigger={locateMeTrigger}
            mapMode={mapMode}
            photos={stories}
            onPhotoPress={handlePhotoPress}
          />
        </View>
      )}

      {/* Page content */}
      <View style={styles.content} pointerEvents="box-none">
        {children}

        {/* Floating controls: + story, GPS locate */}
        {showControls && (
          <ReanimatedLib.View style={[styles.controlsOverlay, fabAnimStyle]} pointerEvents="box-none">
            <Pressable style={styles.storyBtn} onPress={() => setIsCameraOpen(true)}>
              <BlurView intensity={80} tint="light" style={styles.storyBlur}>
                <Feather name="plus" size={24} color="#FFF" />
              </BlurView>
            </Pressable>

            <Pressable style={styles.locateBtn} onPress={fetchLocation}>
              <BlurView intensity={70} tint="dark" style={styles.locateBlur}>
                <Feather name="navigation" size={20} color="#FFF" />
              </BlurView>
            </Pressable>
          </ReanimatedLib.View>
        )}
      </View>

      {/* Polaroid photo viewer */}
      <PhotoStoryModal
        visible={!!selectedPhotoId}
        photos={locationStories.length > 0 ? locationStories : stories}
        initialIndex={storyIndex}
        onClose={handleStoryClose}
      />

      {/* Camera overlay */}
      {isCameraOpen && (
        <Animated.View style={[StyleSheet.absoluteFillObject, styles.cameraOverlay]}>
          {!permission ? (
            <View style={StyleSheet.absoluteFillObject} />
          ) : !permission.granted ? (
            <View style={styles.permissionScreen}>
              <Pressable style={styles.closeCameraBtn} onPress={() => setIsCameraOpen(false)}>
                <Feather name="x" size={24} color="#FFF" />
              </Pressable>
              <Feather name="camera-off" size={48} color="rgba(255,255,255,0.3)" style={{ marginBottom: 20 }} />
              <Text style={styles.permissionText}>Abbiamo bisogno del permesso per usare la fotocamera.</Text>
              <Pressable onPress={requestPermission} style={styles.permissionBtn}>
                <Text style={styles.permissionBtnText}>Concedi Permesso</Text>
              </Pressable>
            </View>
          ) : (
            <CameraView style={StyleSheet.absoluteFillObject} facing="back" ref={cameraRef}>
              <Pressable style={styles.closeCameraBtn} onPress={() => setIsCameraOpen(false)}>
                <Feather name="x" size={24} color="#FFF" />
              </Pressable>
              <View style={styles.cameraFrame} />
              <Pressable style={styles.captureBtn} onPress={handleCapture}>
                <View style={styles.captureBtnInner} />
              </Pressable>
            </CameraView>
          )}
          {/* Flash overlay */}
          <Animated.View
            style={[StyleSheet.absoluteFillObject, { backgroundColor: '#FFF', opacity: flashAnim }]}
            pointerEvents="none"
          />
        </Animated.View>
      )}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  mapWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    backgroundColor: '#1a1a1a',
  },
  content: {
    flex: 1,
    zIndex: 1,
  },

  // Floating map controls
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'box-none',
    zIndex: 99999,
  },
  storyBtn: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 210,
    zIndex: 999,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#FFCA28',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 8,
  },
  storyBlur: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,202,40,0.9)',
    borderWidth: 1,
    borderColor: '#FFF',
  },
  locateBtn: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 140,
    zIndex: 999,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  locateBlur: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20,20,25,0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },

  // Camera
  cameraOverlay: {
    zIndex: 9999,
    backgroundColor: '#000',
  },
  permissionScreen: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  permissionText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 18,
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 30,
  },
  permissionBtn: {
    backgroundColor: '#FFCA28',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
  },
  permissionBtnText: {
    fontFamily: 'Manrope_800ExtraBold',
    color: '#000',
    fontSize: 16,
  },
  closeCameraBtn: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
    padding: 10,
  },
  cameraFrame: {
    flex: 1,
  },
  captureBtn: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureBtnInner: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#FFF',
  },
});
