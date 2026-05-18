/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PanGestureHandler, ScrollView } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  FadeInUp,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { GlassView } from '../src/components/GlassView';
import { TopBar } from '../src/components/TopBar';
import { useUser } from '../src/context/UserContext';
import { SHARED_ACTIVITIES } from '../src/data/sharedData';
import { colors } from '../src/theme/colors';
import { sortActivitiesByMatch } from '../src/utils/algorithm';
import { 
  SNAP_CLOSED, 
  SNAP_HALF, 
  SNAP_FULL, 
  SNAP_TARGETS, 
  EASE, 
  NF_CARD_WIDTH as NF_W, 
  NF_CARD_HEIGHT as NF_H,
  SCREEN_HEIGHT as height
} from '../src/constants/layout';
import { NCard, BigCard, NetflixRow } from '../src/components/shared/ActivityCards';

// ─────────────────────────────────────────────────────────────────────────────
// Static data
// ─────────────────────────────────────────────────────────────────────────────

const HOME_ROWS = [
  { id: 'FOOD',      label: 'Food & Drinks',   icon: 'coffee'     },
  { id: 'NIGHTLIFE', label: 'Vita Notturna',    icon: 'music'      },
  { id: 'CULTURE',   label: 'Cultura',          icon: 'image'      },
  { id: 'SERVICES',  label: 'Servizi',          icon: 'briefcase'  },
  { id: 'STUDY',     label: 'Studio',           icon: 'book-open'  },
  { id: 'WELLNESS',  label: 'Benessere',        icon: 'activity'   },
] as const;

type SnapState = 'CLOSED' | 'HALF' | 'FULL';

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────

export default function LivingMap() {
  const { userData, setIsHubOpen, selectedActivityId, setSelectedActivityId } = useUser() as any;
  const router  = useRouter();
  const isDark  = userData.theme === 'DARK';
  const sheetY  = useSharedValue(SNAP_CLOSED);

  const [search, setSearch]       = useState('');
  const [snapState, setSnapState] = useState<SnapState>('CLOSED');

  // ── Sheet snap ───────────────────────────────────────────────────────────
  const snapTo = useCallback((state: SnapState) => {
    sheetY.value = withTiming(SNAP_TARGETS[state], { duration: 360, easing: EASE });
    setSnapState(state);
    setIsHubOpen?.(state !== 'CLOSED');
  }, [sheetY, setIsHubOpen]);

  const handleTap = useCallback(() => {
    if (snapState === 'CLOSED')      snapTo('HALF');
    else if (snapState === 'HALF')   snapTo('FULL');
    else                             snapTo('CLOSED');
  }, [snapState, snapTo]);

  const handlePan = useCallback((e: any) => {
    const { translationY, velocityY } = e.nativeEvent;
    if      (translationY > 80  || velocityY > 500)  snapState === 'FULL'   ? snapTo('HALF')   : snapTo('CLOSED');
    else if (translationY < -80 || velocityY < -500)  snapState === 'CLOSED' ? snapTo('HALF')   : snapTo('FULL');
  }, [snapState, snapTo]);

  // ── Data ──────────────────────────────────────────────────────────────────
  const allActivities = useMemo(() =>
    [...SHARED_ACTIVITIES, ...(userData.userActivities ?? [])],
    [userData.userActivities]
  );

  const spotlight = useMemo(() =>
    sortActivitiesByMatch(allActivities.filter((a: any) => a.coverImg), userData.interests).slice(0, 6),
    [allActivities, userData.interests]
  );

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return allActivities.filter((a: any) =>
      a.title.toLowerCase().includes(q) || a.desc?.toLowerCase().includes(q)
    );
  }, [search, allActivities]);

  const onCardPress = useCallback((id: string) => {
    router.push(`/activity/${id}`);
  }, [router]);

  // ── Animated styles ───────────────────────────────────────────────────────
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
  }));

  const contentOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(sheetY.value, [SNAP_CLOSED, SNAP_CLOSED - 80], [0, 1], Extrapolation.CLAMP),
  }));

  // ── Render ────────────────────────────────────────────────────────────────
  const selectedActivity = allActivities.find((a: any) => a.id === selectedActivityId);

  return (
    <View style={s.root} pointerEvents="box-none">
      <View style={{ zIndex: 100 }}>
        <TopBar title="UNIWAY" />
      </View>

      {/* Activity preview card (floats over map when a marker is tapped) */}
      {selectedActivity && (
        <Animated.View entering={FadeInUp} style={s.preview}>
          <View style={[s.previewCard, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
            <Pressable onPress={() => setSelectedActivityId?.(null)} style={s.previewClose}>
              <Feather name="x" size={16} color={isDark ? '#FFF' : '#000'} />
            </Pressable>
            <Image source={{ uri: selectedActivity.coverImg || '' }} style={s.previewImg} contentFit="cover" />
            <View style={s.previewBody}>
              <Text style={[s.previewTitle, { color: isDark ? '#FFF' : '#000' }]} numberOfLines={1}>
                {selectedActivity.title}
              </Text>
              <Text style={s.previewSub} numberOfLines={1}>{selectedActivity.subtitle}</Text>
              <Pressable onPress={() => router.push(`/activity/${selectedActivity.id}` as any)} style={s.previewBtn}>
                <Text style={s.previewBtnText}>Più info</Text>
                <Feather name="arrow-right" size={13} color="#000" />
              </Pressable>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Bottom sheet */}
      <PanGestureHandler onGestureEvent={handlePan} activeOffsetY={[-20, 20]} failOffsetX={[-20, 20]}>
        <Animated.View style={[s.sheet, sheetStyle]} pointerEvents="box-none">
          <Pressable onPress={handleTap} style={s.handleWrap}>
            <GlassView intensity={90} tint={isDark ? 'dark' : 'light'} style={s.handle}>
              <Feather
                name={snapState !== 'CLOSED' ? 'chevron-down' : 'chevron-up'}
                size={22}
                color={isDark ? '#FFF' : '#000'}
              />
            </GlassView>
          </Pressable>

          <BlurView intensity={98} tint={isDark ? 'dark' : 'light'} style={s.blur} pointerEvents="auto">
            <Animated.View style={[{ flex: 1 }, contentOpacity]}>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll} nestedScrollEnabled>

                {/* Spacer where search bar used to live */}
                <View style={{ height: 48, marginHorizontal: 20, marginBottom: 22 }} />

                {search.length === 0 ? (
                  <>
                    <View style={s.rowHead}>
                      <Feather name="zap" size={14} color={colors.accentAmber} />
                      <Text style={[s.rowTitle, { color: isDark ? '#FFF' : '#111' }]}>Per Te</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.spotScroll}>
                      {spotlight.map((item: any) => (
                        <BigCard key={item.id} item={item} onPress={() => onCardPress(item.id)} />
                      ))}
                    </ScrollView>
                    {HOME_ROWS.map(row => (
                      <NetflixRow
                        key={row.id}
                        label={row.label}
                        icon={row.icon}
                        isDark={isDark}
                        items={sortActivitiesByMatch(
                          allActivities.filter((a: any) => a.type === row.id),
                          userData.interests
                        )}
                        onCardPress={onCardPress}
                      />
                    ))}
                  </>
                ) : (
                  <View>
                    <Text style={[s.rowTitle, { color: isDark ? '#FFF' : '#111', paddingHorizontal: 20, marginBottom: 14 }]}>
                      {searchResults.length} risultati per "{search}"
                    </Text>
                    <View style={s.searchGrid}>
                      {searchResults.map((item: any) => (
                        <NCard key={item.id} item={item} onPress={() => onCardPress(item.id)} />
                      ))}
                    </View>
                  </View>
                )}

                <View style={{ height: 150 }} />
              </ScrollView>
            </Animated.View>
          </BlurView>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root: { flex: 1 },

  // Sheet
  sheet:      { position: 'absolute', bottom: 0, left: 0, right: 0, height, zIndex: 10000 },
  blur:       { flex: 1, borderTopLeftRadius: 40, borderTopRightRadius: 40, overflow: 'hidden' },
  handleWrap: { position: 'absolute', top: -28, alignSelf: 'center', zIndex: 1 },
  handle:     { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 8 },
  scroll:     { paddingTop: 16, paddingBottom: 150 },

  // Activity preview popup
  preview:         { position: 'absolute', top: 110, left: 14, right: 14, zIndex: 998 },
  previewCard:     { borderRadius: 24, padding: 14, flexDirection: 'row', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 18 },
  previewClose:    { position: 'absolute', top: 10, right: 10, zIndex: 10, padding: 6, backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 10 },
  previewImg:      { width: 80, height: 96, borderRadius: 16 },
  previewBody:     { flex: 1, paddingLeft: 14, justifyContent: 'center' },
  previewTitle:    { fontFamily: 'Manrope_700Bold', fontSize: 16 },
  previewSub:      { fontSize: 12, color: 'rgba(150,150,150,0.8)', marginTop: 2, marginBottom: 10 },
  previewBtn:      { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.accentAmber, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12 },
  previewBtnText:  { fontFamily: 'Manrope_700Bold', fontSize: 12, color: '#000' },

  // Content rows
  rowHead:    { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
  rowTitle:   { fontFamily: 'Manrope_800ExtraBold', fontSize: 18, flex: 1 },
  rowWrap:    { marginBottom: 28 },
  rowScroll:  { paddingHorizontal: 20, gap: 10 },
  spotScroll: { paddingHorizontal: 20, gap: 14, marginBottom: 30 },
  searchGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10 },

  // Unused search bar styles kept for reference (search is hidden in current design)
  searchBar:   { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(150,150,150,0.09)', borderRadius: 18, paddingHorizontal: 16, height: 48, marginHorizontal: 20, marginBottom: 22, gap: 10 },
  searchInput: { flex: 1, fontFamily: 'Manrope_500Medium', fontSize: 14 },
});
