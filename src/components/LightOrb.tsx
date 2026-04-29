import React, { useEffect } from 'react';
import { StyleSheet, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing, withRepeat } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { colors } from '../theme/colors';

interface LightOrbProps {
  active: boolean;
  onPress: () => void;
  size?: number;
}

export const LightOrb = ({ active, onPress, size = 32 }: LightOrbProps) => {
  const progress = useSharedValue(active ? 1 : 0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, { duration: 300, easing: Easing.inOut(Easing.ease) });
    if (active) {
      pulse.value = withRepeat(withTiming(1, { duration: 1500 }), -1, true);
    } else {
      pulse.value = withTiming(0);
    }
  }, [active, progress, pulse]);

  const animatedOrbStyle = useAnimatedStyle(() => {
    return {
      opacity: progress.value,
      transform: [
        { scale: 0.5 + progress.value * 0.5 },
      ],
      shadowOpacity: 0.5 * progress.value * (1 + pulse.value * 0.2),
      shadowRadius: 10 + pulse.value * 5,
    };
  });

  return (
    <Pressable onPress={onPress} style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <BlurView intensity={20} tint="light" style={styles.indentation}>
        <Animated.View style={[styles.amberSphere, animatedOrbStyle]} />
      </BlurView>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(28, 27, 27, 0.05)', // Inner indentation shadow illusion
  },
  indentation: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  amberSphere: {
    width: '60%',
    height: '60%',
    borderRadius: 999,
    backgroundColor: colors.amber,
    shadowColor: colors.amber,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
});
