/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 */
import React from 'react';
import {
  FlexWidget,
  TextWidget,
} from 'react-native-android-widget';

export function VenuesWidget() {
  const venues = [
    { name: 'MAXXI Museum', type: 'Cultura' },
    { name: 'Teatro India', type: 'Teatro' },
    { name: 'Circolo degli Illuminati', type: 'Club' },
  ];

  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        backgroundColor: '#0A0A0A',
        borderRadius: 24,
        padding: 16,
      }}
    >
      <TextWidget
        text="CONSIGLIATI"
        style={{
          fontSize: 10,
          fontFamily: 'Manrope_800ExtraBold',
          color: '#FFCA28',
          letterSpacing: 1.5,
          marginBottom: 12,
        }}
      />
      
      {venues.map((v, i) => (
        <FlexWidget 
          key={i}
          style={{ 
            marginBottom: 10, 
            paddingBottom: 10, 
            borderBottomWidth: i < venues.length - 1 ? 1 : 0,
            borderBottomColor: '#ffffff0d'
          }}
        >
          <TextWidget
            text={v.name}
            style={{
              fontSize: 13,
              fontFamily: 'Manrope_700Bold',
              color: '#FFFFFF',
            }}
          />
          <TextWidget
            text={v.type}
            style={{
              fontSize: 10,
              fontFamily: 'Manrope_500Medium',
              color: '#ffffff66',
            }}
          />
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}
