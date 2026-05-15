/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 */
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  ActivityIndicator, Dimensions, KeyboardAvoidingView, Platform,
  Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View
} from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight, ZoomIn } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useUser } from '../src/context/UserContext';

const { width } = Dimensions.get('window');

const TOTAL_STEPS = 7;

// ─── Data Maps ───
const VIBES = [
  { id: 'fun', label: 'Divertimento', icon: 'smile' },
  { id: 'network', label: 'Networking', icon: 'users' },
  { id: 'study', label: 'Studio & Lavoro', icon: 'book-open' },
  { id: 'food', label: 'Food & Drink', icon: 'coffee' },
  { id: 'culture', label: 'Cultura & Arte', icon: 'map' },
];

const INTERESTS = [
  { id: 'clubbing', label: 'Clubbing' },
  { id: 'aperitivi', label: 'Aperitivi' },
  { id: 'mostre', label: 'Mostre' },
  { id: 'sport', label: 'Sport' },
  { id: 'tech', label: 'Tech & Startup' },
  { id: 'concerti', label: 'Concerti' },
  { id: 'cinema', label: 'Cinema' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'viaggi', label: 'Viaggi' },
  { id: 'moda', label: 'Moda' },
];

const ZONES = ['Roma Nord', 'Roma Sud', 'Roma Centro', 'Roma Est', 'Ovunque'];
const GENDERS = ['Uomo', 'Donna', 'Non Binario', 'Preferisco non dirlo'];

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <View style={s.progressWrap}>
      {Array.from({ length: total }).map((_, i) => (
        <Animated.View
          key={i}
          style={[
            s.progressSegment,
            {
              backgroundColor: i <= step ? '#FFCA28' : 'rgba(0,0,0,0.06)',
              flex: i === step ? 2 : 1,
            }
          ]}
        />
      ))}
    </View>
  );
}

// ─── Navigation Bar ───────────────────────────────────────────────────────────
function NavBar({
  onBack, onNext, nextEnabled = true, nextLabel = "Avanti", nextIcon = "arrow-right", showBack = true
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextIcon?: string;
  nextEnabled?: boolean;
  showBack?: boolean;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(300).springify()} style={s.navBar}>
      {showBack ? (
        <Pressable onPress={onBack} style={s.backBtn}>
          <Feather name="arrow-left" size={24} color="#1A1A1A" />
        </Pressable>
      ) : (
        <View style={s.backBtnHidden} />
      )}
      <Pressable
        style={[s.nextBtn, !nextEnabled && { opacity: 0.35, backgroundColor: 'rgba(0,0,0,0.05)', shadowOpacity: 0 }]}
        onPress={nextEnabled ? onNext : undefined}
      >
        <Text style={[s.nextBtnText, !nextEnabled && { color: 'rgba(0,0,0,0.3)' }]}>{nextLabel}</Text>
        <Feather name={nextIcon as any} size={20} color={nextEnabled ? "#000" : "rgba(0,0,0,0.3)"} />
      </Pressable>
    </Animated.View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function OnboardingScreen() {
  const { userData, completeOnboarding } = useUser();

  const [step, setStep] = useState(0);
  
  // States
  const [name, setName] = useState(userData.name || '');
  const [gender, setGender] = useState(userData.gender || '');
  const [age, setAge] = useState(userData.age || '');
  const [avatar, setAvatar] = useState<string | null>(userData.avatar || null);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>(userData.interests || []);
  const [zone, setZone] = useState('');
  const [bio, setBio] = useState(userData.bio || '');

  const toggleInterest = (id: string) =>
    setInterests(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const toggleVibe = (id: string) =>
    setSelectedVibes(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.85,
    });
    if (!result.canceled && result.assets?.[0]) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleFinish = () => {
    setStep(TOTAL_STEPS); // Trigger loading screen
    setTimeout(() => {
      completeOnboarding({
        name: name.trim() || 'Utente',
        age, gender,
        locationPreference: zone,
        avatar: avatar || 'https://i.pravatar.cc/150?img=11',
        bio,
        interests,
      });
    }, 2500);
  };

  const isLoading = step === TOTAL_STEPS;

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      
      {!isLoading && <ProgressBar step={step} total={TOTAL_STEPS} />}

      <ScrollView contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled">
        
        {/* ── STEP 0: NOME ── */}
        {step === 0 && (
          <Animated.View entering={FadeInRight.springify()} exiting={FadeIn.duration(200)} style={s.stepWrap}>
            <Text style={s.eyebrow}>Identità</Text>
            <Text style={s.headline}>Come ti{'\n'}chiami?</Text>
            <TextInput
              style={s.massiveInput}
              placeholder="Il tuo nome"
              placeholderTextColor="rgba(0,0,0,0.15)"
              value={name}
              onChangeText={setName}
              autoFocus
              autoCorrect={false}
            />
            <NavBar showBack={false} onNext={() => setStep(1)} nextEnabled={name.trim().length > 1} />
          </Animated.View>
        )}

        {/* ── STEP 1: GENERE E ETA ── */}
        {step === 1 && (
          <Animated.View entering={FadeInRight.springify()} style={s.stepWrap}>
            <Text style={s.eyebrow}>Profilazione</Text>
            <Text style={s.headline}>Chi sei?</Text>
            
            <Text style={s.fieldLabel}>Genere</Text>
            <View style={s.optionsGrid}>
              {GENDERS.map(g => (
                <Pressable key={g} style={[s.optionCard, gender === g && s.optionCardActive]} onPress={() => setGender(g)}>
                  <Text style={[s.optionCardText, gender === g && s.optionCardTextActive]}>{g}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[s.fieldLabel, { marginTop: 32 }]}>Età</Text>
            <TextInput
              style={s.hugeInput}
              placeholder="Es. 22"
              placeholderTextColor="rgba(0,0,0,0.15)"
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              maxLength={2}
            />

            <NavBar onBack={() => setStep(0)} onNext={() => setStep(2)} nextEnabled={gender !== '' && age.length > 1} />
          </Animated.View>
        )}

        {/* ── STEP 2: FOTO ── */}
        {step === 2 && (
          <Animated.View entering={FadeInRight.springify()} style={s.stepWrap}>
            <Text style={s.eyebrow}>Aspetto</Text>
            <Text style={s.headline}>Aggiungi un{'\n'}tuo ritratto.</Text>
            <Text style={s.body}>Una foto chiara aumenta le probabilità di connessione del 300%.</Text>
            
            <View style={s.avatarContainer}>
              <Pressable style={s.avatarUpload} onPress={pickImage}>
                {avatar ? (
                  <Animated.Image entering={ZoomIn} source={{ uri: avatar }} style={s.avatarImage} />
                ) : (
                  <View style={s.avatarPlaceholder}>
                    <Feather name="camera" size={32} color="rgba(0,0,0,0.2)" />
                    <Text style={s.avatarPlaceholderText}>Carica Foto</Text>
                  </View>
                )}
                <View style={s.avatarBadge}>
                  <Feather name="plus" size={16} color="#FFF" />
                </View>
              </Pressable>
            </View>

            <NavBar onBack={() => setStep(1)} onNext={() => setStep(3)} nextEnabled={avatar !== null} />
          </Animated.View>
        )}

        {/* ── STEP 3: VIBE ── */}
        {step === 3 && (
          <Animated.View entering={FadeInRight.springify()} style={s.stepWrap}>
            <Text style={s.eyebrow}>Mood</Text>
            <Text style={s.headline}>Cosa cerchi a{'\n'}Roma?</Text>
            
            <View style={s.vibeGrid}>
              {VIBES.map(v => {
                const active = selectedVibes.includes(v.id);
                return (
                  <Pressable key={v.id} style={[s.vibeCard, active && s.vibeCardActive]} onPress={() => toggleVibe(v.id)}>
                    <Feather name={v.icon as any} size={24} color={active ? '#000' : 'rgba(0,0,0,0.3)'} style={{ marginBottom: 12 }}/>
                    <Text style={[s.vibeCardText, active && s.vibeCardTextActive]}>{v.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <NavBar onBack={() => setStep(2)} onNext={() => setStep(4)} nextEnabled={selectedVibes.length > 0} />
          </Animated.View>
        )}

        {/* ── STEP 4: PASSIONI ── */}
        {step === 4 && (
          <Animated.View entering={FadeInRight.springify()} style={s.stepWrap}>
            <Text style={s.eyebrow}>Interessi</Text>
            <Text style={s.headline}>Quali sono le{'\n'}tue passioni?</Text>
            <Text style={s.body}>Scegline almeno 3 per personalizzare la tua mappa.</Text>
            
            <View style={s.pillsGrid}>
              {INTERESTS.map(item => {
                const sel = interests.includes(item.id);
                return (
                  <Pressable key={item.id} onPress={() => toggleInterest(item.id)}>
                    <Animated.View style={[s.pill, sel && s.pillSelected]}>
                      <Text style={[s.pillText, sel && s.pillTextSelected]}>{item.label}</Text>
                    </Animated.View>
                  </Pressable>
                );
              })}
            </View>

            <NavBar onBack={() => setStep(3)} onNext={() => setStep(5)} nextEnabled={interests.length >= 3} />
          </Animated.View>
        )}

        {/* ── STEP 5: ZONA ── */}
        {step === 5 && (
          <Animated.View entering={FadeInRight.springify()} style={s.stepWrap}>
            <Text style={s.eyebrow}>Geografia</Text>
            <Text style={s.headline}>Dove ti{'\n'}muovi di più?</Text>
            
            <View style={s.optionsGridCol}>
              {ZONES.map(z => (
                <Pressable key={z} style={[s.zoneCard, zone === z && s.zoneCardActive]} onPress={() => setZone(z)}>
                  <Text style={[s.zoneCardText, zone === z && s.zoneCardTextActive]}>{z}</Text>
                  {zone === z && <Feather name="check" size={20} color="#000" />}
                </Pressable>
              ))}
            </View>

            <NavBar onBack={() => setStep(4)} onNext={() => setStep(6)} nextEnabled={zone !== ''} />
          </Animated.View>
        )}

        {/* ── STEP 6: BIO ── */}
        {step === 6 && (
          <Animated.View entering={FadeInRight.springify()} style={s.stepWrap}>
            <Text style={s.eyebrow}>Manifesto</Text>
            <Text style={s.headline}>Descriviti in{'\n'}una frase.</Text>
            
            <View style={s.bioWrap}>
              <TextInput
                style={s.bioInput}
                placeholder="Scrivi qualcosa che ti rappresenta..."
                placeholderTextColor="rgba(0,0,0,0.15)"
                value={bio}
                onChangeText={setBio}
                multiline
                maxLength={140}
              />
              <Text style={s.charCount}>{bio.length}/140</Text>
            </View>

            <NavBar 
              onBack={() => setStep(5)} 
              onNext={handleFinish} 
              nextEnabled={bio.trim().length > 5} 
              nextLabel="Inizia l'Esperienza"
              nextIcon="zap"
            />
          </Animated.View>
        )}

      </ScrollView>

      {/* ── STEP 7: LOADING FINALE ── */}
      {isLoading && (
        <Animated.View entering={FadeIn.duration(600)} style={s.loadingWrap}>
          <Animated.Image 
            entering={ZoomIn.springify().damping(12)}
            source={require('../assets/images/logo.png')} 
            style={s.loadingLogo} 
            resizeMode="contain" 
          />
          <ActivityIndicator size="small" color="#1A1A1A" style={{ marginTop: 40, marginBottom: 20 }} />
          <Text style={s.loadingTitle}>Stiamo calcolando{'\n'}il tuo mondo.</Text>
          <Text style={s.loadingBody}>
            La mappa di Roma si sta allineando{'\n'}alle tue passioni.
          </Text>
        </Animated.View>
      )}

    </KeyboardAvoidingView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFCF5', // Solid warm white
  },
  scrollContent: {
    flexGrow: 1,
  },
  
  // Progress
  progressWrap: {
    position: 'absolute',
    top: 60,
    left: 30, right: 30,
    flexDirection: 'row',
    gap: 6,
    zIndex: 10,
  },
  progressSegment: {
    height: 4,
    borderRadius: 2,
  },

  // Layout
  stepWrap: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 120,
    paddingBottom: 40,
    justifyContent: 'center',
  },

  // Typography
  eyebrow: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 13,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#FFCA28',
    marginBottom: 16,
  },
  headline: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 48,
    lineHeight: 52,
    letterSpacing: -1.5,
    color: '#1A1A1A',
    marginBottom: 20,
  },
  body: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(0,0,0,0.4)',
    marginBottom: 40,
  },
  fieldLabel: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: 'rgba(0,0,0,0.3)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
  },

  // Inputs
  massiveInput: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 44,
    color: '#1A1A1A',
    borderBottomWidth: 2,
    borderColor: 'rgba(0,0,0,0.05)',
    paddingVertical: 10,
    marginTop: 20,
  },
  hugeInput: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 56,
    color: '#1A1A1A',
    marginTop: 10,
  },
  bioWrap: {
    position: 'relative',
    marginTop: 20,
  },
  bioInput: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 24,
    lineHeight: 32,
    color: '#1A1A1A',
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    position: 'absolute',
    right: 0,
    bottom: -20,
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: 'rgba(0,0,0,0.2)',
  },

  // Grids & Cards
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionsGridCol: {
    flexDirection: 'column',
    gap: 12,
    marginTop: 20,
  },
  optionCard: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  optionCardActive: {
    backgroundColor: '#FFCA28',
    borderColor: '#FFCA28',
    shadowColor: '#FFCA28',
    shadowOpacity: 0.3,
  },
  optionCardText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: 'rgba(0,0,0,0.4)',
  },
  optionCardTextActive: {
    color: '#000',
  },

  vibeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
  },
  vibeCard: {
    width: (width - 64 - 12) / 2,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  vibeCardActive: {
    backgroundColor: '#FFCA28',
    borderColor: '#FFCA28',
    shadowColor: '#FFCA28',
    shadowOpacity: 0.3,
  },
  vibeCardText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: 'rgba(0,0,0,0.4)',
  },
  vibeCardTextActive: {
    color: '#000',
  },

  zoneCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  zoneCardActive: {
    backgroundColor: '#FFCA28',
    borderColor: '#FFCA28',
  },
  zoneCardText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: 'rgba(0,0,0,0.4)',
  },
  zoneCardTextActive: {
    color: '#000',
  },

  // Avatar
  avatarContainer: {
    alignItems: 'flex-start',
    marginTop: 20,
  },
  avatarUpload: {
    position: 'relative',
  },
  avatarPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.05)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  avatarPlaceholderText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: 'rgba(0,0,0,0.3)',
  },
  avatarImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFCF5',
  },

  // Pills
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  pill: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 50,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  pillSelected: {
    backgroundColor: '#FFCA28',
    borderColor: '#FFCA28',
  },
  pillText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: 'rgba(0,0,0,0.4)',
  },
  pillTextSelected: {
    color: '#000',
  },

  // Nav bar
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: 40,
  },
  backBtnHidden: {
    width: 56,
  },
  backBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFCA28',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 50,
    shadowColor: '#FFCA28',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  nextBtnText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 16,
    color: '#000',
  },

  // Loading screen
  loadingWrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFCF5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    zIndex: 100,
  },
  loadingLogo: {
    width: 100,
    height: 100,
    borderRadius: 24,
  },
  loadingTitle: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -1,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  loadingBody: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(0,0,0,0.4)',
    textAlign: 'center',
  },
});
