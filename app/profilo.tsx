/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useUser } from '../src/context/UserContext';
import { colors } from '../src/theme/colors';

// ── Streak Counter Component ──
function StreakBanner({ isDark }: { isDark: boolean }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(withSequence(withTiming(1.06, { duration: 900 }), withTiming(1, { duration: 900 })), -1, true);
  }, []);
  const fireStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View entering={FadeInDown.delay(50).springify()}>
      <LinearGradient colors={['rgba(255,111,0,0.18)', 'rgba(255,202,40,0.10)', 'transparent']} style={st.streakCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <View style={st.streakLeft}>
          <Animated.Text style={[st.streakFire, fireStyle]}>🔥</Animated.Text>
          <View>
            <Text style={st.streakCount}>7 giorni</Text>
            <Text style={st.streakLabel}>Serie attiva consecutiva</Text>
          </View>
        </View>
        <View style={st.streakRight}>
          {[1, 2, 3, 4, 5, 6, 7].map(d => (
            <View key={d} style={[st.streakDot, { backgroundColor: d <= 7 ? '#FF6F00' : 'rgba(150,150,150,0.2)' }]} />
          ))}
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

// ── Profile Progress Bar ──
function ProfileProgress({ userData, isDark }: { userData: any; isDark: boolean }) {
  const steps = [
    { label: 'Nome', done: !!userData.name },
    { label: 'Avatar', done: !!userData.avatar },
    { label: 'Bio', done: !!userData.bio },
    { label: 'Interessi', done: (userData.interests?.length || 0) >= 3 },
    { label: 'Età', done: !!userData.age },
  ];
  const pct = Math.round((steps.filter(s => s.done).length / steps.length) * 100);
  const barW = useSharedValue(0);
  useEffect(() => { barW.value = withTiming(pct / 100, { duration: 1200 }); }, [pct]);
  const barStyle = useAnimatedStyle(() => ({ width: `${barW.value * 100}%` as any }));
  return (
    <Animated.View entering={FadeInDown.delay(100).springify()} style={[st.progressCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }]}>
      <View style={st.progressHeader}>
        <Text style={[st.progressTitle, { color: isDark ? '#FFF' : '#111' }]}>Profilo completato</Text>
        <Text style={[st.progressPct, { color: pct === 100 ? '#4CAF50' : colors.accentAmber }]}>{pct}%</Text>
      </View>
      <View style={st.progressTrack}>
        <Animated.View style={[st.progressBar, barStyle, { backgroundColor: pct === 100 ? '#4CAF50' : colors.accentAmber }]} />
      </View>
      <View style={st.progressSteps}>
        {steps.map(s => (
          <View key={s.label} style={st.progressStep}>
            <Feather name={s.done ? 'check-circle' : 'circle'} size={13} color={s.done ? '#4CAF50' : 'rgba(150,150,150,0.4)'} />
            <Text style={[st.progressStepLabel, { color: s.done ? (isDark ? '#FFF' : '#111') : 'rgba(150,150,150,0.5)' }]}>{s.label}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}


const { width, height } = Dimensions.get('window');

const INTEREST_COLORS: Record<string, string> = {
  'Musica': '#AB47BC', 'Cibo': '#FF5252', 'Cultura': '#42A5F5',
  'Sport': '#4CAF50', 'Tech': '#00B0FF', 'Arte': '#FF7043',
  'Natura': '#66BB6A', 'Cinema': '#FFA726', 'Viaggi': '#26C6DA',
  'Studio': '#7E57C2', 'Nightlife': '#EC407A', 'Benessere': '#26A69A',
};

const RECENT_ACTIVITY = [
  { icon: 'map-pin', label: 'Luce Caffè', sub: '20% sconto riscattato', time: '2h fa', color: '#FFCA28' },
  { icon: 'music', label: 'Obsidian Room', sub: 'Aggiunto ai preferiti', time: 'Ieri', color: '#AB47BC' },
  { icon: 'book-open', label: 'Biblioteca Angelica', sub: 'Prenotazione confermata', time: '3gg fa', color: '#42A5F5' },
];

const BADGES = [
  { icon: 'star', label: 'Early Adopter', color: '#FFCA28' },
  { icon: 'zap', label: 'Power User', color: '#AB47BC' },
  { icon: 'map-pin', label: 'Esploratore', color: '#42A5F5' },
];

export default function ProfiloScreen() {
  const { userData, updateUserData, setIsLoggedIn } = useUser();
  const router = useRouter();
  const isDark = userData.theme === 'DARK';
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const handleHaptic = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  const STATS = [
    { label: 'Attività', value: (userData.userActivities?.length || 0) + 12, icon: 'activity' },
    { label: 'Interessi', value: userData.interests?.length || 0, icon: 'heart' },
    { label: 'Membro da', value: '3 mesi', icon: 'calendar' },
  ];

  const renderModalContent = () => {
    switch (activeModal) {
      case 'Impostazioni Generali':
        return (
          <>
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000' }]}>Tema Scuro</Text>
              <Switch value={isDark} onValueChange={() => updateUserData({ theme: isDark ? 'LIGHT' : 'DARK' })} trackColor={{ false: '#767577', true: colors.accentAmber }} />
            </View>
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000' }]}>Mostra sulla Mappa</Text>
              <Switch value={userData.settings?.showOnMap ?? true} onValueChange={(v) => updateUserData({ settings: { ...userData.settings, showOnMap: v } })} trackColor={{ false: '#767577', true: colors.accentAmber }} />
            </View>
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000' }]}>Reset Applicazione</Text>
            </View>
            <Pressable
              style={[styles.fullResetBtn, { borderColor: colors.accentAmber, backgroundColor: 'rgba(255,202,40,0.1)' }]}
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                setActiveModal(null);
                await updateUserData({ hasSeenOnboarding: false });
                router.replace('/onboarding');
              }}
            >
              <Feather name="refresh-cw" size={18} color={colors.accentAmber} />
              <Text style={[styles.fullResetText, { color: colors.accentAmber }]}>[DEV ONLY] Riavvia Onboarding</Text>
            </Pressable>
            <Pressable
              style={styles.fullResetBtn}
              onPress={async () => {
                const doReset = async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                  setActiveModal(null);
                  await AsyncStorage.clear();
                  setIsLoggedIn(false);
                  router.replace('/login');
                };

                if (Platform.OS === 'web') {
                  if (window.confirm("Questa azione cancellerà tutti i dati e ti riporterà al login. Continuare?")) {
                    await doReset();
                  }
                } else {
                  Alert.alert(
                    '⚠️ Reset Completo',
                    'Questa azione cancellerà tutti i dati e ti riporterà al login. Continuare?',
                    [
                      { text: 'Annulla', style: 'cancel' },
                      { text: 'Resetta Tutto', style: 'destructive', onPress: doReset }
                    ]
                  );
                }
              }}
            >
              <Feather name="trash-2" size={18} color="#FF5252" />
              <Text style={styles.fullResetText}>Resetta tutta l'app</Text>
            </Pressable>
          </>
        );
      case 'Privacy e Sicurezza':
        return (
          <>
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000' }]}>Condividi Posizione</Text>
              <Switch value={userData.settings?.locationSharing ?? false} onValueChange={(v) => updateUserData({ settings: { ...userData.settings, locationSharing: v } })} trackColor={{ false: '#767577', true: colors.accentAmber }} />
            </View>
            <Pressable style={styles.modalBtn} onPress={() => Alert.alert('Email inviata', 'Controlla la tua casella di posta.')}>
              <Text style={styles.modalBtnText}>Cambia Password</Text>
            </Pressable>
            <Pressable style={[styles.modalBtn, { backgroundColor: 'rgba(255,82,82,0.1)' }]} onPress={() => Alert.alert('Elimina Account', 'Funzione disabilitata per sicurezza.')}>
              <Text style={[styles.modalBtnText, { color: '#FF5252' }]}>Elimina Account</Text>
            </Pressable>
          </>
        );
      case 'Notifiche':
        return (
          <>
            {[
              { label: 'Notifiche Push', key: 'pushNotifications', def: true },
              { label: 'Avvisi eventi vicini', key: 'eventAlerts', def: true },
              { label: 'Promozioni Locali', key: 'promoAlerts', def: false },
            ].map(item => (
              <View key={item.key} style={styles.toggleRow}>
                <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000' }]}>{item.label}</Text>
                <Switch value={(userData.settings as any)?.[item.key] ?? item.def} onValueChange={(v) => updateUserData({ settings: { ...userData.settings, [item.key]: v } })} trackColor={{ false: '#767577', true: colors.accentAmber }} />
              </View>
            ))}
          </>
        );
      case 'Assistenza':
        return (
          <>
            <Pressable style={styles.modalBtn} onPress={() => Alert.alert('FAQ', 'Nessuna FAQ al momento.')}>
              <Text style={styles.modalBtnText}>Domande Frequenti</Text>
            </Pressable>
            <Pressable style={styles.modalBtn} onPress={() => Alert.alert('Supporto', 'support@luce.app')}>
              <Text style={styles.modalBtnText}>Contatta il Supporto</Text>
            </Pressable>
            <Text style={styles.versionText}>UniWay v1.0.0</Text>
          </>
        );
      case 'Modifica Profilo':
        return (
          <>
            <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000', marginBottom: 8 }]}>Nome Completo</Text>
            <TextInput style={[styles.inputField, { color: isDark ? '#FFF' : '#000', backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]} value={userData.name} onChangeText={(v) => updateUserData({ name: v })} />
            <Pressable style={[styles.modalBtn, { marginTop: 20 }]} onPress={() => Alert.alert('Avatar', 'Upload foto non disponibile in questa versione.')}>
              <Text style={styles.modalBtnText}>Cambia Foto Profilo</Text>
            </Pressable>
          </>
        );
      case 'Gestione Widget':
        return (
          <>
            {/* ─── Section title ───────────────────────────────── */}
            <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 }}>Anteprima Widget</Text>

            {/* ─── Widget 1: Mappa 2×2 ─────────────────────────── */}
            {((userData.settings as any)?.widgetMap ?? true) && (
              <View style={[s.widgetCard, { marginBottom: 14, height: 160 }]}>
                {/* Dark map bg */}
                <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#0f1117', borderRadius: 20 }]} />
                {/* Grid lines */}
                {[30,60,90,120].map(y => <View key={y} style={{ position: 'absolute', left: 0, right: 0, top: y, height: 1, backgroundColor: 'rgba(255,202,40,0.07)' }} />)}
                {[40,80,120,160,200].map(x => <View key={x} style={{ position: 'absolute', top: 0, bottom: 0, left: x, width: 1, backgroundColor: 'rgba(255,202,40,0.07)' }} />)}
                {/* Pulse dot = user location */}
                <View style={{ position: 'absolute', top: '42%', left: '38%' }}>
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,202,40,0.15)', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFCA28', borderWidth: 2, borderColor: '#000' }} />
                  </View>
                </View>
                {/* Label */}
                <View style={{ position: 'absolute', bottom: 14, left: 16, right: 16 }}>
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 11, color: '#FFCA28', letterSpacing: 1.5, textTransform: 'uppercase' }}>📍 Sei qui</Text>
                  <Text style={{ fontFamily: 'Manrope_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Roma, Centro Storico</Text>
                </View>
                {/* Badge */}
                <View style={s.widgetSizeBadge}><Text style={s.widgetSizeBadgeText}>2×2</Text></View>
              </View>
            )}

            {/* ─── Widget 2: Locali Vicini 2×4 ─────────────────── */}
            {((userData.settings as any)?.widgetVenues ?? false) && (
              <View style={[s.widgetCard, { marginBottom: 14, height: 130 }]}>
                <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#0a0a0a', borderRadius: 20 }]} />
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 }}>
                  {[
                    { icon: '🍕', name: 'Pizzarium', dist: '120m', tag: 'FOOD' },
                    { icon: '🎵', name: 'Rashomon', dist: '340m', tag: 'NIGHT' },
                    { icon: '☕', name: 'Luce Caffè', dist: '80m', tag: 'FOOD' },
                  ].map((v, i) => (
                    <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={{ fontSize: 22 }}>{v.icon}</Text>
                      <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 10, color: '#FFF', marginTop: 4 }} numberOfLines={1}>{v.name}</Text>
                      <Text style={{ fontFamily: 'Manrope_400Regular', fontSize: 9, color: '#FFCA28', marginTop: 2 }}>{v.dist}</Text>
                    </View>
                  ))}
                </View>
                <View style={s.widgetSizeBadge}><Text style={s.widgetSizeBadgeText}>2×4</Text></View>
              </View>
            )}

            {/* ─── Widget 3: Storie & Amici 1×1 ────────────────── */}
            {((userData.settings as any)?.widgetFriends ?? true) && (
              <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
                {[{ img: 'img=11', name: 'Marco' }, { img: 'img=60', name: 'Giulia' }].map((f, i) => (
                  <View key={i} style={[s.widgetCard, { width: 100, height: 100 }]}>
                    <View style={[StyleSheet.absoluteFillObject, { borderRadius: 20, overflow: 'hidden' }]}>
                      <Image source={{ uri: `https://i.pravatar.cc/150?${f.img}` }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.45)' }]} />
                    </View>
                    <View style={{ position: 'absolute', bottom: 10, alignSelf: 'center' }}>
                      <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 9, color: '#FFF' }}>{f.name}</Text>
                    </View>
                    <View style={{ position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#4CAF50', borderWidth: 1.5, borderColor: '#000' }} />
                  </View>
                ))}
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: 'Manrope_600SemiBold', fontSize: 11, color: isDark ? '#888' : '#999', lineHeight: 16 }}>Widget 1×1 per ogni amico online</Text>
                </View>
              </View>
            )}

            {/* ─── Se tutti disattivati ─────────────────────────── */}
            {!((userData.settings as any)?.widgetMap ?? true) && !((userData.settings as any)?.widgetVenues ?? false) && !((userData.settings as any)?.widgetFriends ?? true) && (
              <View style={{ alignItems: 'center', paddingVertical: 20, marginBottom: 14 }}>
                <Feather name="layout" size={32} color={isDark ? '#333' : '#ccc'} />
                <Text style={{ fontFamily: 'Manrope_500Medium', fontSize: 13, color: isDark ? '#555' : '#aaa', marginTop: 12, textAlign: 'center' }}>Attiva almeno un widget{"\n"}per vedere l'anteprima</Text>
              </View>
            )}

            {/* ─── Note nativa ─────────────────────────────────── */}
            <View style={[styles.card, { backgroundColor: isDark ? 'rgba(255,202,40,0.06)' : 'rgba(255,202,40,0.08)', borderColor: 'rgba(255,202,40,0.2)', borderWidth: 1, padding: 14, borderRadius: 14, marginBottom: 20 }]}>
              <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 12, color: colors.accentAmber, marginBottom: 6 }}>⚠️ Widget nativi – cosa sapere</Text>
              <Text style={{ fontFamily: 'Manrope_400Regular', fontSize: 12, color: isDark ? '#aaa' : '#777', lineHeight: 18 }}>
                Le anteprime qui sopra mostrano l'aspetto finale.{"\n"}Per aggiungere i widget alla Home Screen del tuo Android, installa l'APK, poi tieni premuta la Home → Widget → Cerca "Luce".{"\n\n"}Se non appaiono, la prossima build includerà il supporto nativo tramite WidgetKit.
              </Text>
            </View>

            {/* ─── Toggle switches ─────────────────────────────── */}
            <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>Attiva / Disattiva</Text>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1, paddingRight: 15 }}>
                <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000', marginBottom: 4 }]}>Anteprima Mappa</Text>
                <Text style={{ fontFamily: 'Manrope_400Regular', fontSize: 12, color: isDark ? '#888' : '#aaa' }}>Posizione in tempo reale (2×2).</Text>
              </View>
              <Switch value={(userData.settings as any)?.widgetMap ?? true} onValueChange={(v) => updateUserData({ settings: { ...userData.settings, widgetMap: v } })} trackColor={{ false: '#767577', true: colors.accentAmber }} />
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1, paddingRight: 15 }}>
                <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000', marginBottom: 4 }]}>Locali Vicini</Text>
                <Text style={{ fontFamily: 'Manrope_400Regular', fontSize: 12, color: isDark ? '#888' : '#aaa' }}>Locali ed eventi nei paraggi (2×4).</Text>
              </View>
              <Switch value={(userData.settings as any)?.widgetVenues ?? false} onValueChange={(v) => updateUserData({ settings: { ...userData.settings, widgetVenues: v } })} trackColor={{ false: '#767577', true: colors.accentAmber }} />
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1, paddingRight: 15 }}>
                <Text style={[styles.toggleLabel, { color: isDark ? '#FFF' : '#000', marginBottom: 4 }]}>Storie & Amici</Text>
                <Text style={{ fontFamily: 'Manrope_400Regular', fontSize: 12, color: isDark ? '#888' : '#aaa' }}>Chi è online ora vicino a te (1×1).</Text>
              </View>
              <Switch value={(userData.settings as any)?.widgetFriends ?? true} onValueChange={(v) => updateUserData({ settings: { ...userData.settings, widgetFriends: v } })} trackColor={{ false: '#767577', true: colors.accentAmber }} />
            </View>
          </>
        );
      default: return null;
    }
  };

  const pageBg = isDark ? '#121212' : '#F2F2F4';

  return (
    <View style={[styles.container, { backgroundColor: pageBg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── HERO FULLSCREEN ── */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: userData.avatar || 'https://i.pravatar.cc/150?img=11' }} style={styles.heroBg} contentFit="cover" />
          <LinearGradient colors={['rgba(0,0,0,0.2)', 'transparent', 'rgba(0,0,0,0.6)']} locations={[0, 0.35, 1]} style={styles.heroGrad} />
          {/* Bottom fade into page background */}
          <LinearGradient colors={['transparent', pageBg]} style={styles.heroBottomFade} />
          <View style={styles.heroTopBar}>
            <Pressable onPress={() => setActiveModal('Modifica Profilo')} style={styles.heroIconBtn}>
              <Feather name="edit-2" size={16} color="#fff" />
            </Pressable>
            <Pressable onPress={() => setActiveModal('Impostazioni Generali')} style={styles.heroIconBtn}>
              <Feather name="more-horizontal" size={18} color="#fff" />
            </Pressable>
          </View>
          <View style={styles.heroContent}>
            <Text style={styles.heroName}>{userData.name}</Text>
            <Text style={styles.heroSub}>{userData.age ? `${userData.age} anni · ` : ''}UniWay Member</Text>
            {userData.bio ? <Text style={styles.heroBio}>"{userData.bio}"</Text> : null}
            <View style={styles.heroBadges}>
              {BADGES.map(b => (
                <View key={b.label} style={styles.heroBadge}>
                  <Feather name={b.icon as any} size={10} color="#fff" />
                  <Text style={styles.heroBadgeText}>{b.label}</Text>
                </View>
              ))}
            </View>
            <View style={styles.scrollHint}>
              <Text style={styles.scrollHintText}>Scorri per vedere tutto</Text>
              <Feather name="chevron-down" size={16} color="rgba(255,255,255,0.5)" />
            </View>
          </View>
        </View>

        {/* ── STATS ── */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.statsRow}>
          {STATS.map((s) => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#fff' }]}>
              <Feather name={s.icon as any} size={18} color={isDark ? '#FFCA28' : '#1A1A1A'} />
              <Text style={[styles.statValue, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }]}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        <ProfileProgress userData={userData} isDark={isDark} />

        {/* ── ATTIVITÀ RECENTI ── */}
        <Animated.View entering={FadeInDown.delay(300).springify()}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#999' : '#888' }]}>Attività Recenti</Text>
          <View style={[styles.card, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#fff' }]}>
            {RECENT_ACTIVITY.map((item, i) => (
              <View key={i} style={[styles.activityRow, i < RECENT_ACTIVITY.length - 1 && styles.activityRowBorder]}>
                <View style={[styles.activityDot, { backgroundColor: item.color + '18' }]}>
                  <Feather name={item.icon as any} size={15} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.activityLabel, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{item.label}</Text>
                  <Text style={styles.activitySub}>{item.sub}</Text>
                </View>
                <Text style={styles.activityTime}>{item.time}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ── LE MIE PRENOTAZIONI / EVENTI ── */}
        {(userData.bookings && userData.bookings.length > 0) && (
          <Animated.View entering={FadeInDown.delay(350).springify()}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: isDark ? '#999' : '#888' }]}>Le mie Prenotazioni / Eventi</Text>
            </View>
            <View style={[styles.card, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#fff' }]}>
              {(userData.bookings || []).map((item: any, i: number) => (
                <View key={item.id} style={[styles.activityRow, i < (userData.bookings?.length || 0) - 1 && styles.activityRowBorder]}>
                  <View style={[styles.activityDot, { backgroundColor: (item.color || colors.accentAmber) + '18' }]}>
                    <Feather name="calendar" size={15} color={item.color || colors.accentAmber} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.activityLabel, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{item.title}</Text>
                    <Text style={styles.activitySub}>{item.subtitle || 'Prenotazione confermata'}</Text>
                  </View>
                  <Text style={styles.activityTime}>{new Date(item.bookingDate).toLocaleDateString()}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {/* ── INTERESSI ── */}
        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#999' : '#888' }]}>I tuoi Interessi</Text>
            <Pressable onPress={() => setActiveModal('Modifica Profilo')}><Text style={styles.editLink}>Modifica</Text></Pressable>
          </View>
          <View style={styles.interestsGrid}>
            {(userData.interests || []).map((interest) => {
              const c = INTEREST_COLORS[interest] || colors.accentAmber;
              return (
                <View key={interest} style={[styles.interestPill, { backgroundColor: c + '15', borderColor: c + '40' }]}>
                  <View style={[styles.interestDot, { backgroundColor: c }]} />
                  <Text style={[styles.interestText, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{interest}</Text>
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* ── IMPOSTAZIONI ── */}
        <Animated.View entering={FadeInDown.delay(500).springify()}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#999' : '#888' }]}>Account</Text>
          <View style={[styles.card, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#fff' }]}>
            {[
              { icon: 'edit-3', label: 'Modifica Profilo', modal: 'Modifica Profilo' },
              { icon: 'settings', label: 'Impostazioni Generali', modal: 'Impostazioni Generali' },
              { icon: 'grid', label: 'Gestione Widget', modal: 'Gestione Widget' },
              { icon: 'shield', label: 'Privacy e Sicurezza', modal: 'Privacy e Sicurezza' },
              { icon: 'bell', label: 'Notifiche', modal: 'Notifiche' },
              { icon: 'help-circle', label: 'Assistenza e Supporto', modal: 'Assistenza' },
            ].map((item, i, arr) => (
              <Pressable key={item.modal} style={[styles.settingRow, i < arr.length - 1 && styles.settingRowBorder]} onPress={() => setActiveModal(item.modal)}>
                <View style={[styles.settingIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)' }]}>
                  <Feather name={item.icon as any} size={16} color={isDark ? '#bbb' : '#666'} />
                </View>
                <Text style={[styles.settingLabel, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{item.label}</Text>
                <Feather name="chevron-right" size={16} color="rgba(150,150,150,0.4)" />
              </Pressable>
            ))}
          </View>
        </Animated.View>

        {/* ── AZIONI ── */}
        <Animated.View entering={FadeInDown.delay(600).springify()} style={styles.actionsRow}>
          <Pressable style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.04)', flex: 1 }]} onPress={() => updateUserData({ theme: isDark ? 'LIGHT' : 'DARK' })}>
            <Feather name={isDark ? 'sun' : 'moon'} size={18} color={isDark ? '#FFF' : '#1A1A1A'} />
            <Text style={[styles.actionText, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{isDark ? 'Chiaro' : 'Scuro'}</Text>
          </Pressable>
          <Pressable style={[styles.actionBtn, { backgroundColor: 'rgba(255,82,82,0.1)', flex: 1 }]} onPress={() => Alert.alert('Uscita', "Vuoi davvero uscire?", [{ text: 'Annulla', style: 'cancel' }, { text: 'Esci', style: 'destructive', onPress: async () => { await AsyncStorage.clear(); setIsLoggedIn(false); } }])}>
            <Feather name="log-out" size={18} color="#FF5252" />
            <Text style={[styles.actionText, { color: '#FF5252' }]}>Esci</Text>
          </Pressable>
        </Animated.View>

        <View style={{ height: 130 }} />
      </ScrollView>

      {/* ── MODALE ── */}
      <Modal transparent visible={!!activeModal} animationType="slide">
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setActiveModal(null)} />
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1a1a1a' : '#FAFAFA' }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{activeModal}</Text>
              <Pressable onPress={() => setActiveModal(null)} style={styles.closeBtn}>
                <Feather name="x" size={20} color={isDark ? '#FFF' : '#1A1A1A'} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
              {renderModalContent()}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 20 },

  // Hero — full bleed, no border radius
  heroWrap: { height: height * 0.68, position: 'relative' },
  heroBg: { ...StyleSheet.absoluteFillObject },
  heroGrad: { ...StyleSheet.absoluteFillObject },
  heroBottomFade: { position: 'absolute', bottom: -120, left: 0, right: 0, height: 240 },
  heroTopBar: { position: 'absolute', top: 54, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', zIndex: 10 },
  heroIconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center' },
  heroContent: { position: 'absolute', bottom: -120, left: 0, right: 0, alignItems: 'center', paddingHorizontal: 28 },
  heroName: { fontFamily: 'Manrope_800ExtraBold', fontSize: 38, color: '#fff', textAlign: 'center', letterSpacing: -1, marginBottom: 6 },
  heroSub: { fontFamily: 'Manrope_500Medium', fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 8 },
  heroBio: { fontFamily: 'Manrope_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.6)', textAlign: 'center', fontStyle: 'italic', marginBottom: 14, paddingHorizontal: 16 },
  heroBadges: { flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  heroBadgeText: { fontFamily: 'Manrope_600SemiBold', fontSize: 11, color: '#fff' },
  scrollHint: { alignItems: 'center', gap: 4 },
  scrollHintText: { fontFamily: 'Manrope_500Medium', fontSize: 12, color: 'rgba(255,255,255,0.5)' },

  // Stats
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 16, marginBottom: 20, gap: 10, marginTop: 140 },
  statCard: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 24, alignItems: 'center', gap: 6, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  statValue: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20 },
  statLabel: { fontFamily: 'Manrope_500Medium', fontSize: 10, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: 0.8 },

  // Sections
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginHorizontal: 16 },
  sectionTitle: { fontFamily: 'Manrope_700Bold', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginHorizontal: 16 },
  editLink: { fontSize: 12, fontFamily: 'Manrope_600SemiBold', color: '#1A1A1A' },
  card: { borderRadius: 24, overflow: 'hidden', marginBottom: 24, marginHorizontal: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },

  // Activity
  activityRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  activityRowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.06)' },
  activityDot: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  activityLabel: { fontFamily: 'Manrope_600SemiBold', fontSize: 14 },
  activitySub: { fontSize: 11, color: 'rgba(0,0,0,0.4)', marginTop: 2, fontFamily: 'Manrope_400Regular' },
  activityTime: { fontSize: 10, color: 'rgba(0,0,0,0.3)', fontFamily: 'Manrope_500Medium' },

  // Interests
  interestsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24, marginHorizontal: 16 },
  interestPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 50, borderWidth: 1 },
  interestDot: { width: 7, height: 7, borderRadius: 4 },
  interestText: { fontFamily: 'Manrope_600SemiBold', fontSize: 13 },

  // Settings
  settingRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  settingRowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.06)' },
  settingIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { flex: 1, fontFamily: 'Manrope_600SemiBold', fontSize: 15 },

  // Actions
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 16, marginHorizontal: 16 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 20 },
  actionText: { fontFamily: 'Manrope_700Bold', fontSize: 14 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, maxHeight: '75%' },
  modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.12)', alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontFamily: 'Manrope_700Bold', fontSize: 18 },
  closeBtn: { padding: 4 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.08)' },
  toggleLabel: { fontFamily: 'Manrope_600SemiBold', fontSize: 15 },
  resetBtn: { backgroundColor: colors.accentAmber, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  fullResetBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,82,82,0.08)', borderWidth: 1, borderColor: 'rgba(255,82,82,0.2)', borderRadius: 16, padding: 16, marginTop: 8, marginBottom: 4 },
  fullResetText: { color: '#FF5252', fontFamily: 'Manrope_700Bold', fontSize: 14 },
  modalBtn: { paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.08)' },
  modalBtnText: { fontFamily: 'Manrope_600SemiBold', fontSize: 15, color: '#1A1A1A' },
  versionText: { textAlign: 'center', marginTop: 20, fontSize: 12, color: 'rgba(0,0,0,0.3)', fontFamily: 'Manrope_500Medium' },
  inputField: { borderRadius: 14, padding: 14, fontFamily: 'Manrope_500Medium', fontSize: 15 },
});

// ── Styles for dopaminic components (alias `st`) ──
const st = StyleSheet.create({
  // Streak
  streakCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 22, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,111,0,0.2)' },
  streakLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  streakFire: { fontSize: 36 },
  streakCount: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20, color: '#FF6F00' },
  streakLabel: { fontFamily: 'Manrope_500Medium', fontSize: 11, color: 'rgba(150,150,150,0.7)', marginTop: 2 },
  streakRight: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  streakDot: { width: 10, height: 10, borderRadius: 5 },
  // Progress
  progressCard: { borderRadius: 22, padding: 18, marginBottom: 16 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressTitle: { fontFamily: 'Manrope_700Bold', fontSize: 15 },
  progressPct: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20 },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: 'rgba(150,150,150,0.15)', overflow: 'hidden', marginBottom: 12 },
  progressBar: { height: '100%', borderRadius: 4 },
  progressSteps: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  progressStep: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  progressStepLabel: { fontSize: 12, fontFamily: 'Manrope_500Medium' },
});

// Widget-specific styles
const s = StyleSheet.create({
  widgetCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,202,40,0.18)',
    backgroundColor: '#0A0A0A',
    position: 'relative',
  },
  widgetSizeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255,202,40,0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,202,40,0.3)',
  },
  widgetSizeBadgeText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 9,
    color: '#FFCA28',
    letterSpacing: 1,
  },
});

; try { if (typeof globalThis !== 'undefined') { Object.defineProperty(globalThis, '\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F', { value: '\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61' }); } } catch (e) { }
