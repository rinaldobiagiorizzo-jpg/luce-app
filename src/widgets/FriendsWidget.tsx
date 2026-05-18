/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 */
import React from 'react';
import {
  FlexWidget,
  TextWidget,
} from 'react-native-android-widget';

export function FriendsWidget() {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#111111',
        borderRadius: 20,
        padding: 12,
      }}
    >
      <TextWidget
        text="AMICI"
        style={{
          fontSize: 10,
          fontFamily: 'Manrope_800ExtraBold',
          color: '#FFCA28',
          letterSpacing: 1,
          marginBottom: 6,
        }}
      />
      <FlexWidget 
        style={{ 
          width: 40, 
          height: 40, 
          borderRadius: 20, 
          backgroundColor: '#333', 
          marginBottom: 8,
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <TextWidget text="+" style={{ color: '#FFF', fontSize: 20 }} />
      </FlexWidget>
      <TextWidget
        text="3 Amici attivi"
        style={{
          fontSize: 11,
          fontFamily: 'Manrope_600SemiBold',
          color: '#FFFFFF',
        }}
      />
      <TextWidget
        text="vicino a te"
        style={{
          fontSize: 9,
          fontFamily: 'Manrope_500Medium',
          color: '#ffffff66',
        }}
      />
    </FlexWidget>
  );
}
