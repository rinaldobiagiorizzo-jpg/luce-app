import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Dimensions, Alert, Modal, Switch, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import Animated, { FadeInDown, SlideInUp } from 'react-native-reanimated';
import { colors } from '../src/theme/colors';
import { useUser } from '../src/context/UserContext';
import { GlassView } from '../src/components/GlassView';
import { TopBar } from '../src/components/TopBar';

const { width, height } = Dimensions.get('window');

export default function ProfiloScreen() {
  const { userData, updateUserData } = useUser();
  const isDark = userData.theme === 'DARK';

  const [activeModal, setActiveModal] = useState<string | null>(null);

  const STATS = [
    { label: 'Attività', value: userData.userActivities.length + 12, icon: 'activity' },
    { label: 'Interessi', value: userData.interests.length, icon: 'heart' },
    { label: 'Membro da', value: '3 mesi', icon: 'calendar' },
  ];

  const handleLogout = () => {
    Alert.alert(
      "Uscita",
      "Vuoi davvero uscire dall'account Luce?",
      [
        { text: "Annulla", style: "cancel" },
        { text: "Esci", style: "destructive", onPress: () => Alert.alert("Disconnesso", "Sei uscito con successo.") }
      ]
    );
  };

  const handleEditProfile = () => {
    setActiveModal('Modifica Profilo');
  };

  const renderSettingsModal = () => {
    if (!activeModal) return null;

    const renderContent = () => {
      switch (activeModal) {
        case 'Impostazioni Generali':
          return (
            <>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Tema Scuro</Text>
                <Switch 
                  value={isDark} 
                  onValueChange={() => updateUserData({ theme: isDark ? 'LIGHT' : 'DARK' })} 
                  trackColor={{ false: "#767577", true: colors.accentAmber }}
                />
              </View>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Mostra sulla Mappa</Text>
                <Switch 
                  value={userData.settings?.showOnMap ?? true} 
                  onValueChange={(val) => updateUserData({ settings: { ...userData.settings, showOnMap: val } })}
                  trackColor={{ false: "#767577", true: colors.accentAmber }}
                />
              </View>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Lingua App (Italiano)</Text>
              </View>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Reset Onboarding (Dev)</Text>
                <Pressable 
                  onPress={() => { 
                    updateUserData({ hasSeenOnboarding: false }); 
                    Alert.alert('Reset Completato', 'Fai un reload completo per vedere di nuovo il tutorial.'); 
                  }}
                  style={{ backgroundColor: colors.accentAmber, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
                >
                  <Text style={{ fontWeight: 'bold' }}>Reset</Text>
                </Pressable>
              </View>
            </>
          );
        case 'Privacy e Sicurezza':
          return (
            <>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Condividi Posizione Esatta</Text>
                <Switch 
                  value={userData.settings?.locationSharing ?? false} 
                  onValueChange={(val) => updateUserData({ settings: { ...userData.settings, locationSharing: val } })}
                  trackColor={{ false: "#767577", true: colors.accentAmber }}
                />
              </View>
              <Pressable style={styles.settingButton} onPress={() => Alert.alert('Inviata', 'Email per reset password inviata.')}>
                <Text style={styles.settingButtonText}>Cambia Password</Text>
              </Pressable>
              <Pressable style={[styles.settingButton, { backgroundColor: 'rgba(255,82,82,0.1)', borderBottomWidth: 0 }]} onPress={() => Alert.alert('Attenzione', 'Funzione disabilitata per sicurezza.')}>
                <Text style={[styles.settingButtonText, { color: '#FF5252' }]}>Elimina Account</Text>
              </Pressable>
            </>
          );
        case 'Notifiche':
          return (
            <>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Notifiche Push</Text>
                <Switch 
                  value={userData.settings?.pushNotifications ?? true} 
                  onValueChange={(val) => updateUserData({ settings: { ...userData.settings, pushNotifications: val } })}
                  trackColor={{ false: "#767577", true: colors.accentAmber }}
                />
              </View>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Avvisi Eventi Vicini</Text>
                <Switch 
                  value={userData.settings?.eventAlerts ?? true} 
                  onValueChange={(val) => updateUserData({ settings: { ...userData.settings, eventAlerts: val } })}
                  trackColor={{ false: "#767577", true: colors.accentAmber }}
                />
              </View>
              <View style={styles.settingToggleRow}>
                <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000' }]}>Promozioni Locali</Text>
                <Switch 
                  value={userData.settings?.promoAlerts ?? false} 
                  onValueChange={(val) => updateUserData({ settings: { ...userData.settings, promoAlerts: val } })}
                  trackColor={{ false: "#767577", true: colors.accentAmber }}
                />
              </View>
            </>
          );
        case 'Assistenza e Supporto':
          return (
            <>
              <Pressable style={styles.settingButton} onPress={() => Alert.alert('FAQ', 'Nessuna FAQ disponibile al momento.')}>
                <Text style={styles.settingButtonText}>Domande Frequenti (FAQ)</Text>
              </Pressable>
              <Pressable style={[styles.settingButton, { borderBottomWidth: 0 }]} onPress={() => Alert.alert('Supporto', 'Invia un\'email a support@luce.app')}>
                <Text style={styles.settingButtonText}>Contatta il Supporto</Text>
              </Pressable>
              <View style={{ alignItems: 'center', marginTop: 20 }}>
                <Text style={{ color: 'rgba(150,150,150,0.5)', fontFamily: 'Manrope_600SemiBold', fontSize: 12 }}>Luce App Versione 1.0.0</Text>
              </View>
            </>
          );
        case 'Modifica Profilo':
          return (
            <>
              <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000', marginBottom: 10 }]}>Nome Completo</Text>
              <TextInput 
                style={[styles.inputField, { color: isDark ? '#FFF' : '#000', backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}
                value={userData.name}
                onChangeText={(val) => updateUserData({ name: val })}
              />
              <Text style={[styles.settingLabelText, { color: isDark ? '#FFF' : '#000', marginBottom: 10, marginTop: 20 }]}>Foto Profilo</Text>
              <Pressable style={[styles.settingButton, { borderBottomWidth: 0 }]} onPress={() => Alert.alert('Avatar', 'Caricamento foto non supportato in web.')}>
                <Text style={styles.settingButtonText}>Cambia Foto Profilo</Text>
              </Pressable>
            </>
          );
        default:
          return null;
      }
    };

    return (
      <Modal transparent visible={!!activeModal} animationType="slide">
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setActiveModal(null)} />
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1a1a1a' : '#F5F5F5' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: isDark ? '#FFF' : '#000' }]}>{activeModal}</Text>
              <Pressable onPress={() => setActiveModal(null)} style={styles.closeModalBtn}>
                <Feather name="x" size={24} color={isDark ? '#FFF' : '#000'} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              {renderContent()}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <BlurView intensity={isDark ? 80 : 50} tint={isDark ? "dark" : "light"} style={styles.container}>
      <TopBar title="IL TUO PROFILO" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HEADER ── */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.header}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: userData.avatar || 'https://i.pravatar.cc/150?img=11' }} style={styles.avatar} />
          </View>
          <Text style={[styles.name, { color: isDark ? '#FFF' : '#000' }]}>{userData.name}</Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)' }]}>
            {userData.age ? `${userData.age} anni · ` : ''}Utente
          </Text>
          {userData.bio ? (
            <Text style={[styles.bio, { color: isDark ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.8)' }]}>
              "{userData.bio}"
            </Text>
          ) : null}
        </Animated.View>

        {/* ── STATS ── */}
        <View style={styles.statsRow}>
          {STATS.map((stat, i) => (
            <Animated.View key={stat.label} entering={FadeInDown.delay(300 + i * 100).springify()}>
              <GlassView intensity={40} tint={isDark ? "dark" : "light"} style={styles.statCard}>
                <Feather name={stat.icon as any} size={20} color={colors.accentAmber} />
                <Text style={[styles.statValue, { color: isDark ? '#FFF' : '#000' }]}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </GlassView>
            </Animated.View>
          ))}
        </View>

        {/* ── INFO SECTION ── */}
        <Animated.View entering={FadeInDown.delay(600)}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#BDBDBD' : '#424242' }]}>Informazioni</Text>
          </View>
          <GlassView intensity={30} tint={isDark ? "dark" : "light"} style={styles.infoList}>

            <View style={styles.infoItem}>
              <Feather name="map-pin" size={20} color={isDark ? '#AAA' : '#666'} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>Città</Text>
                <Text style={[styles.infoValue, { color: isDark ? '#FFF' : '#000' }]}>Roma, Italia</Text>
              </View>
            </View>
          </GlassView>
        </Animated.View>

        {/* ── INTERESTS ── */}
        <Animated.View entering={FadeInDown.delay(700)}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#BDBDBD' : '#424242' }]}>I tuoi Interessi</Text>
          </View>
          <View style={styles.interestsGrid}>
            {userData.interests.map((interest, i) => (
              <GlassView key={interest} intensity={40} tint={isDark ? "dark" : "light"} style={styles.interestPill}>
                <Text style={[styles.interestText, { color: isDark ? '#FFF' : '#000' }]}>{interest}</Text>
              </GlassView>
            ))}
          </View>
        </Animated.View>

        {/* ── IMPOSTAZIONI ACCOUNT ── */}
        <Animated.View entering={FadeInDown.delay(750)}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#BDBDBD' : '#424242' }]}>Account e Impostazioni</Text>
          </View>
          <GlassView intensity={30} tint={isDark ? "dark" : "light"} style={styles.settingsList}>
            {[
              { icon: 'settings', label: 'Impostazioni Generali' },
              { icon: 'shield', label: 'Privacy e Sicurezza' },
              { icon: 'bell', label: 'Notifiche' },
              { icon: 'help-circle', label: 'Assistenza e Supporto' }
            ].map((item, index, arr) => (
              <Pressable 
                key={index} 
                style={[styles.settingItem, index === arr.length - 1 && { borderBottomWidth: 0 }]}
                onPress={() => setActiveModal(item.label)}
              >
                <View style={styles.settingLeft}>
                  <Feather name={item.icon as any} size={20} color={isDark ? '#AAA' : '#666'} />
                  <Text style={[styles.settingLabel, { color: isDark ? '#FFF' : '#000' }]}>{item.label}</Text>
                </View>
                <Feather name="chevron-right" size={20} color="rgba(150,150,150,0.4)" />
              </Pressable>
            ))}
          </GlassView>
        </Animated.View>

        {/* ── ACTIONS ── */}
        <View style={styles.actionsContainer}>
          <Pressable style={styles.actionButton} onPress={handleEditProfile}>
            <GlassView intensity={50} tint={isDark ? "dark" : "light"} style={styles.actionInner}>
              <Feather name="edit-3" size={20} color={isDark ? '#FFF' : '#000'} />
              <Text style={[styles.actionText, { color: isDark ? '#FFF' : '#000' }]}>Modifica Profilo</Text>
            </GlassView>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => updateUserData({ theme: isDark ? 'LIGHT' : 'DARK' })}>
            <GlassView intensity={50} tint={isDark ? "dark" : "light"} style={styles.actionInner}>
              <Feather name={isDark ? "sun" : "moon"} size={20} color={isDark ? '#FFF' : '#000'} />
              <Text style={[styles.actionText, { color: isDark ? '#FFF' : '#000' }]}>Tema {isDark ? 'Chiaro' : 'Scuro'}</Text>
            </GlassView>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={handleLogout}>
            <GlassView intensity={50} tint="dark" style={[styles.actionInner, { backgroundColor: 'rgba(255, 82, 82, 0.2)' }]}>
              <Feather name="log-out" size={20} color="#FF5252" />
              <Text style={[styles.actionText, { color: '#FF5252' }]}>Esci dall&apos;app</Text>
            </GlassView>
          </Pressable>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
      {renderSettingsModal()}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingTop: 120,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  name: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 28,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    textAlign: 'center',
  },
  bio: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
    marginTop: 16,
    paddingHorizontal: 32,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  statCard: {
    width: (width - 48 - 32) / 3,
    padding: 16,
    borderRadius: 24,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    marginTop: 8,
  },
  statLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 10,
    color: 'rgba(150, 150, 150, 0.7)',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoList: {
    padding: 20,
    borderRadius: 24,
    gap: 20,
    marginBottom: 32,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 16,
  },
  infoLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: 'rgba(150, 150, 150, 0.6)',
  },
  infoValue: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
    marginTop: 2,
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 40,
  },
  interestPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  interestText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
  },
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    width: '100%',
  },
  actionInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    gap: 12,
  },
  actionText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
  },
  settingsList: {
    borderRadius: 24,
    marginBottom: 40,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150,150,150,0.1)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
    marginLeft: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: height * 0.5,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
  },
  closeModalBtn: {
    padding: 4,
  },
  modalScroll: {
    paddingBottom: 40,
  },
  settingToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: 'rgba(150,150,150,0.2)',
  },
  settingLabelText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
  },
  settingButton: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: 'rgba(150,150,150,0.2)',
  },
  settingButtonText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 16,
    color: colors.accentAmber,
  },
  inputField: {
    borderRadius: 12,
    padding: 16,
    fontFamily: 'Manrope_500Medium',
    fontSize: 16,
  },
});
