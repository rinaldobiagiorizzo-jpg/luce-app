import React, { useRef, useEffect, memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

export interface MapLibreComponentProps {
  initialRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  markers: { id: string; lat: number; lng: number; color: string; title: string; type?: string }[];
  selectedMarkerId: string | null;
  onMarkerPress: (id: string) => void;
}

const MapLibreComponent = ({ initialRegion, markers, selectedMarkerId, onMarkerPress }: MapLibreComponentProps) => {
  const webViewRef = useRef<WebView>(null);

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <script src="https://unpkg.com/maplibre-gl@5.21.1/dist/maplibre-gl.js"></script>
  <link href="https://unpkg.com/maplibre-gl@5.21.1/dist/maplibre-gl.css" rel="stylesheet" />
  <style>
    body { margin: 0; padding: 0; background: #000; }
    #map { position: absolute; top: 0; bottom: 0; width: 100%; height: 100%; }
    .marker {
      cursor: pointer;
      display: block;
      transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .marker:hover {
      transform: scale(1.3);
    }
    .marker:active {
      transform: scale(0.9);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = new maplibregl.Map({
      container: 'map',
      center: [${initialRegion.longitude}, ${initialRegion.latitude}],
      zoom: 13,
      pitch: 45,
      antialias: true,
      style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    const markersMap = new Map();
    let isLoaded = false;
    let pendingMarkers = null;

    function updateMarkers(markersData) {
      if (!isLoaded) {
        pendingMarkers = markersData;
        return;
      }
      const newIds = new Set(markersData.map(m => m.id));
      for (const [id, markerObj] of markersMap.entries()) {
        if (!newIds.has(id)) {
          markerObj.remove();
          markersMap.delete(id);
        }
      }

      markersData.forEach(m => {
        if (!markersMap.has(m.id)) {
          const el = document.createElement('div');
          el.className = 'marker';
          el.style.backgroundColor = m.color;
          el.style.width = '16px';
          el.style.height = '16px';
          el.style.borderRadius = '50%';
          el.style.border = '2px solid white';
          el.style.boxShadow = '0 0 15px ' + m.color + '80';
          
          const marker = new maplibregl.Marker({ element: el })
            .setLngLat([m.lng, m.lat])
            .addTo(map);
          
          el.addEventListener('click', () => {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'MARKER_PRESS', id: m.id }));
            }
          });
          
          markersMap.set(m.id, marker);
        }
      });
    }

    function flyToMarker(id) {
      const marker = markersMap.get(id);
      if (marker) {
        const lngLat = marker.getLngLat();
        map.flyTo({
          center: [lngLat.lng, lngLat.lat - 0.002],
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
        }
      } catch (e) {
        console.error("Error parsing message", e);
      }
    });

    map.on('load', () => {
       isLoaded = true;
       if (window.ReactNativeWebView) {
         window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'MAP_LOADED' }));
       }
       if (pendingMarkers) {
         updateMarkers(pendingMarkers);
       }
    });
  </script>
</body>
</html>
  `;

  useEffect(() => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'UPDATE_MARKERS', markers }));
    }
  }, [markers]);

  useEffect(() => {
    if (selectedMarkerId && webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'SELECT_MARKER', id: selectedMarkerId }));
    }
  }, [selectedMarkerId]);

  const onMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'MARKER_PRESS') {
        onMarkerPress(data.id);
      } else if (data.type === 'MAP_LOADED') {
        webViewRef.current?.postMessage(JSON.stringify({ type: 'UPDATE_MARKERS', markers }));
      }
    } catch (e) {
      console.warn("WebView message error:", e);
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: htmlContent }}
        style={styles.webview}
        onMessage={onMessage}
        scrollEnabled={false}
        domStorageEnabled={true}
        javaScriptEnabled={true}
      />
    </View>
  );
};

export default memo(MapLibreComponent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f3f3',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
