import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { GlassView } from './GlassView';
import { spacing, rounded } from '../theme/spacing';

interface ContentVolumeProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export const ContentVolume = ({ children, style }: ContentVolumeProps) => {
  return (
    <GlassView intensity={50} style={[styles.volume, style]}>
      {children}
    </GlassView>
  );
};

const styles = StyleSheet.create({
  volume: {
    padding: spacing.contentInset,
    borderRadius: rounded.lg,
    marginVertical: spacing.componentGap / 2,
  },
});
