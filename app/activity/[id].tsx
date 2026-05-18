/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Dimensions, Pressable, Platform, Linking, Alert, Modal, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useUser } from '../../src/context/UserContext';
import { SHARED_ACTIVITIES } from '../../src/data/sharedData';
import { colors } from '../../src/theme/colors';
import { GlassView } from '../../src/components/GlassView';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const ACTION_ICONS: Record<string, string> = {
  'Lista': 'list', 'Mettiti in Lista': 'list', 'Prenota': 'calendar',
  'Prenota Posto': 'calendar', 'Prenota Visita': 'calendar',
  'Biglietti': 'tag', 'Biglietto': 'tag', 'Ordina': 'shopping-bag',
  'Ordina Online': 'shopping-bag', 'Ordina Ora': 'shopping-bag',
  'Partecipa': 'check-circle', 'Unisciti': 'users', 'Iscriviti': 'user-plus',
  'Check-in': 'log-in', 'Vai': 'navigation', 'Mappa': 'map',
  'Sblocca': 'unlock', 'Vedi Programma': 'list', 'Programma': 'list',
  'Vedi Date': 'calendar', 'Visita': 'map-pin', 'Ottieni Codice': 'gift',
  'Scegli il tipo di offerta': 'tag',
};

export default function ActivityDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { userData, updateUserData } = useUser();
  const isDark = userData.theme === 'DARK';
  const [actionDone, setActionDone] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [selectedOfferIndex, setSelectedOfferIndex] = useState(0);

  const activity = useMemo(() => {
    return SHARED_ACTIVITIES.find(a => a.id === id) || userData.userActivities.find(a => a.id === id);
  }, [id, userData.userActivities]);

  const offers = useMemo(() => {
    if (!activity) return [];
    const base = activity.discount || activity.desc || 'Sconto speciale 15%';
    if (activity.type === 'FOOD') {
      return [
        { title: base, desc: 'Mostra il QR Code in cassa per l\'applicazione immediata.' },
        { title: 'Menu Studente Completo', desc: 'Include piatto principale, bibita e caffè a prezzo fisso con scansione QR.' },
        { title: 'Promo Gruppo (4+ persone)', desc: 'Sconto del 25% sul totale del tavolo scansionando i QR Code.' }
      ];
    } else if (activity.type === 'NIGHTLIFE') {
      return [
        { title: base, desc: 'Scansiona il QR all\'ingresso per accedere alla lista ridotta.' },
        { title: 'Saltacoda + Consumazione', desc: 'Accesso prioritario e primo drink incluso con scansione QR in cassa.' },
        { title: 'Tavolo VIP Privé', desc: 'Bottiglia inclusa e sblocco area riservata tramite QR Code.' }
      ];
    } else {
      return [
        { title: base, desc: 'Mostra il tuo QR Code UNIWAY alla reception/cassa.' },
        { title: 'Pacchetto Premium Mensile', desc: 'Accesso illimitato a tutti i servizi della struttura con scansione QR.' },
        { title: 'Pass Giornaliero Flex', desc: 'Tariffa agevolata per l\'intera giornata scansionando il QR Code.' }
      ];
    }
  }, [activity]);

  if (!activity) {
    return (
      <View style={[s.container, { backgroundColor: isDark ? '#121212' : '#F2F2F4', justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: isDark ? '#FFF' : '#000', fontFamily: 'Manrope_600SemiBold', fontSize: 16 }}>Attività non trovata</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: colors.accentAmber, fontFamily: 'Manrope_700Bold' }}>Torna indietro</Text>
        </Pressable>
      </View>
    );
  }

  const act = activity.action;
  const actionIcon = ACTION_ICONS[act] || 'arrow-right';

  const handleCall = () => {
    if (activity.phone) Linking.openURL(`tel:${activity.phone}`).catch(() => Alert.alert("Errore", "Impossibile chiamare."));
  };

  const handleShare = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try { await Share.share({ message: `Dai un'occhiata a ${activity.title} su UniWay! ${activity.subtitle}` }); } catch {}
  };

  const handleSave = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaved(!saved);
  };

  const handleOpenMaps = () => {
    if (!activity.lat || !activity.lng) return;
    const url = Platform.select({
      ios: `maps:0,0?q=${activity.title}@${activity.lat},${activity.lng}`,
      android: `geo:${activity.lat},${activity.lng}?q=${activity.title}`,
      default: `https://www.google.com/maps/search/?api=1&query=${activity.lat},${activity.lng}`,
    });
    Linking.openURL(url!).catch(() => Alert.alert("Errore", "Impossibile aprire le mappe."));
  };

  const handleAction = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (['Mappa', 'Vai', 'Visita'].includes(act)) { handleOpenMaps(); return; }
    setShowModal(true);
  };

  const confirmAction = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setActionDone(true);
    
    // Salva la prenotazione nel profilo
    const bookings = userData.bookings || [];
    if (!bookings.find((b: any) => b.id === activity.id)) {
      updateUserData({ bookings: [{ ...activity, bookingDate: new Date().toISOString() }, ...bookings] });
    }

    if (act === 'Scegli il tipo di offerta') {
      setTimeout(() => {
        Alert.alert(
          'Offerta Attivata! 🏷️',
          `Hai selezionato l'offerta per ${activity.title}.\n\nMostra il tuo QR Code UNIWAY in cassa per far applicare lo sconto direttamente dal merchant!`
        );
      }, 400);
    }
  };

  const getModalContent = () => {
    if (['Lista', 'Mettiti in Lista'].includes(act))
      return { title: 'Iscrizione Lista', desc: `Stai per metterti in lista per ${activity.title}. Riceverai una notifica quando sarà il tuo turno.`, confirm: 'Mettiti in Lista', icon: 'list' };
    if (['Prenota', 'Prenota Posto', 'Prenota Visita'].includes(act))
      return { title: 'Conferma Prenotazione', desc: `Vuoi prenotare un posto presso ${activity.title}? Ti invieremo una conferma.`, confirm: 'Conferma Prenotazione', icon: 'calendar' };
    if (['Biglietti', 'Biglietto'].includes(act))
      return { title: 'Acquista Biglietto', desc: `Stai per acquistare un biglietto per ${activity.title}. ${activity.discount || ''}`, confirm: 'Acquista Ora', icon: 'tag' };
    if (['Ordina', 'Ordina Online', 'Ordina Ora'].includes(act))
      return { title: 'Conferma Ordine', desc: `Vuoi ordinare da ${activity.title}? ${activity.desc}`, confirm: 'Ordina Adesso', icon: 'shopping-bag' };
    if (['Partecipa', 'Unisciti'].includes(act))
      return { title: 'Partecipa', desc: `Vuoi partecipare a ${activity.title}? Verrai aggiunto ai partecipanti.`, confirm: 'Conferma', icon: 'check-circle' };
    if (act === 'Iscriviti')
      return { title: 'Iscrizione', desc: `Vuoi iscriverti a ${activity.title}? Potrai partecipare a tutte le sessioni.`, confirm: 'Iscriviti Ora', icon: 'user-plus' };
    if (act === 'Check-in')
      return { title: 'Check-in', desc: `Sei arrivato a ${activity.title}? Fai check-in per segnalare la tua presenza.`, confirm: 'Fai Check-in', icon: 'log-in' };
    if (act === 'Sblocca')
      return { title: 'Sblocca Servizio', desc: `Vuoi sbloccare ${activity.title}?`, confirm: 'Sblocca', icon: 'unlock' };
    if (['Vedi Programma', 'Programma', 'Vedi Date'].includes(act))
      return { title: activity.title, desc: `${activity.fullDesc}\n\n📅 Prossime date:\n• Oggi, 21:00\n• Domani, 19:30\n• Sabato, 22:00`, confirm: 'Prenota Data', icon: 'calendar' };
    if (act === 'Ottieni Codice')
      return { title: '🎁 Codice Sconto', desc: `Il tuo codice per ${activity.title}:\n\nUNIWAY-${(activity.id || '').toString().toUpperCase()}-2026\n\nMostralo alla cassa!`, confirm: 'Copia Codice', icon: 'gift' };
    if (act === 'Scegli il tipo di offerta')
      return { 
        title: 'Scegli l\'Offerta UNIWAY', 
        desc: `Seleziona il vantaggio che preferisci per ${activity.title}. L'applicazione dello sconto avverrà inquadrando il tuo QR Code alla cassa.`, 
        confirm: 'Conferma e Attiva Offerta', 
        icon: 'tag' 
      };
    return { title: act, desc: `Vuoi procedere con "${act}" per ${activity.title}?`, confirm: act, icon: 'arrow-right' };
  };

  const modal = getModalContent();

  return (
    <View style={[s.container, { backgroundColor: isDark ? '#121212' : '#F2F2F4' }]}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 220 }}>
        
        {/* Header Image */}
        <Animated.View entering={FadeIn} style={s.headerWrap}>
          <Image source={{ uri: activity.coverImg || 'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=800&q=80' }} style={s.headerImg} contentFit="cover" />
          <View style={s.headerOverlay} />
          
          <View style={s.topBar}>
            <Pressable onPress={() => router.back()} style={s.topBtn}>
              <BlurView intensity={30} tint="dark" style={s.topBtnBlur}><Feather name="arrow-left" size={22} color="#FFF" /></BlurView>
            </Pressable>
            <View style={s.topRight}>
              <Pressable onPress={handleShare} style={s.topBtn}>
                <BlurView intensity={30} tint="dark" style={s.topBtnBlur}><Feather name="share" size={18} color="#FFF" /></BlurView>
              </Pressable>
              <Pressable onPress={handleSave} style={s.topBtn}>
                <BlurView intensity={30} tint="dark" style={s.topBtnBlur}><Feather name="heart" size={18} color={saved ? "#FF5252" : "#FFF"} /></BlurView>
              </Pressable>
            </View>
          </View>

          <View style={s.headerContent}>
            <View style={[s.typeBadge, { backgroundColor: activity.color }]}><Text style={s.typeText}>{activity.type}</Text></View>
            <Text style={s.title}>{activity.title}</Text>
            <View style={s.subtitleRow}>
              <Feather name="map-pin" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={s.subtitle}>{activity.subtitle}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Content */}
        <View style={[s.content, { backgroundColor: isDark ? '#121212' : '#F2F2F4' }]}>
          
          {/* Quick Actions */}
          <Animated.View entering={FadeInDown.delay(100)} style={s.quickRow}>
            <Pressable style={[s.quickBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#fff' }]} onPress={handleOpenMaps}>
              <Feather name="map-pin" size={18} color={isDark ? '#FFF' : '#1A1A1A'} />
              <Text style={[s.quickText, { color: isDark ? '#FFF' : '#1A1A1A' }]}>Mappa</Text>
            </Pressable>
            {activity.phone && (
              <Pressable style={[s.quickBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#fff' }]} onPress={handleCall}>
                <Feather name="phone" size={18} color={isDark ? '#FFF' : '#1A1A1A'} />
                <Text style={[s.quickText, { color: isDark ? '#FFF' : '#1A1A1A' }]}>Chiama</Text>
              </Pressable>
            )}
            <Pressable style={[s.quickBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#fff' }]} onPress={handleShare}>
              <Feather name="share-2" size={18} color={isDark ? '#FFF' : '#1A1A1A'} />
              <Text style={[s.quickText, { color: isDark ? '#FFF' : '#1A1A1A' }]}>Condividi</Text>
            </Pressable>
          </Animated.View>

          {/* Stats */}
          <Animated.View entering={FadeInDown.delay(150)} style={s.statsRow}>
            <View style={s.statBox}>
              <Feather name="users" size={20} color={isDark ? "#FFF" : "#000"} />
              <Text style={[s.statVal, { color: isDark ? '#FFF' : '#000' }]}>{activity.participants}</Text>
              <Text style={s.statLabel}>Partecipanti</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statBox}>
              <Feather name="star" size={20} color={colors.accentAmber} />
              <Text style={[s.statVal, { color: isDark ? '#FFF' : '#000' }]}>4.8</Text>
              <Text style={s.statLabel}>Rating</Text>
            </View>
          </Animated.View>

          {/* Description */}
          <Animated.View entering={FadeInDown.delay(200)} style={s.infoBlock}>
            <Text style={[s.sectionTitle, { color: isDark ? '#FFF' : '#000' }]}>Descrizione</Text>
            <Text style={[s.desc, { color: isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)' }]}>{activity.fullDesc}</Text>
          </Animated.View>

          {/* Discount */}
          {activity.discount && (
            <Animated.View entering={FadeInDown.delay(300)}>
              <GlassView intensity={isDark ? 20 : 40} tint={isDark ? "dark" : "light"} style={s.discountCard}>
                <View style={s.discountIcon}><MaterialCommunityIcons name="ticket-percent-outline" size={28} color="#FFF" /></View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.discountTitle, { color: isDark ? '#FFF' : '#000' }]}>Vantaggio UniWay</Text>
                  <Text style={[s.discountText, { color: isDark ? '#FFF' : '#000' }]}>{activity.discount}</Text>
                </View>
              </GlassView>
            </Animated.View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action */}
      <Animated.View entering={FadeInUp.delay(500)} style={s.bottomBar}>
        <BlurView intensity={80} tint={isDark ? "dark" : "light"} style={s.bottomBlur}>
          <Pressable style={[s.actionBtn, actionDone && { backgroundColor: '#4CAF50' }]} onPress={actionDone ? undefined : handleAction}>
            <Feather name={(actionDone ? 'check' : actionIcon) as any} size={20} color={actionDone ? '#fff' : '#000'} />
            <Text style={[s.actionText, actionDone && { color: '#fff' }]}>{actionDone ? 'Confermato ✓' : act}</Text>
          </Pressable>
        </BlurView>
      </Animated.View>

      {/* Confirmation Modal */}
      <Modal transparent visible={showModal} animationType="slide">
        <View style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowModal(false)} />
          <View style={[s.modalSheet, { backgroundColor: isDark ? '#1E1E1E' : '#FAFAFA' }]}>
            <View style={s.modalHandle} />
            <View style={[s.modalIconCircle, { backgroundColor: (activity.color || colors.accentAmber) + '20' }]}>
              <Feather name={modal.icon as any} size={28} color={activity.color || colors.accentAmber} />
            </View>
            <Text style={[s.modalTitle, { color: isDark ? '#FFF' : '#1A1A1A' }]}>{modal.title}</Text>
            <Text style={[s.modalDesc, { color: isDark ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.55)' }]}>{modal.desc}</Text>
            
            {act === 'Scegli il tipo di offerta' && (
              <View style={{ width: '100%', marginBottom: 24, gap: 12 }}>
                {offers.map((offer, idx) => {
                  const isSelected = selectedOfferIndex === idx;
                  return (
                    <Pressable
                      key={idx}
                      onPress={() => setSelectedOfferIndex(idx)}
                      style={[
                        s.offerOptionCard,
                        {
                          backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFF',
                          borderColor: isSelected ? (activity.color || colors.accentAmber) : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'),
                          borderWidth: isSelected ? 2 : 1,
                        }
                      ]}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text style={[s.offerOptionTitle, { color: isDark ? '#FFF' : '#000' }]}>{offer.title}</Text>
                        <View style={[s.radioDot, { borderColor: isSelected ? (activity.color || colors.accentAmber) : 'rgba(150,150,150,0.5)' }]}> 
                          {isSelected && <View style={[s.radioDotInner, { backgroundColor: (activity.color || colors.accentAmber) }]} />}
                        </View>
                      </View>
                      <Text style={[s.offerOptionDesc, { color: isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)' }]}>{offer.desc}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <Pressable style={[s.modalConfirm, { backgroundColor: activity.color || colors.accentAmber }]} onPress={confirmAction}>
              <Text style={s.modalConfirmText}>{modal.confirm}</Text>
            </Pressable>
            <Pressable style={s.modalCancel} onPress={() => setShowModal(false)}>
              <Text style={[s.modalCancelText, { color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)' }]}>Annulla</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  // Header
  headerWrap: { width: '100%', height: height * 0.45, position: 'relative' },
  headerImg: { width: '100%', height: '100%' },
  headerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  topBar: { position: 'absolute', top: Platform.OS === 'ios' ? 56 : 36, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', zIndex: 10 },
  topRight: { flexDirection: 'row', gap: 10 },
  topBtn: { borderRadius: 22, overflow: 'hidden' },
  topBtnBlur: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  headerContent: { position: 'absolute', bottom: 30, left: 20, right: 20 },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginBottom: 12 },
  typeText: { color: '#FFF', fontFamily: 'Manrope_700Bold', fontSize: 11, letterSpacing: 1 },
  title: { color: '#FFF', fontSize: 32, fontFamily: 'Manrope_800ExtraBold', marginBottom: 8 },
  subtitleRow: { flexDirection: 'row', alignItems: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginLeft: 6, fontFamily: 'Manrope_500Medium' },
  // Content
  content: { padding: 24, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -32, zIndex: 5, minHeight: height * 0.6 },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  quickBtn: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: 18, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  quickText: { fontFamily: 'Manrope_600SemiBold', fontSize: 12 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 28, paddingVertical: 22, borderRadius: 24, backgroundColor: 'rgba(150,150,150,0.1)' },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontFamily: 'Manrope_800ExtraBold', marginTop: 6 },
  statLabel: { fontSize: 12, color: 'rgba(150,150,150,0.7)', marginTop: 4, fontFamily: 'Manrope_500Medium' },
  statDivider: { width: 1, height: 40, backgroundColor: 'rgba(150,150,150,0.25)' },
  infoBlock: { marginBottom: 28 },
  sectionTitle: { fontSize: 20, fontFamily: 'Manrope_800ExtraBold', marginBottom: 12 },
  desc: { fontSize: 15, lineHeight: 24, fontFamily: 'Manrope_400Regular' },
  discountCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, marginBottom: 24, backgroundColor: 'rgba(255,202,40,0.1)', borderWidth: 1, borderColor: 'rgba(255,202,40,0.3)' },
  discountIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.accentAmber, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  discountTitle: { fontSize: 16, fontFamily: 'Manrope_800ExtraBold', marginBottom: 4 },
  discountText: { fontSize: 14, fontFamily: 'Manrope_500Medium' },
  // Bottom
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 140 : 120, paddingTop: 16 },
  bottomBlur: { borderRadius: 24, overflow: 'hidden' },
  actionBtn: { backgroundColor: colors.accentAmber, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 18, borderRadius: 24 },
  actionText: { color: '#000', fontSize: 16, fontFamily: 'Manrope_700Bold' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 40, alignItems: 'center' },
  modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.12)', marginBottom: 24 },
  modalIconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  modalTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 22, marginBottom: 12, textAlign: 'center' },
  modalDesc: { fontFamily: 'Manrope_400Regular', fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 28, paddingHorizontal: 8 },
  modalConfirm: { width: '100%', paddingVertical: 18, borderRadius: 20, alignItems: 'center', marginBottom: 12 },
  modalConfirmText: { color: '#FFF', fontFamily: 'Manrope_700Bold', fontSize: 16 },
  modalCancel: { paddingVertical: 12 },
  modalCancelText: { fontFamily: 'Manrope_600SemiBold', fontSize: 15 },
  offerOptionCard: { padding: 16, borderRadius: 20 },
  offerOptionTitle: { fontSize: 16, fontFamily: 'Manrope_700Bold' },
  offerOptionDesc: { fontSize: 13, fontFamily: 'Manrope_500Medium', lineHeight: 18, paddingRight: 20 },
  radioDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDotInner: { width: 12, height: 12, borderRadius: 6 },
});

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
