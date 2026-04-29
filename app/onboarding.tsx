import React, { useState } from 'react';
import { StyleSheet, Text, View, Dimensions, Pressable, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { GlassView } from '../src/components/GlassView';
import { colors } from '../src/theme/colors';
import { useUser } from '../src/context/UserContext';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp, FadeOutUp } from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';

const { width, height } = Dimensions.get('window');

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
  { id: 'Relax', icon: 'coffee' }
];

export default function OnboardingScreen() {
  const { userData, completeOnboarding } = useUser();
  const [step, setStep] = useState(0);
  
  // Form State
  const [name, setName] = useState(userData.name || '');
  const [age, setAge] = useState(userData.age || '');
  const [avatar, setAvatar] = useState<string | null>(userData.avatar || null);
  const [bio, setBio] = useState(userData.bio || '');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(userData.interests || []);
  
  const isDark = userData.theme === 'DARK';
  const bgStyle = isDark ? styles.bgDark : styles.bgLight;
  const textColor = isDark ? '#FFF' : '#000';

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permessi negati', 'Abbiamo bisogno del permesso per accedere alla tua galleria.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setAvatar(result.assets[0].uri);
    }
  };

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleFinish = () => {
    setStep(4); // Loading state
    setTimeout(() => {
      completeOnboarding({
        name: name || 'Utente',
        age,
        avatar: avatar || 'https://i.pravatar.cc/150?img=11',
        bio,
        interests: selectedInterests
      });
    }, 2000);
  };

  const renderProgress = () => {
    if (step === 4) return null;
    return (
      <View style={styles.progressContainer}>
        {[0, 1, 2, 3].map(i => (
          <View 
            key={i} 
            style={[
              styles.progressDot, 
              { backgroundColor: i <= step ? colors.accentAmber : (isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)') },
              i === step && { width: 24 }
            ]} 
          />
        ))}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={[styles.container, bgStyle]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.blob, { top: -100, left: -100, backgroundColor: colors.accentAmber }]} />
      <View style={[styles.blob, { bottom: -100, right: -100, backgroundColor: isDark ? '#AB47BC' : '#4FC3F7' }]} />

      {renderProgress()}

      {step === 0 && (
        <Animated.View entering={FadeInDown.delay(200)} exiting={FadeOutUp} style={styles.stepContainer}>
          <Text style={[styles.title, { color: textColor }]}>Iniziamo.</Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)' }]}>Come ti chiami e quanti anni hai?</Text>
          
          <GlassView intensity={isDark ? 20 : 40} tint={isDark ? "dark" : "light"} style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { color: textColor, borderBottomWidth: 1, borderBottomColor: 'rgba(150,150,150,0.2)', paddingBottom: 16, marginBottom: 16 }]}
              placeholder="Il tuo nome"
              placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'}
              value={name}
              onChangeText={setName}
              autoFocus
            />
            <TextInput
              style={[styles.input, { color: textColor }]}
              placeholder="Età"
              placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'}
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              maxLength={2}
            />
          </GlassView>

          <View style={styles.bottomBar}>
            <View />
            <Pressable 
              style={[styles.actionButton, (!name || !age) && { opacity: 0.5 }]} 
              onPress={() => (name && age) && setStep(1)}
              disabled={!name || !age}
            >
              <Text style={styles.actionButtonText}>Avanti</Text>
              <Feather name="arrow-right" size={20} color="#000" />
            </Pressable>
          </View>
        </Animated.View>
      )}

      {step === 1 && (
        <Animated.View entering={FadeInDown.delay(200)} exiting={FadeOutUp} style={styles.stepContainer}>
          <Text style={[styles.title, { color: textColor }]}>Il tuo volto.</Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)' }]}>Scegli una foto profilo per farti riconoscere dalla community.</Text>
          
          <View style={styles.avatarPickerContainer}>
            <Pressable onPress={pickImage} style={styles.avatarButton}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatarImage} />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
                  <Feather name="camera" size={40} color={textColor} />
                </View>
              )}
              <View style={styles.editBadge}>
                <Feather name="edit-2" size={16} color="#000" />
              </View>
            </Pressable>
          </View>

          <View style={styles.bottomBar}>
            <Pressable onPress={() => setStep(0)} style={styles.backButton}>
              <Feather name="arrow-left" size={24} color={textColor} />
            </Pressable>
            <Pressable style={styles.actionButton} onPress={() => setStep(2)}>
              <Text style={styles.actionButtonText}>{avatar ? 'Avanti' : 'Salta'}</Text>
              <Feather name="arrow-right" size={20} color="#000" />
            </Pressable>
          </View>
        </Animated.View>
      )}

      {step === 2 && (
        <Animated.View entering={FadeInDown.delay(200)} exiting={FadeOutUp} style={styles.stepContainer}>
          <Text style={[styles.title, { color: textColor }]}>Raccontaci di te.</Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)' }]}>Aggiungi una breve bio al tuo profilo.</Text>
          
          <GlassView intensity={isDark ? 20 : 40} tint={isDark ? "dark" : "light"} style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { color: textColor, minHeight: 100, textAlignVertical: 'top' }]}
              placeholder="Es. Studente di Ingegneria, amante della fotografia..."
              placeholderTextColor={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'}
              value={bio}
              onChangeText={setBio}
              multiline
              maxLength={150}
            />
          </GlassView>

          <View style={styles.bottomBar}>
            <Pressable onPress={() => setStep(1)} style={styles.backButton}>
              <Feather name="arrow-left" size={24} color={textColor} />
            </Pressable>
            <Pressable style={styles.actionButton} onPress={() => setStep(3)}>
              <Text style={styles.actionButtonText}>Avanti</Text>
              <Feather name="arrow-right" size={20} color="#000" />
            </Pressable>
          </View>
        </Animated.View>
      )}

      {step === 3 && (
        <Animated.View entering={FadeInDown.delay(200)} exiting={FadeOutUp} style={styles.stepContainer}>
          <Text style={[styles.title, { color: textColor }]}>Cosa ti piace?</Text>
          <Text style={[styles.subtitle, { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)' }]}>Scegli i tuoi interessi per personalizzare la mappa e gli eventi.</Text>
          
          <View style={styles.pillsContainer}>
            {AVAILABLE_INTERESTS.map(interest => {
              const isSelected = selectedInterests.includes(interest.id);
              return (
                <Pressable key={interest.id} onPress={() => toggleInterest(interest.id)}>
                  <GlassView 
                    intensity={isSelected ? 100 : (isDark ? 20 : 40)} 
                    tint={isSelected ? "light" : (isDark ? "dark" : "light")} 
                    style={[styles.pill, isSelected && { backgroundColor: colors.accentAmber }]}
                  >
                    <MaterialCommunityIcons name={interest.icon as any} size={20} color={isSelected ? '#000' : textColor} style={{ marginRight: 8 }} />
                    <Text style={[styles.pillText, { color: isSelected ? '#000' : textColor }]}>{interest.id}</Text>
                  </GlassView>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.bottomBar}>
            <Pressable onPress={() => setStep(2)} style={styles.backButton}>
              <Feather name="arrow-left" size={24} color={textColor} />
            </Pressable>
            <Pressable 
              style={[styles.actionButton, selectedInterests.length === 0 && { opacity: 0.5 }]} 
              onPress={handleFinish}
              disabled={selectedInterests.length === 0}
            >
              <Text style={styles.actionButtonText}>Crea Profilo</Text>
              <Feather name="sparkles" size={20} color="#000" />
            </Pressable>
          </View>
        </Animated.View>
      )}

      {step === 4 && (
        <Animated.View entering={FadeInUp} style={[styles.stepContainer, { alignItems: 'center', justifyContent: 'center' }]}>
          <ActivityIndicator size="large" color={colors.accentAmber} />
          <Text style={[styles.loadingTitle, { color: textColor }]}>Creazione profilo...</Text>
          <Text style={[styles.loadingSubtitle, { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)' }]}>
            Stiamo calibrando l'algoritmo della mappa per te, {name}.
          </Text>
        </Animated.View>
      )}

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  bgDark: { backgroundColor: '#121212' },
  bgLight: { backgroundColor: '#F5F5F7' },
  blob: { position: 'absolute', width: 300, height: 300, borderRadius: 150, filter: 'blur(80px)', opacity: 0.3 },
  progressContainer: { position: 'absolute', top: 60, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', zIndex: 10 },
  progressDot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 4, transition: 'all 0.3s ease' },
  stepContainer: { flex: 1, padding: 32, justifyContent: 'center' },
  title: { fontSize: 40, fontFamily: 'Manrope_800ExtraBold', marginBottom: 12 },
  subtitle: { fontSize: 16, fontFamily: 'Manrope_500Medium', marginBottom: 40, lineHeight: 24 },
  inputContainer: { borderRadius: 24, marginBottom: 20, padding: 24 },
  input: { fontSize: 24, fontFamily: 'Manrope_700Bold' },
  avatarPickerContainer: { alignItems: 'center', marginVertical: 20 },
  avatarButton: { position: 'relative' },
  avatarPlaceholder: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.accentAmber, borderStyle: 'dashed' },
  avatarImage: { width: 140, height: 140, borderRadius: 70 },
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: colors.accentAmber, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#121212' },
  pillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(150,150,150,0.2)' },
  pillText: { fontSize: 16, fontFamily: 'Manrope_600SemiBold' },
  bottomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 40 },
  backButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(150,150,150,0.1)', alignItems: 'center', justifyContent: 'center' },
  actionButton: { backgroundColor: colors.accentAmber, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, paddingHorizontal: 32, borderRadius: 28, shadowColor: colors.accentAmber, shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
  actionButtonText: { color: '#000', fontSize: 18, fontFamily: 'Manrope_700Bold', marginRight: 8 },
  loadingTitle: { fontSize: 24, fontFamily: 'Manrope_700Bold', marginTop: 24, marginBottom: 8 },
  loadingSubtitle: { fontSize: 16, fontFamily: 'Manrope_500Medium', textAlign: 'center' },
});
