/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Asset } from 'expo-asset';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

export interface MapLibreComponentProps {
  initialRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  markers: { id: string; lat: number; lng: number; color: string; title: string; type?: string; popularity?: number }[];
  selectedMarkerId: string | null;
  onMarkerPress: (id: string) => void;
  userLocation?: { latitude: number; longitude: number } | null;
  mapMode?: '2D' | '3D';
  locateMeTrigger?: number;
  theme?: string;
  photos?: { id: string; lat: number; lng: number; url: string; count?: number }[];
  onPhotoPress?: (id: string) => void;
}

const MapLibreComponent = ({
  initialRegion, markers, selectedMarkerId, onMarkerPress,
  userLocation, mapMode, locateMeTrigger, theme, photos, onPhotoPress
}: MapLibreComponentProps) => {
  const webViewRef = useRef<WebView>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const mapLoadedRef = useRef(false);
  const [mapUri, setMapUri] = useState<string | null>(null);

  // Resolve the map.html asset URI for native platforms
  useEffect(() => {
    if (Platform.OS !== 'web') {
      (async () => {
        try {
          const asset = Asset.fromModule(require('../../public/map.html'));
          await asset.downloadAsync();
          if (asset.localUri) {
            setMapUri(asset.localUri);
          }
        } catch {
          // Fallback: try metro bundler on the same host
          const Constants = require('expo-constants').default;
          const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost || '';
          const host = debuggerHost.split(':')[0] || 'localhost';
          const port = debuggerHost.split(':')[1] || '8081';
          setMapUri(`http://${host}:${port}/map.html`);
        }
      })();
    }
  }, []);

  const sendToWebView = useCallback((msg: any) => {
    if (Platform.OS === 'web') {
      const iframe = document.querySelector('iframe');
      if (iframe?.contentWindow) {
        iframe.contentWindow.postMessage(JSON.stringify(msg), '*');
      }
    } else {
      if (webViewRef.current) {
        webViewRef.current.postMessage(JSON.stringify(msg));
      }
    }
  }, []);

  const handleMessageData = useCallback((dataStr: string) => {
    try {
      const data = JSON.parse(dataStr);
      if (data.type === 'MARKER_CLICK') {
        if (data.id && onMarkerPress) onMarkerPress(data.id);
      } else if (data.type === 'PHOTO_CLICK') {
        if (data.id && onPhotoPress) onPhotoPress(data.id);
      } else if (data.type === 'MAP_LOADED') {
        mapLoadedRef.current = true;
        setTimeout(() => sendToWebView({ type: 'UPDATE_MARKERS', markers }), 50);
        setTimeout(() => { if (photos) sendToWebView({ type: 'UPDATE_PHOTOS', photos }) }, 100);
        setTimeout(() => { if (userLocation) sendToWebView({ type: 'UPDATE_USER_LOCATION', location: userLocation }) }, 150);
        setTimeout(() => { if (theme) sendToWebView({ type: 'SET_THEME', theme }) }, 200);
      }
    } catch (e) { }
  }, [onMarkerPress, onPhotoPress, markers, photos, userLocation, theme, sendToWebView]);

  const onMessage = useCallback((event: any) => {
    if (event?.nativeEvent?.data) {
      handleMessageData(event.nativeEvent.data);
    }
  }, [handleMessageData]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const handleWebMessage = (event: MessageEvent) => {
        if (typeof event.data === 'string') {
          handleMessageData(event.data);
        }
      };
      window.addEventListener('message', handleWebMessage);
      return () => window.removeEventListener('message', handleWebMessage);
    }
  }, [handleMessageData]);

  useEffect(() => {
    if (mapLoadedRef.current) sendToWebView({ type: 'UPDATE_MARKERS', markers });
  }, [markers, sendToWebView]);

  useEffect(() => {
    if (mapLoadedRef.current && photos) sendToWebView({ type: 'UPDATE_PHOTOS', photos });
  }, [photos, sendToWebView]);

  useEffect(() => {
    if (userLocation && mapLoadedRef.current) sendToWebView({ type: 'UPDATE_USER_LOCATION', location: userLocation });
  }, [userLocation, sendToWebView]);

  useEffect(() => {
    if (mapMode) sendToWebView({ type: 'SET_3D_MODE', mode: mapMode });
  }, [mapMode, sendToWebView]);

  useEffect(() => {
    if (locateMeTrigger && locateMeTrigger > 0) {
      sendToWebView({ type: 'LOCATE_USER' });
    }
  }, [locateMeTrigger, sendToWebView]);

  useEffect(() => {
    if (mapLoadedRef.current && theme) {
      sendToWebView({ type: 'SET_THEME', theme });
    }
  }, [theme, sendToWebView]);

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <iframe
          id="map-iframe"
          ref={iframeRef as any}
          src="/map.html"
          style={{ width: '100%', height: '100%', border: 'none' }}
          allow="geolocation; device-orientation"
        />
      ) : mapUri ? (
        <WebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ uri: mapUri }}
          style={styles.webview}
          onMessage={onMessage}
          scrollEnabled={false}
          domStorageEnabled={true}
          javaScriptEnabled={true}
          allowFileAccess={true}
          mixedContentMode="always"
          androidLayerType="hardware"
        />
      ) : (
        <View style={styles.container} />
      )}
    </View>
  );
};

export default memo(MapLibreComponent);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  webview: { flex: 1, backgroundColor: 'transparent', opacity: 0.99 },
});

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
