/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 */
import React from 'react';
import {
  FlexWidget,
  TextWidget,
} from 'react-native-android-widget';

export function MapWidget() {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        backgroundColor: '#111111',
        borderRadius: 24,
        padding: 16,
      }}
    >
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <TextWidget
          text="MAPPA"
          style={{
            fontSize: 12,
            fontFamily: 'Manrope_800ExtraBold',
            color: '#FFCA28',
            letterSpacing: 2,
          }}
        />
      </FlexWidget>
      
      <FlexWidget 
        style={{ 
          flex: 1, 
          backgroundColor: '#1A1A1A', 
          borderRadius: 16, 
          justifyContent: 'center', 
          alignItems: 'center',
          borderWidth: 1,
          borderColor: '#ffffff0d'
        }}
      >
        <TextWidget
          text="Sei a Roma, IT"
          style={{
            fontSize: 14,
            fontFamily: 'Manrope_700Bold',
            color: '#FFFFFF',
          }}
        />
        <TextWidget
          text="12 locali aperti ora"
          style={{
            fontSize: 11,
            fontFamily: 'Manrope_500Medium',
            color: '#ffffff80',
            marginTop: 4,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
