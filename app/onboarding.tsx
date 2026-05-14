/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, Dimensions, Pressable, TextInput,
  ActivityIndicator, KeyboardAvoidingView, Platform,
  ScrollView, Modal, TouchableOpacity, StatusBar
} from 'react-native';
import Animated, {
  FadeIn, FadeOut, FadeInDown, FadeInUp,
  useSharedValue, useAnimatedStyle, withRepeat,
  withSequence, withTiming, Easing
} from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useUser } from '../src/context/UserContext';
import { colors } from '../src/theme/colors';

const { width, height } = Dimensions.get('window');

// ─── Constants ───────────────────────────────────────────────────────────────
const AGES = Array.from({ length: 83 }, (_, i) => `${i + 18}`);
const GENDERS = ['Uomo', 'Donna', 'Non binario', 'Preferisco non dirlo'];
const LOCATIONS = [
  'Roma Centro', 'Roma Nord', 'Roma Est',
  'Roma Sud', 'Roma Ovest', 'Castelli Romani', 'Ostia / Litorale'
];
const AVAILABLE_INTERESTS = [
  { id: 'Musica', icon: 'music-note' },
  { id: 'Cibo', icon: 'food-fork-drink' },
  { id: 'Arte', icon: 'palette' },
  { id: 'Studio', icon: 'book-open-variant' },
  { id: 'Sport', icon: 'basketball' },
  { id: 'Tech', icon: 'laptop' },
  { id: 'Natura', icon: 'pine-tree' },
  { id: 'Moda', icon: 'hanger' },
  { id: 'Clubbing', icon: 'party-popper' },
  { id: 'Relax', icon: 'coffee' },
];

const TOTAL_STEPS = 6;

// ─── Ambient Blob Background (matches Login screen) ───────────────────────────
function AmbientBackground() {
  return (
    <>
      <View style={[s.blob, s.blob1]} />
      <View style={[s.blob, s.blob2]} />
      <View style={[s.blob, s.blob3]} />
    </>
  );
}

// ─── Step Progress Bar ────────────────────────────────────────────────────────
function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <View style={s.progressWrap}>
      {Array.from({ length: total }).map((_, i) => (
        <Animated.View
          key={i}
          style={[
            s.progressSegment,
            {
              backgroundColor: i <= step
                ? '#1A1A1A'
                : 'rgba(0,0,0,0.1)',
              flex: i === step ? 2 : 1,
            }
          ]}
        />
      ))}
    </View>
  );
}

// ─── Bottom Sheet Dropdown ────────────────────────────────────────────────────
function DropdownSheet({
  label, value, options, onSelect
}: {
  label: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={s.dropdownTrigger}>
        <Text style={[s.dropdownValue, !value && s.dropdownPlaceholder]}>
          {value || label}
        </Text>
        <Feather name="chevron-down" size={18} color="rgba(0,0,0,0.35)" />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" statusBarTranslucent>
        <View style={s.sheetOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setOpen(false)} />
          <View style={s.sheetContainer}>
            {/* Handle */}
            <View style={s.sheetHandle} />
            <Text style={s.sheetTitle}>{label}</Text>
            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: height * 0.55 }}>
              {options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={s.sheetOption}
                  onPress={() => { onSelect(opt); setOpen(false); }}
                  activeOpacity={0.6}
                >
                  <Text style={[
                    s.sheetOptionText,
                    value === opt && s.sheetOptionSelected
                  ]}>
                    {opt}
                  </Text>
                  {value === opt && (
                    <View style={s.sheetCheckDot} />
                  )}
                </TouchableOpacity>
              ))}
              <View style={{ height: 32 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ─── Nav Buttons (Back + Next) ────────────────────────────────────────────────
function NavBar({
  onBack, onNext, nextLabel = 'Avanti', nextIcon = 'arrow-right',
  nextEnabled = true, showBack = true
}: {
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextIcon?: string;
  nextEnabled?: boolean;
  showBack?: boolean;
}) {
  return (
    <View style={s.navBar}>
      {showBack ? (
        <Pressable onPress={onBack} style={s.backBtn}>
          <Feather name="arrow-left" size={22} color="rgba(0,0,0,0.5)" />
        </Pressable>
      ) : (
        <View style={s.backBtn} />
      )}
      <Pressable
        style={[s.nextBtn, !nextEnabled && { opacity: 0.35 }]}
        onPress={nextEnabled ? onNext : undefined}
      >
        <Text style={s.nextBtnText}>{nextLabel}</Text>
        <Feather name={nextIcon as any} size={18} color="#fff" />
      </Pressable>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function OnboardingScreen() {
  const { userData, completeOnboarding } = useUser();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(userData.name || '');
  const [age, setAge] = useState(userData.age || '');
  const [gender, setGender] = useState(userData.gender || '');
  const [locationPref, setLocationPref] = useState(userData.locationPreference || '');
  const [avatar, setAvatar] = useState<string | null>(userData.avatar || null);
  const [bio, setBio] = useState(userData.bio || '');
  const [interests, setInterests] = useState<string[]>(userData.interests || []);

  const toggleInterest = (id: string) =>
    setInterests(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );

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
    setStep(TOTAL_STEPS); // loading
    setTimeout(() => {
      completeOnboarding({
        name: name || 'Utente',
        age, gender,
        locationPreference: locationPref,
        avatar: avatar || 'https://i.pravatar.cc/150?img=11',
        bio,
        interests,
      });
    }, 2200);
  };

  const isLoading = step === TOTAL_STEPS;

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      <AmbientBackground />

      {/* Progress bar */}
      {!isLoading && <ProgressBar step={step} total={TOTAL_STEPS} />}

      {/* ── STEP 0: Nome ── */}
      {step === 0 && (
        <Animated.View entering={FadeInDown.duration(400).springify()} style={s.stepWrap}>
          <Text style={s.eyebrow}>UniWay · Benvenuto</Text>
          <Text style={s.headline}>Come ti{'\n'}chiami?</Text>
          <Text style={s.body}>Il tuo nome apparirà sul profilo e sulla mappa.</Text>

          <View style={s.inputWrap}>
            <TextInput
              style={s.bigInput}
              placeholder="Il tuo nome"
              placeholderTextColor="rgba(0,0,0,0.25)"
              value={name}
              onChangeText={setName}
              autoFocus
              autoCorrect={false}
            />
          </View>

          <NavBar
            showBack={false}
            onNext={() => setStep(1)}
            nextEnabled={name.trim().length > 0}
          />
        </Animated.View>
      )}

      {/* ── STEP 1: Età + Genere ── */}
      {step === 1 && (
        <Animated.View entering={FadeInDown.duration(400).springify()} style={s.stepWrap}>
          <Text style={s.eyebrow}>Passo 2 di {TOTAL_STEPS}</Text>
          <Text style={s.headline}>Un po' di{'\n'}te, {name.split(' ')[0]}.</Text>
          <Text style={s.body}>Questi dati personalizzano gli eventi e i locali che ti mostriamo.</Text>

          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>Età</Text>
            <DropdownSheet label="Seleziona l'età" value={age} options={AGES} onSelect={setAge} />
          </View>

          <View style={[s.fieldGroup, { marginTop: 20 }]}>
            <Text style={s.fieldLabel}>Genere</Text>
            <DropdownSheet label="Seleziona il genere" value={gender} options={GENDERS} onSelect={setGender} />
          </View>

          <NavBar
            onBack={() => setStep(0)}
            onNext={() => setStep(2)}
            nextEnabled={!!age && !!gender}
          />
        </Animated.View>
      )}

      {/* ── STEP 2: Foto ── */}
      {step === 2 && (
        <Animated.View entering={FadeInDown.duration(400).springify()} style={s.stepWrap}>
          <Text style={s.eyebrow}>Passo 3 di {TOTAL_STEPS}</Text>
          <Text style={s.headline}>Il tuo{'\n'}volto.</Text>
          <Text style={s.body}>Scegli una foto profilo per farti riconoscere dalla community.</Text>

          <View style={s.avatarCenter}>
            <Pressable onPress={pickImage} style={s.avatarBtn}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={s.avatarImg} contentFit="cover" />
              ) : (
                <View style={s.avatarEmpty}>
                  <Feather name="camera" size={32} color="rgba(0,0,0,0.3)" />
                  <Text style={s.avatarEmptyText}>Aggiungi foto</Text>
                </View>
              )}
              <View style={s.avatarBadge}>
                <Feather name="plus" size={14} color="#fff" />
              </View>
            </Pressable>
          </View>

          <NavBar
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            nextLabel={avatar ? 'Avanti' : 'Salta'}
          />
        </Animated.View>
      )}

      {/* ── STEP 3: Bio ── */}
      {step === 3 && (
        <Animated.View entering={FadeInDown.duration(400).springify()} style={s.stepWrap}>
          <Text style={s.eyebrow}>Passo 4 di {TOTAL_STEPS}</Text>
          <Text style={s.headline}>Raccontaci{'\n'}di te.</Text>
          <Text style={s.body}>Una breve bio, visibile nel tuo profilo pubblico.</Text>

          <View style={s.inputWrap}>
            <TextInput
              style={[s.bigInput, { fontSize: 17, minHeight: 120, textAlignVertical: 'top' }]}
              placeholder={'Es. Studentessa di Architettura,\namante della fotografia di strada...'}
              placeholderTextColor="rgba(0,0,0,0.25)"
              value={bio}
              onChangeText={setBio}
              multiline
              maxLength={160}
              autoFocus
            />
            <Text style={s.charCount}>{bio.length}/160</Text>
          </View>

          <NavBar
            onBack={() => setStep(2)}
            onNext={() => setStep(4)}
          />
        </Animated.View>
      )}

      {/* ── STEP 4: Zona ── */}
      {step === 4 && (
        <Animated.View entering={FadeInDown.duration(400).springify()} style={s.stepWrap}>
          <Text style={s.eyebrow}>Passo 5 di {TOTAL_STEPS}</Text>
          <Text style={s.headline}>La tua{'\n'}Roma.</Text>
          <Text style={s.body}>In quale area di Roma ti muovi più spesso? Useremo questa info per mostrarti le attività più vicine.</Text>

          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>Zona preferita</Text>
            <DropdownSheet
              label="Seleziona zona"
              value={locationPref}
              options={LOCATIONS}
              onSelect={setLocationPref}
            />
          </View>

          <NavBar
            onBack={() => setStep(3)}
            onNext={() => setStep(5)}
            nextEnabled={!!locationPref}
          />
        </Animated.View>
      )}

      {/* ── STEP 5: Interessi ── */}
      {step === 5 && (
        <Animated.View entering={FadeInDown.duration(400).springify()} style={[s.stepWrap, { justifyContent: 'flex-start', paddingTop: 100 }]}>
          <Text style={s.eyebrow}>Ultimo passo</Text>
          <Text style={s.headline}>Cosa{'\n'}ti piace?</Text>
          <Text style={s.body}>Scegli almeno un interesse per personalizzare la mappa.</Text>

          <View style={s.pillsGrid}>
            {AVAILABLE_INTERESTS.map(item => {
              const sel = interests.includes(item.id);
              return (
                <Pressable key={item.id} onPress={() => toggleInterest(item.id)}>
                  <View style={[s.pill, sel && s.pillSelected]}>
                    <MaterialCommunityIcons
                      name={item.icon as any}
                      size={16}
                      color={sel ? '#fff' : 'rgba(0,0,0,0.5)'}
                      style={{ marginRight: 6 }}
                    />
                    <Text style={[s.pillText, sel && s.pillTextSelected]}>{item.id}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <NavBar
            onBack={() => setStep(4)}
            onNext={handleFinish}
            nextLabel="Crea Profilo"
            nextIcon="sparkles"
            nextEnabled={interests.length > 0}
          />
        </Animated.View>
      )}

      {/* ── LOADING / COMPLETE ── */}
      {isLoading && (
        <Animated.View entering={FadeIn.duration(600)} style={s.loadingWrap}>
          <View style={s.loadingSpinnerWrap}>
            <ActivityIndicator size="large" color="#1A1A1A" />
          </View>
          <Text style={s.loadingTitle}>Stiamo preparando{'\n'}la tua esperienza.</Text>
          <Text style={s.loadingBody}>
            La mappa di Roma si sta calibrando{'\n'}per te, {name.split(' ')[0]}.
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
    backgroundColor: '#F5F5F7',
    overflow: 'hidden',
  },

  // Ambient blobs — identical palette to login.tsx
  blob: {
    position: 'absolute',
    borderRadius: 300,
  },
  blob1: {
    top: height * 0.05,
    left: -80,
    width: 280,
    height: 280,
    backgroundColor: 'rgba(255,202,40,0.07)',
  },
  blob2: {
    top: height * 0.38,
    right: -100,
    width: 320,
    height: 320,
    backgroundColor: 'rgba(100,160,255,0.05)',
  },
  blob3: {
    bottom: height * 0.1,
    left: width * 0.25,
    width: 240,
    height: 240,
    backgroundColor: 'rgba(200,120,255,0.04)',
  },

  // Progress bar
  progressWrap: {
    position: 'absolute',
    top: 58,
    left: 32,
    right: 32,
    flexDirection: 'row',
    gap: 5,
    zIndex: 10,
  },
  progressSegment: {
    height: 3,
    borderRadius: 2,
  },

  // Step layout
  stepWrap: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 110,
    justifyContent: 'center',
  },

  // Typography (matches login.tsx palette)
  eyebrow: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: 'rgba(0,0,0,0.3)',
    marginBottom: 14,
  },
  headline: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -1,
    color: '#1A1A1A',
    marginBottom: 14,
  },
  body: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(0,0,0,0.45)',
    marginBottom: 36,
  },

  // Large text input (name / bio)
  inputWrap: {
    borderBottomWidth: 2,
    borderColor: 'rgba(0,0,0,0.1)',
    paddingBottom: 10,
    marginBottom: 8,
    position: 'relative',
  },
  bigInput: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 26,
    color: '#1A1A1A',
    paddingVertical: 4,
  },
  charCount: {
    position: 'absolute',
    right: 0,
    bottom: 14,
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: 'rgba(0,0,0,0.25)',
  },

  // Field group (label + dropdown)
  fieldGroup: {},
  fieldLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: 'rgba(0,0,0,0.3)',
    marginBottom: 10,
  },

  // Dropdown trigger
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderColor: 'rgba(0,0,0,0.1)',
    paddingBottom: 12,
  },
  dropdownValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: '#1A1A1A',
  },
  dropdownPlaceholder: {
    color: 'rgba(0,0,0,0.25)',
    fontFamily: 'Manrope_400Regular',
    fontSize: 20,
  },

  // Bottom sheet modal
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.22)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FAFAFA',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: '#1A1A1A',
    marginBottom: 8,
  },
  sheetOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.07)',
  },
  sheetOptionText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 17,
    color: 'rgba(0,0,0,0.6)',
  },
  sheetOptionSelected: {
    fontFamily: 'Manrope_700Bold',
    color: '#1A1A1A',
  },
  sheetCheckDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFCA28',
  },

  // Avatar
  avatarCenter: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarBtn: {
    position: 'relative',
  },
  avatarImg: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 3,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  avatarEmpty: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.08)',
    borderStyle: 'dashed',
    gap: 8,
  },
  avatarEmptyText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: 'rgba(0,0,0,0.3)',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#F5F5F7',
  },

  // Interest pills
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 32,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 50,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.07)',
  },
  pillSelected: {
    backgroundColor: '#1A1A1A',
    borderColor: '#1A1A1A',
  },
  pillText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: 'rgba(0,0,0,0.55)',
  },
  pillTextSelected: {
    color: '#fff',
  },

  // Nav bar
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#1A1A1A',
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 50,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  nextBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: '#fff',
  },

  // Loading screen
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  loadingSpinnerWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  loadingTitle: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.8,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 14,
  },
  loadingBody: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(0,0,0,0.4)',
    textAlign: 'center',
  },
});
