import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useUser } from '../context/UserContext';
import MapComponent from './MapComponent';
import { SHARED_ACTIVITIES } from '../data/sharedData';
import { usePathname } from 'expo-router';

export const BackgroundEnvironment = ({ children }: { children: React.ReactNode }) => {
  const { userData, selectedActivityId, setSelectedActivityId } = useUser();
  const pathname = usePathname();

  // Filter markers once per route change
  const markers = useMemo(() => {
    let filtered = [];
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
            initialRegion={INITIAL_REGION}
          markers={markers}
          onMarkerPress={(id) => setSelectedActivityId(id)}
          selectedMarkerId={selectedActivityId}
          theme={userData.theme}
        />
      </View>
      )}

      {/* Overlays (Pages) */}
      <View style={styles.content} pointerEvents="box-none">
        {children}
      </View>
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
  mapWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    backgroundColor: '#1a1a1a',
  },
  content: {
    flex: 1,
    zIndex: 1,
  }
});
