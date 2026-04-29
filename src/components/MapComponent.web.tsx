import React, { useRef, useEffect, memo } from 'react';
import { StyleSheet, View } from 'react-native';

export interface MapComponentProps {
  initialRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  markers: { id: string; lat: number; lng: number; color: string; title: string; type?: string; popularity?: number }[];
  selectedMarkerId: string | null;
  onMarkerPress: (id: string) => void;
  theme: 'DARK' | 'LIGHT';
}

const MapComponent = ({ initialRegion, markers, selectedMarkerId, onMarkerPress, theme }: MapComponentProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <script src="https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js"></script>
  <link href="https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css" rel="stylesheet" />
  <style>
    body { margin: 0; padding: 0; background: ${theme === 'LIGHT' ? '#E0E0E0' : '#000'}; }
    #map { position: absolute; top: 0; bottom: 0; width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = new maplibregl.Map({
      container: 'map',
      center: [${initialRegion?.longitude || 12.4964}, ${initialRegion?.latitude || 41.9028}],
      zoom: 13,
      pitch: 45,
      antialias: true,
      style: '${theme === 'LIGHT' ? 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json' : 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'}'
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    let isLoaded = false;
    let pendingMarkers = [];
    let currentMarkersData = [];

    map.on('load', () => {
      isLoaded = true;
      
      map.addSource('activities-source', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });

      map.addLayer({
        id: 'activities-halo-layer',
        type: 'circle',
        source: 'activities-source',
        paint: {
          'circle-radius': ['+', 15, ['*', ['get', 'popularity'], 0.15]],
          'circle-color': ['get', 'color'],
          'circle-blur': 0.8,
          'circle-opacity': 0.6,
          'circle-pitch-alignment': 'map',
          'circle-pitch-scale': 'map'
        }
      });

      map.addLayer({
        id: 'activities-core-layer',
        type: 'circle',
        source: 'activities-source',
        paint: {
          'circle-radius': 8,
          'circle-color': ['get', 'color'],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF',
          'circle-pitch-alignment': 'map',
          'circle-pitch-scale': 'map'
        }
      });

      map.on('click', 'activities-core-layer', (e) => {
        if (e.features.length > 0) {
          const id = e.features[0].properties.id;
          window.parent.postMessage(JSON.stringify({ type: 'MARKER_PRESS', id }), '*');
        }
      });

      map.on('mouseenter', 'activities-core-layer', () => {
        map.getCanvas().style.cursor = 'pointer';
      });

      map.on('mouseleave', 'activities-core-layer', () => {
        map.getCanvas().style.cursor = '';
      });

      if (pendingMarkers.length > 0) {
        updateMarkers(pendingMarkers);
        pendingMarkers = [];
      }
    });

    function updateMarkers(markersData) {
      currentMarkersData = markersData;
      if (!isLoaded) {
        pendingMarkers = markersData;
        return;
      }
      
      const features = markersData.map(m => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
        properties: { ...m }
      }));
      
      map.getSource('activities-source').setData({
        type: 'FeatureCollection',
        features
      });
    }

    function flyToMarker(id) {
      const marker = currentMarkersData.find(m => m.id === id);
      if (marker) {
        map.flyTo({
          center: [marker.lng, marker.lat - 0.002],
          zoom: 16,
          pitch: 50,
          essential: true,
          duration: 1500
        });
      }
    }

    window.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'UPDATE_MARKERS') {
          updateMarkers(data.markers);
        } else if (data.type === 'SELECT_MARKER') {
          flyToMarker(data.id);
        } else if (data.type === 'UPDATE_THEME') {
          map.setStyle(data.theme === 'LIGHT' ? 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json' : 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json');
          document.body.style.background = data.theme === 'LIGHT' ? '#E0E0E0' : '#000';
        }
      } catch {
        console.error("Error parsing message");
      }
    });

    map.on('load', () => {
       isLoaded = true;
       window.parent.postMessage(JSON.stringify({ type: 'MAP_LOADED' }), '*');
       if (pendingMarkers) {
         updateMarkers(pendingMarkers);
       }
    });
  </script>
</body>
</html>
  `;

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(JSON.stringify({ type: 'UPDATE_MARKERS', markers }), '*');
    }
  }, [markers]);

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(JSON.stringify({ type: 'UPDATE_THEME', theme }), '*');
    }
  }, [theme]);

  useEffect(() => {
    if (selectedMarkerId && iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(JSON.stringify({ type: 'SELECT_MARKER', id: selectedMarkerId }), '*');
    }
  }, [selectedMarkerId]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'MARKER_PRESS') {
          if (onMarkerPress) onMarkerPress(data.id);
        } else if (data.type === 'MAP_LOADED') {
          if (iframeRef.current && iframeRef.current.contentWindow) {
             iframeRef.current.contentWindow.postMessage(JSON.stringify({ type: 'UPDATE_MARKERS', markers }), '*');
          }
        }
      } catch {
        // Ignore non-JSON messages or messages not meant for us
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onMarkerPress, markers]);

  return (
    <View style={styles.container}>
      <iframe
        ref={iframeRef}
        srcDoc={htmlContent}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100%',
          border: 'none',
        } as any}
      />
    </View>
  );
};

export default memo(MapComponent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
    width: '100%',
    height: '100%',
  },
});
