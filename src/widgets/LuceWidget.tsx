/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 *
 * LuceWidget — Android home-screen widget (2×2 compact).
 * Shows the app logo, a tagline, and the total count of nearby activities.
 */
import React from 'react';
import {
  FlexWidget,
  ImageWidget,
  TextWidget,
} from 'react-native-android-widget';

interface LuceWidgetProps {
  nearbyCount?: number;
}

export function LuceWidget({ nearbyCount = 0 }: LuceWidgetProps) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        backgroundColor: '#0A0A0A',
        borderRadius: 20,
      }}
    >
      {/* Amber accent bar at top */}
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 4,
          backgroundColor: '#FFCA28',
          borderRadius: 2,
        }}
      />

      <FlexWidget
        style={{
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 12,
        }}
      >
        {/* Logo text */}
        <TextWidget
          text="UNIWAY"
          style={{
            fontSize: 28,
            fontFamily: 'Manrope_800ExtraBold',
            color: '#FFFFFF',
            letterSpacing: 6,
          }}
        />

        {/* Divider */}
        <FlexWidget
          style={{
            width: 32,
            height: 2,
            backgroundColor: '#FFCA28',
            borderRadius: 1,
            marginTop: 6,
            marginBottom: 8,
          }}
        />

        {/* Nearby activities count */}
        {nearbyCount > 0 ? (
          <TextWidget
            text={`${nearbyCount} vicino a te`}
            style={{
              fontSize: 11,
              fontFamily: 'Manrope_600SemiBold',
              color: '#ffffff80',
              letterSpacing: 0.5,
            }}
          />
        ) : (
          <TextWidget
            text="Apri per scoprire"
            style={{
              fontSize: 11,
              fontFamily: 'Manrope_600SemiBold',
              color: '#ffffff59',
              letterSpacing: 0.5,
            }}
          />
        )}
      </FlexWidget>
    </FlexWidget>
  );
}
