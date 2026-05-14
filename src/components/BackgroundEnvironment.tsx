/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { useMemo, useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, Pressable, Text, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useUser } from '../context/UserContext';
import MapComponent from './MapComponent';
import { SHARED_ACTIVITIES } from '../data/sharedData';
import { usePathname } from 'expo-router';
import { spacing } from '../theme/spacing';
import { PhotoStoryModal } from './PhotoStoryModal';

const MOCK_PHOTOS = [
  { id: 'ph1', lat: 41.8986, lng: 12.4769, url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&h=800&fit=crop', count: 3, username: 'alessandro_99', locationName: 'Pantheon', timestamp: '1h fa' },
  { id: 'ph2', lat: 41.8902, lng: 12.4922, url: 'https://images.unsplash.com/photo-1552432552-06c31dd14f17?w=600&h=800&fit=crop', count: 12, username: 'giulia_roma', locationName: 'Colosseo', timestamp: '3h fa' },
  { id: 'ph3', lat: 41.9009, lng: 12.4833, url: 'https://images.unsplash.com/photo-1528650638522-83b6cb4bc176?w=600&h=800&fit=crop', count: 5, username: 'marco.foto', locationName: 'Fontana di Trevi', timestamp: '5h fa' },
  { id: 'ph4', lat: 41.8954, lng: 12.4754, url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=800&fit=crop', count: 1, username: 'sara_v', locationName: 'Campo de\' Fiori', timestamp: '12h fa' },
];

export const BackgroundEnvironment = ({ children }: { children: React.ReactNode }) => {
  const { userData, selectedActivityId, setSelectedActivityId } = useUser();
  const pathname = usePathname();
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number, longitude: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locateMeTrigger, setLocateMeTrigger] = useState(0);
  const [mapMode, setMapMode] = useState<'2D' | '3D'>('2D');
  const glowAnim = React.useRef(new Animated.Value(0)).current;

  const toggle3D = useCallback(() => {
    setMapMode(prev => {
      const next = prev === '2D' ? '3D' : '2D';
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      ).start();
      if (next === '2D') glowAnim.stopAnimation();
      return next;
    });
  }, [glowAnim]);

  const fetchLocation = useCallback(async () => {
    setIsLocating(true);
    
    // Timeout promise for simulators that hang on GPS requests
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Location fetch timeout')), 4000)
    );
    
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') throw new Error('Permission denied');
      
      const location = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        timeoutPromise
      ]) as Location.LocationObject;

      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setLocateMeTrigger(prev => prev + 1);
    } catch (err) {
      console.warn("Location error:", err);
      // Fallback location if error
      setUserLocation({ latitude: 41.8902, longitude: 12.4922 });
      setLocateMeTrigger(prev => prev + 1);
    } finally {
      setIsLocating(false);
    }
  }, []);

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  // Filter markers once per route change
  const markers = useMemo(() => {
    let filtered: typeof SHARED_ACTIVITIES = [];
    // Normalize pathname
    const normalizedPath = pathname.endsWith('/') && pathname !== '/' ? pathname.slice(0, -1) : pathname;

    if (normalizedPath === '/') {
      filtered = SHARED_ACTIVITIES.filter(a => ['FOOD', 'NIGHTLIFE'].includes(a.type));
    } else if (normalizedPath === '/cultura') {
      filtered = SHARED_ACTIVITIES.filter(a => a.type === 'CULTURE');
    } else if (normalizedPath === '/utilita') {
      filtered = SHARED_ACTIVITIES.filter(a => a.type === 'SERVICES');
    }

    return filtered.map(a => {
      // Parse participants to get a numeric popularity score (default to 5 if parsing fails)
      const parsedPopularity = parseInt(String(a.participants).replace(/[^0-9]/g, ''), 10);
      const popularity = isNaN(parsedPopularity) ? 5 : parsedPopularity;
      return {
        id: a.id, lat: a.lat, lng: a.lng, color: a.color, title: a.title, type: a.type, popularity
      };
    });
  }, [pathname]);

  const INITIAL_REGION = {
    latitude: 41.9028,
    longitude: 12.4964,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View style={styles.container}>
      {/* Conditionally render MapComponent to save resources and hide it during onboarding */}
      {pathname !== '/onboarding' && (
        <View style={styles.mapWrapper}>
          <MapComponent
            initialRegion={userLocation ? { ...INITIAL_REGION, latitude: userLocation.latitude, longitude: userLocation.longitude } : INITIAL_REGION}
            markers={markers}
            onMarkerPress={(id) => setSelectedActivityId(id)}
            selectedMarkerId={selectedActivityId}
            theme={userData.theme}
            userLocation={userLocation}
            locateMeTrigger={locateMeTrigger}
            mapMode={mapMode}
            photos={MOCK_PHOTOS}
            onPhotoPress={(id) => setSelectedPhotoId(id)}
          />
        </View>
      )}

      {/* Overlays (Pages) */}
      <View style={styles.content} pointerEvents="box-none">
        {/* Floating Map Controls */}
        {pathname !== '/onboarding' && pathname !== '/login' && pathname !== '/profilo' && pathname !== '/share' && (
          <View style={styles.controlsOverlay} pointerEvents="box-none">
            <Pressable 
              style={styles.locateBtn} 
              onPress={fetchLocation}
            >
              <BlurView intensity={70} tint="dark" style={styles.locateBlur}>
                <Feather name="navigation" size={20} color="#FFF" />
              </BlurView>
            </Pressable>
          </View>
        )}
        
        {children}
      </View>

      <PhotoStoryModal 
        visible={!!selectedPhotoId} 
        photos={MOCK_PHOTOS} 
        initialIndex={Math.max(0, MOCK_PHOTOS.findIndex(p => p.id === selectedPhotoId))}
        onClose={() => setSelectedPhotoId(null)} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'box-none',
    zIndex: 999,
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
  arBtn: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 280, // 60px above the locate button
    zIndex: 999,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#FFCA28',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  locateBlur: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20, 20, 25, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  arBtnActive: {
    backgroundColor: '#FFCA28',
    borderColor: '#FFCA28',
  },
  arLabel: {
    color: '#FFCA28',
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginTop: 1,
  },
});

