/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { memo } from 'react';

import MapLibreComponent from './MapLibreComponent';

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
  theme?: string;
  userLocation?: { latitude: number; longitude: number } | null;
  locateMeTrigger?: number;
  mapMode?: '2D' | '3D';
  photos?: { id: string; lat: number; lng: number; url: string; count?: number }[];
  onPhotoPress?: (id: string) => void;
}

function MapComponent(props: MapComponentProps) {
  return (
    <MapLibreComponent {...props} />
  );
}

export default memo(MapComponent);
