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
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PanGestureHandler } from 'react-native-gesture-handler';
import Animated, {
  Easing,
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

const { width, height } = Dimensions.get('window');
// 3 snap points
const SNAP_CLOSED = height - 150; // Handle peeks above NavBar (handle at -28 → 178px from bottom > NavBar 108px)
const SNAP_HALF = height * 0.48; // Map always visible above
const SNAP_FULL = 60;            // Nearly full screen
const NF_W = (width - 48 - 10) / 2.4;
const NF_H = NF_W * 1.5;
const EASE = Easing.bezier(0.25, 0.1, 0.25, 1);

function NCard({ item, onPress }: { item: any; onPress: () => void }) {
  return (
    <Pressable style={s.nfCard} onPress={onPress} activeOpacity={0.88}>
      <Image source={{ uri: item.coverImg || 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&q=80' }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={[s.nfAccent, { backgroundColor: item.color }]} />
      <View style={s.nfBottom}>
        <Text style={s.nfTitle} numberOfLines={2}>{item.title}</Text>
        <View style={s.nfMeta}>
          <Feather name="users" size={10} color={colors.accentAmber} />
          <Text style={s.nfPart}>{item.participants}</Text>
          {item.discount && <><View style={s.nfDivider} /><Text style={s.nfOffer}>Offerta</Text></>}
        </View>
      </View>
    </Pressable>
  );
}

function BigCard({ item, onPress }: { item: any; onPress: () => void }) {
  return (
    <Pressable style={s.bigCard} onPress={onPress} activeOpacity={0.92}>
      <Image source={{ uri: item.coverImg || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80' }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={s.bigOverlay} />
      <View style={[s.bigAccent, { backgroundColor: item.color }]} />
      <View style={s.bigInfo}>
        <Text style={s.bigTitle}>{item.title}</Text>
        <Text style={s.bigSub}>{item.subtitle}</Text>
        <View style={s.bigMeta}>
          <Feather name="users" size={11} color={colors.accentAmber} />
          <Text style={s.bigPart}>{item.participants}</Text>
          {item.discount && <View style={s.bigBadge}><Feather name="tag" size={9} color="#000" /><Text style={s.bigBadgeText}>{item.discount}</Text></View>}
        </View>
      </View>
    </Pressable>
  );
}

function NetflixRow({ label, icon, items, onCardPress, isDark }: any) {
  if (!items?.length) return null;
  return (
    <View style={s.rowWrap}>
      <View style={s.rowHead}>
        <Feather name={icon} size={14} color={colors.accentAmber} />
        <Text style={[s.rowTitle, { color: isDark ? '#FFF' : '#111' }]}>{label}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rowScroll}>
        {items.slice(0, 10).map((item: any) => (
          <NCard key={item.id} item={item} onPress={() => onCardPress(item.id)} />
        ))}
      </ScrollView>
    </View>
  );
}

const HOME_ROWS = [
  { id: 'FOOD', label: 'Food & Drinks', icon: 'coffee' },
  { id: 'NIGHTLIFE', label: 'Vita Notturna', icon: 'music' },
  { id: 'CULTURE', label: 'Cultura', icon: 'image' },
  { id: 'SERVICES', label: 'Servizi', icon: 'briefcase' },
  { id: 'STUDY', label: 'Studio', icon: 'book-open' },
  { id: 'WELLNESS', label: 'Benessere', icon: 'activity' },
];

export default function LivingMap() {
  const { userData, setIsHubOpen, selectedActivityId, setSelectedActivityId } = useUser() as any;
  const router = useRouter();
  const isDark = userData.theme === 'DARK';

  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetY = useSharedValue(SNAP_CLOSED);
  type SnapState = 'CLOSED' | 'HALF' | 'FULL';
  const [snapState, setSnapState] = useState<SnapState>('CLOSED');

  const snapTo = useCallback((state: SnapState) => {
    const target = state === 'CLOSED' ? SNAP_CLOSED : state === 'HALF' ? SNAP_HALF : SNAP_FULL;
    sheetY.value = withTiming(target, { duration: 360, easing: EASE });
    setSnapState(state);
    setSheetOpen(state !== 'CLOSED');
    if (setIsHubOpen) setIsHubOpen(state !== 'CLOSED');
  }, [sheetY]);

  const handleTap = useCallback(() => {
    if (snapState === 'CLOSED') snapTo('HALF');
    else if (snapState === 'HALF') snapTo('FULL');
    else snapTo('CLOSED');
  }, [snapState, snapTo]);

  const allActivities = useMemo(() =>
    [...SHARED_ACTIVITIES, ...(userData.userActivities || [])], [userData.userActivities]);

  const spotlight = useMemo(() =>
    sortActivitiesByMatch(allActivities.filter((a: any) => a.coverImg), userData.interests).slice(0, 6),
    [allActivities, userData.interests]);

  const searchResults = useMemo(() => {
    if (!search) return [];
    return allActivities.filter((a: any) =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.desc?.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, allActivities]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
  }));

  // Content: invisible when CLOSED, fades in as sheet opens
  const contentOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(sheetY.value, [SNAP_CLOSED, SNAP_CLOSED - 80], [0, 1], Extrapolation.CLAMP),
  }));

  const handlePan = (e: any) => {
    const { translationY, velocityY } = e.nativeEvent;
    if (translationY > 80 || velocityY > 500) {
      snapState === 'FULL' ? snapTo('HALF') : snapTo('CLOSED');
    } else if (translationY < -80 || velocityY < -500) {
      snapState === 'CLOSED' ? snapTo('HALF') : snapTo('FULL');
    }
  };

  const onCardPress = useCallback((id: string) => {
    router.push(`/activity/${id}`);
  }, [router]);

  return (
    <View style={s.root} pointerEvents="box-none">
      <View style={{ zIndex: 100 }}><TopBar title="LUCE" /></View>

      {/* Floating map preview */}
      {selectedActivityId && (() => {
        const act = allActivities.find((a: any) => a.id === selectedActivityId);
        if (!act) return null;
        return (
          <Animated.View entering={FadeInUp} style={s.preview}>
            <View style={[s.previewCard, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
              <Pressable onPress={() => setSelectedActivityId?.(null)} style={s.previewClose}>
                <Feather name="x" size={16} color={isDark ? '#FFF' : '#000'} />
              </Pressable>
              <Image source={{ uri: act.coverImg || '' }} style={s.previewImg} contentFit="cover" />
              <View style={s.previewBody}>
                <Text style={[s.previewTitle, { color: isDark ? '#FFF' : '#000' }]} numberOfLines={1}>{act.title}</Text>
                <Text style={s.previewSub} numberOfLines={1}>{act.subtitle}</Text>
                <Pressable onPress={() => router.push(`/activity/${act.id}` as any)} style={s.previewBtn}>
                  <Text style={s.previewBtnText}>Più info</Text>
                  <Feather name="arrow-right" size={13} color="#000" />
                </Pressable>
              </View>
            </View>
          </Animated.View>
        );
      })()}

      {/* Sheet */}
      {/* Handle — inside sheet, moves with it */}
      <PanGestureHandler onGestureEvent={handlePan}>
        <Animated.View style={[s.sheet, sheetStyle]} pointerEvents="box-none">

          {/* Handle inside sheet */}
          <Pressable onPress={handleTap} style={s.handleWrap}>
            <GlassView intensity={90} tint={isDark ? 'dark' : 'light'} style={s.handle}>
              <Feather name={snapState !== 'CLOSED' ? 'chevron-down' : 'chevron-up'} size={22} color={isDark ? '#FFF' : '#000'} />
            </GlassView>
          </Pressable>

          <BlurView intensity={98} tint={isDark ? 'dark' : 'light'} style={s.blur} pointerEvents="auto">
            <Animated.View style={[{ flex: 1 }, contentOpacity]}>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll} nestedScrollEnabled>

                <View style={s.searchBar}>
                  <Feather name="search" size={16} color="rgba(150,150,150,0.5)" />
                  <TextInput
                    placeholder="Cerca locali, eventi, offerte..."
                    placeholderTextColor="rgba(150,150,150,0.4)"
                    style={[s.searchInput, { color: isDark ? '#FFF' : '#000' }]}
                    value={search} onChangeText={setSearch}
                  />
                  {search.length > 0 && <Pressable onPress={() => setSearch('')}><Feather name="x-circle" size={15} color="rgba(150,150,150,0.5)" /></Pressable>}
                </View>

                {search.length === 0 ? (
                  <>
                    <View style={s.rowHead}>
                      <Feather name="zap" size={14} color={colors.accentAmber} />
                      <Text style={[s.rowTitle, { color: isDark ? '#FFF' : '#111' }]}>Per Te</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.spotScroll}>
                      {spotlight.map((item: any) => <BigCard key={item.id} item={item} onPress={() => onCardPress(item.id)} />)}
                    </ScrollView>
                    {HOME_ROWS.map(row => (
                      <NetflixRow
                        key={row.id} label={row.label} icon={row.icon} isDark={isDark}
                        items={sortActivitiesByMatch(allActivities.filter((a: any) => a.type === row.id), userData.interests)}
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
                      {searchResults.map((item: any) => <NCard key={item.id} item={item} onPress={() => onCardPress(item.id)} />)}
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

const s = StyleSheet.create({
  root: { flex: 1 },
  sheet: { position: 'absolute', bottom: 0, left: 0, right: 0, height, zIndex: 10000 },
  blur: { flex: 1, borderTopLeftRadius: 40, borderTopRightRadius: 40, overflow: 'hidden' },
  handleWrap: { position: 'absolute', top: -28, alignSelf: 'center', zIndex: 1 },
  handle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 8 },
  scroll: { paddingTop: 16, paddingBottom: 150 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(150,150,150,0.09)', borderRadius: 18, paddingHorizontal: 16, height: 48, marginHorizontal: 20, marginBottom: 22, gap: 10 },
  searchInput: { flex: 1, fontFamily: 'Manrope_500Medium', fontSize: 14 },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
  rowTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 18, flex: 1 },
  rowWrap: { marginBottom: 28 },
  rowScroll: { paddingHorizontal: 20, gap: 10 },
  spotScroll: { paddingHorizontal: 20, gap: 14, marginBottom: 30 },
  searchGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10 },
  bigCard: { width: 200, height: 290, borderRadius: 26, overflow: 'hidden' },
  bigOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)' },
  bigAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 4 },
  bigInfo: { position: 'absolute', bottom: 14, left: 14, right: 14 },
  bigTitle: { color: '#FFF', fontFamily: 'Manrope_800ExtraBold', fontSize: 17, marginBottom: 2 },
  bigSub: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontFamily: 'Manrope_500Medium', marginBottom: 8 },
  bigMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bigPart: { color: colors.accentAmber, fontSize: 12, fontFamily: 'Manrope_600SemiBold' },
  bigBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.accentAmber, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  bigBadgeText: { fontSize: 10, fontFamily: 'Manrope_700Bold', color: '#000' },
  nfCard: { width: NF_W, height: NF_H, borderRadius: 18, overflow: 'hidden' },
  nfAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  nfBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10, backgroundColor: 'rgba(0,0,0,0.58)' },
  nfTitle: { color: '#FFF', fontFamily: 'Manrope_700Bold', fontSize: 13, lineHeight: 17 },
  nfMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  nfPart: { color: colors.accentAmber, fontSize: 10, fontFamily: 'Manrope_600SemiBold' },
  nfDivider: { width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.4)' },
  nfOffer: { color: 'rgba(255,202,40,0.85)', fontSize: 10, fontFamily: 'Manrope_600SemiBold' },
  preview: { position: 'absolute', top: 110, left: 14, right: 14, zIndex: 998 },
  previewCard: { borderRadius: 24, padding: 14, flexDirection: 'row', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 18 },
  previewClose: { position: 'absolute', top: 10, right: 10, zIndex: 10, padding: 6, backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 10 },
  previewImg: { width: 80, height: 96, borderRadius: 16 },
  previewBody: { flex: 1, paddingLeft: 14, justifyContent: 'center' },
  previewTitle: { fontFamily: 'Manrope_700Bold', fontSize: 16 },
  previewSub: { fontSize: 12, color: 'rgba(150,150,150,0.8)', marginTop: 2, marginBottom: 10 },
  previewBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.accentAmber, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12 },
  previewBtnText: { fontFamily: 'Manrope_700Bold', fontSize: 12, color: '#000' },
});
