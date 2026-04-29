import React, { memo } from 'react';

import MapLibreComponent from './MapLibreComponent';

export interface MapComponentProps {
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

function MapComponent(props: MapComponentProps) {
  return (
    <MapLibreComponent {...props} />
  );
}

export default memo(MapComponent);


