import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, Dimensions, Pressable, TextInput } from 'react-native';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withTiming, Easing, interpolate, Extrapolation } from 'react-native-reanimated';
import { PanGestureHandler } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TopBar } from '../src/components/TopBar';
import { colors } from '../src/theme/colors';
import { SHARED_ACTIVITIES } from '../src/data/sharedData';
import { sortActivitiesByMatch } from '../src/utils/algorithm';
import { useUser } from '../src/context/UserContext';
import { Image } from 'expo-image';
import { GlassView } from '../src/components/GlassView';

const { height } = Dimensions.get('window');

const TABS = [
  { id: 'CULTURE', label: 'Tutti' },
  { id: 'MUSEI', label: 'Musei' },
  { id: 'TEATRI', label: 'Teatri' },
  { id: 'MOSTRE', label: 'Mostre' },
];

export default function CulturaMap() {
  const { 
    userData, 
    setIsHubOpen, 
    selectedActivityId, 
    setSelectedActivityId,
    globalSearch,
    setGlobalSearch,
    globalCategory,
    setGlobalCategory
  } = useUser();
  const router = useRouter();

  useEffect(() => {
    setGlobalCategory('CULTURE');
  }, [setGlobalCategory]);

  const PEEK_HEIGHT = 190;
  const sheetY = useSharedValue(height - PEEK_HEIGHT);
  const isSheetOpen = useSharedValue(0);

  const toggleSheet = useCallback((open: boolean) => {
    isSheetOpen.value = withTiming(open ? 1 : 0, { duration: 400, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    sheetY.value = withTiming(open ? 260 : height - PEEK_HEIGHT, { duration: 400, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }); 
    setIsHubOpen(open);
  }, [PEEK_HEIGHT, height, isSheetOpen, setIsHubOpen, sheetY]);

  useEffect(() => {
    if (selectedActivityId) {
      toggleSheet(true);
    }
  }, [selectedActivityId, toggleSheet]);

  const filteredActivities = useMemo(() => {
    const rawFiltered = SHARED_ACTIVITIES.filter(a => {
      const isCulture = a.type === 'CULTURE';
      const categoryMatch = globalCategory === 'CULTURE' || a.icon === (globalCategory === 'MUSEI' ? 'image' : globalCategory === 'TEATRI' ? 'film' : 'camera');
      const searchMatch = !globalSearch || a.title.toLowerCase().includes(globalSearch.toLowerCase());
      return isCulture && categoryMatch && searchMatch;
    });
    return sortActivitiesByMatch(rawFiltered, userData.interests);
  }, [globalCategory, globalSearch, userData.interests]);

  const isDark = userData.theme === 'DARK';

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
    width: '100%',
    left: 0,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    zIndex: 999,
  }));

  const blurStyle = useAnimatedStyle(() => {
    const opacity = interpolate(sheetY.value, [height - PEEK_HEIGHT, height - PEEK_HEIGHT - 50], [0, 1], Extrapolation.CLAMP);
    return { opacity };
  });

  const handlePanelGesture = (event: any) => {
    const { translationY } = event.nativeEvent;
    if (translationY < -50) toggleSheet(true);
    if (translationY > 50) toggleSheet(false);
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={{ zIndex: 100 }}>
        <TopBar title="CULTURA" />
      </View>

      {/* Preview Banner */}
      {selectedActivityId && (() => {
        const activity = SHARED_ACTIVITIES.find(a => a.id === selectedActivityId);
        if (!activity) return null;
        return (
          <Animated.View entering={FadeInUp} style={styles.floatingPreviewContainer}>
            <GlassView intensity={40} tint={isDark ? "dark" : "light"} style={styles.richPreview}>
              <Pressable onPress={() => setSelectedActivityId(null)} style={styles.closePreviewRich}>
                <Feather name="x" size={20} color={isDark ? "#FFF" : "#000"} />
              </Pressable>
              <Image source={{ uri: activity.coverImg || 'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=400&q=80' }} style={styles.richPreviewImg} />
              <View style={styles.richPreviewInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <View style={[styles.previewDot, { backgroundColor: activity.color }]} />
                  <Text style={[styles.richPreviewTitle, { color: isDark ? '#FFF' : '#000' }]} numberOfLines={1}>{activity.title}</Text>
                </View>
                <Text style={styles.richPreviewSub} numberOfLines={1}>{activity.subtitle}</Text>
                <Text style={styles.richPreviewDesc} numberOfLines={2}>{activity.desc}</Text>
                
                <Pressable onPress={() => router.push(`/activity/${activity.id}` as any)} style={styles.richPreviewBtn}>
                  <Text style={styles.richPreviewBtnText}>Più info</Text>
                  <Feather name="arrow-right" size={16} color="#000" />
                </Pressable>
              </View>
            </GlassView>
          </Animated.View>
        );
      })()}

      {/* Bottom Sheet */}
      <PanGestureHandler onGestureEvent={handlePanelGesture}>
        <Animated.View style={[styles.sheetContainer, sheetStyle]} pointerEvents="box-none">
          <Pressable onPress={() => toggleSheet(isSheetOpen.value === 0)} style={styles.seamlessContainer}>
            <GlassView intensity={100} tint={isDark ? "dark" : "light"} style={styles.premiumHandle}>
              <Feather name={isSheetOpen.value > 0.5 ? "chevron-down" : "chevron-up"} size={22} color={isDark ? "#FFF" : "#000"} />
            </GlassView>
          </Pressable>

          <Animated.View style={[{ width: '100%', flex: 1 }, blurStyle]} pointerEvents="auto">
            <BlurView intensity={98} tint={isDark ? "dark" : "light"} style={styles.sheetBlur}>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetScrollContent}>

                {/* Search & Tabs */}
                <View style={[styles.sectionWrapper, { marginBottom: 16, paddingHorizontal: 20 }]}>
                  <View style={styles.searchContainer}>
                    <Feather name="search" size={18} color="rgba(150,150,150,0.5)" />
                    <TextInput
                      placeholder="Cerca musei, teatri, eventi..."
                      placeholderTextColor="rgba(150,150,150,0.4)"
                      style={[styles.searchInput, { color: isDark ? '#FFF' : '#000' }]}
                      value={globalSearch}
                      onChangeText={setGlobalSearch}
                    />
                  </View>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabPillsRow}>
                  {TABS.map((tab) => (
                    <Pressable
                      key={tab.id}
                      onPress={() => setGlobalCategory(tab.id)}
                      style={[styles.tabPill, globalCategory === tab.id && styles.tabPillActive, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }, globalCategory === tab.id && { backgroundColor: colors.accentAmber }]}
                    >
                      <Text style={[styles.tabPillText, globalCategory === tab.id && styles.tabPillTextActive]}>{tab.label}</Text>
                    </Pressable>
                  ))}
                </ScrollView>

                {/* Cultural Highlights */}
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: isDark ? '#FFF' : '#000' }]}>Eventi Culturali</Text>
                  <Text style={styles.seeAll}>Mappa Completa</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredScroll}>
                  {filteredActivities.slice(0, 5).map((item, i) => (
                    <Pressable key={item.id} onPress={() => setSelectedActivityId(item.id)}>
                      <View style={styles.activityCard}>
                        <Image source={{ uri: item.coverImg || 'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=400&q=80' }} style={styles.activityImage} />
                        <View style={styles.cardOverlay} />
                        <View style={styles.cardInfo}>
                          <Text style={styles.cardTitle}>{item.title}</Text>
                          <Text style={styles.cardSub}>{item.subtitle}</Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>

                {/* Culture List */}
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: isDark ? '#FFF' : '#000' }]}>Luoghi di Cultura</Text>
                </View>

                <View style={styles.listContainer}>
                  {filteredActivities.map((item, i) => (
                    <Pressable key={item.id} onPress={() => setSelectedActivityId(item.id)}>
                      <GlassView intensity={15} tint={isDark ? "dark" : "light"} style={styles.listItemHorizontal}>
                        <Image source={{ uri: item.coverImg || 'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=400&q=80' }} style={styles.listItemImg} />
                        <View style={{ flex: 1, paddingLeft: 12 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                            <View style={[styles.itemDot, { backgroundColor: item.color, marginRight: 6 }]} />
                            <Text style={[styles.itemTitle, { color: isDark ? '#FFF' : '#000' }]} numberOfLines={1}>{item.title}</Text>
                          </View>
                          <Text style={styles.itemSub} numberOfLines={1}>{item.subtitle}</Text>
                          <Text style={styles.itemSubDetail} numberOfLines={1}>{item.participants} partecipanti</Text>
                        </View>
                        <Feather name="chevron-right" size={18} color="rgba(150,150,150,0.5)" />
                      </GlassView>
                    </Pressable>
                  ))}
                </View>

                <View style={{ height: 150 }} />
              </ScrollView>
            </BlurView>
          </Animated.View>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  sectionWrapper: { marginBottom: 16 },
  sheetContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, height: height, zIndex: 999 },
  sheetBlur: { width: '100%', flex: 1, overflow: 'hidden', borderTopLeftRadius: 40, borderTopRightRadius: 40 },
  seamlessContainer: { width: '100%', alignItems: 'center', zIndex: 10, marginBottom: -28 },
  premiumHandle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 8 },
  sheetScrollContent: { paddingTop: 40, paddingBottom: 150 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(150,150,150,0.08)', borderRadius: 16, paddingHorizontal: 16, height: 50 },
  searchInput: { flex: 1, marginLeft: 12, fontFamily: 'Manrope_500Medium', fontSize: 15 },
  tabPillsRow: { paddingHorizontal: 20, marginBottom: 24, gap: 10 },
  tabPill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  tabPillActive: { backgroundColor: colors.accentAmber },
  tabPillText: { fontFamily: 'Manrope_700Bold', fontSize: 12, color: 'rgba(150,150,150,0.5)' },
  tabPillTextActive: { color: '#000' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20 },
  seeAll: { fontFamily: 'Manrope_600SemiBold', fontSize: 12, color: colors.accentAmber },
  featuredScroll: { paddingHorizontal: 20, marginBottom: 24, gap: 16 },
  activityCard: { width: 160, height: 220, borderRadius: 24, overflow: 'hidden', position: 'relative' },
  activityImage: { width: '100%', height: '100%' },
  cardOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)' },
  cardInfo: { position: 'absolute', bottom: 16, left: 16 },
  cardTitle: { color: '#FFF', fontFamily: 'Manrope_700Bold', fontSize: 16 },
  cardSub: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  listContainer: { paddingHorizontal: 20, gap: 12 },
  listItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20 },
  itemDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  itemTitle: { fontFamily: 'Manrope_700Bold', fontSize: 15 },
  itemSub: { fontSize: 12, color: 'rgba(150,150,150,0.6)', marginTop: 2 },
  floatingPreviewContainer: { position: 'absolute', top: 110, left: 20, right: 20, alignItems: 'center', zIndex: 999 },
  previewDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  listItemHorizontal: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20 },
  listItemImg: { width: 60, height: 60, borderRadius: 12 },
  itemSubDetail: { fontSize: 11, color: colors.accentAmber, marginTop: 4, fontFamily: 'Manrope_600SemiBold' },
  richPreview: { width: '100%', borderRadius: 24, padding: 16, flexDirection: 'row', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 15 },
  closePreviewRich: { position: 'absolute', top: 12, right: 12, zIndex: 10, padding: 4, backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 12 },
  richPreviewImg: { width: 90, height: 110, borderRadius: 16 },
  richPreviewInfo: { flex: 1, paddingLeft: 16, justifyContent: 'center' },
  richPreviewTitle: { fontFamily: 'Manrope_700Bold', fontSize: 18, flex: 1 },
  richPreviewSub: { fontSize: 13, color: 'rgba(150,150,150,0.8)', marginBottom: 4 },
  richPreviewDesc: { fontSize: 12, color: 'rgba(150,150,150,0.6)', marginBottom: 12 },
  richPreviewBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accentAmber, alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, gap: 8 },
  richPreviewBtnText: { fontFamily: 'Manrope_700Bold', fontSize: 13, color: '#000' },
});
