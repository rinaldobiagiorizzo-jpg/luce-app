import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, Dimensions, Pressable, Platform, Linking, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useUser } from '../../src/context/UserContext';
import { SHARED_ACTIVITIES } from '../../src/data/sharedData';
import { colors } from '../../src/theme/colors';
import { GlassView } from '../../src/components/GlassView';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function ActivityDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { userData } = useUser();
  const isDark = userData.theme === 'DARK';

  const activity = useMemo(() => {
    return SHARED_ACTIVITIES.find(a => a.id === id) || userData.userActivities.find(a => a.id === id);
  }, [id, userData.userActivities]);

  if (!activity) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? colors.darkBg : colors.lightBg, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: isDark ? '#FFF' : '#000' }}>Attività non trovata</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: colors.accentAmber }}>Torna indietro</Text>
        </Pressable>
      </View>
    );
  }

  const handleCall = () => {
    if (activity.phone) {
      Linking.openURL(`tel:${activity.phone}`).catch(err => {
        Alert.alert("Errore", "Impossibile avviare la chiamata.");
      });
    }
  };

  const handleAction = () => {
    Alert.alert("Azione", `Hai cliccato: ${activity.action}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? colors.darkBg : colors.lightBg }]}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Header Image with Parallax-like feel */}
        <Animated.View entering={FadeIn} style={styles.headerImageContainer}>
          <Image 
            source={{ uri: activity.coverImg || 'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=800&q=80' }} 
            style={styles.headerImage}
            contentFit="cover"
          />
          <View style={styles.headerOverlay} />
          
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <BlurView intensity={30} tint="dark" style={styles.backButtonBlur}>
              <Feather name="arrow-left" size={24} color="#FFF" />
            </BlurView>
          </Pressable>

          <View style={styles.headerContent}>
            <View style={[styles.typeBadge, { backgroundColor: activity.color }]}>
              <Text style={styles.typeText}>{activity.type}</Text>
            </View>
            <Text style={styles.title}>{activity.title}</Text>
            <View style={styles.subtitleRow}>
              <Feather name="map-pin" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.subtitle}>{activity.subtitle}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Content Section */}
        <View style={styles.contentSection}>
          
          <Animated.View entering={FadeInDown.delay(100)} style={styles.statsRow}>
            <View style={styles.statBox}>
              <Feather name="users" size={20} color={isDark ? "#FFF" : "#000"} />
              <Text style={[styles.statValue, { color: isDark ? '#FFF' : '#000' }]}>{activity.participants}</Text>
              <Text style={styles.statLabel}>Partecipanti</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Feather name="star" size={20} color={colors.accentAmber} />
              <Text style={[styles.statValue, { color: isDark ? '#FFF' : '#000' }]}>4.8</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200)} style={styles.infoBlock}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#FFF' : '#000' }]}>Descrizione</Text>
            <Text style={[styles.description, { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)' }]}>
              {activity.fullDesc}
            </Text>
          </Animated.View>

          {activity.discount && (
            <Animated.View entering={FadeInDown.delay(300)}>
              <GlassView intensity={isDark ? 20 : 40} tint={isDark ? "dark" : "light"} style={styles.discountCard}>
                <View style={styles.discountIcon}>
                  <MaterialCommunityIcons name="ticket-percent-outline" size={28} color="#FFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.discountTitle, { color: isDark ? '#FFF' : '#000' }]}>Vantaggio Luce</Text>
                  <Text style={[styles.discountText, { color: isDark ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.8)' }]}>{activity.discount}</Text>
                </View>
              </GlassView>
            </Animated.View>
          )}

          {activity.phone && (
            <Animated.View entering={FadeInDown.delay(400)}>
              <Pressable onPress={handleCall}>
                <GlassView intensity={15} tint={isDark ? "dark" : "light"} style={styles.contactCard}>
                  <View style={styles.contactInfo}>
                    <Text style={[styles.contactLabel, { color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }]}>Telefono</Text>
                    <Text style={[styles.contactValue, { color: isDark ? '#FFF' : '#000' }]}>{activity.phone}</Text>
                  </View>
                  <View style={styles.callButton}>
                    <Feather name="phone" size={20} color="#000" />
                  </View>
                </GlassView>
              </Pressable>
            </Animated.View>
          )}

        </View>
      </ScrollView>

      {/* Floating Action Bar */}
      <Animated.View entering={FadeInUp.delay(500)} style={styles.bottomBar}>
        <BlurView intensity={80} tint={isDark ? "dark" : "light"} style={styles.bottomBarBlur}>
          <Pressable style={styles.actionButton} onPress={handleAction}>
            <Text style={styles.actionButtonText}>{activity.action}</Text>
            <Feather name="chevron-right" size={20} color="#000" />
          </Pressable>
        </BlurView>
      </Animated.View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerImageContainer: { width: '100%', height: height * 0.45, position: 'relative' },
  headerImage: { width: '100%', height: '100%' },
  headerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  backButton: { position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40, left: 20, zIndex: 10 },
  backButtonBlur: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  headerContent: { position: 'absolute', bottom: 30, left: 20, right: 20 },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginBottom: 12 },
  typeText: { color: '#FFF', fontWeight: 'bold', fontSize: 11, letterSpacing: 1 },
  title: { color: '#FFF', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  subtitleRow: { flexDirection: 'row', alignItems: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginLeft: 6 },
  
  contentSection: { padding: 24, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -32, zIndex: 5 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 32, paddingVertical: 20, borderRadius: 24, backgroundColor: 'rgba(150,150,150,0.05)' },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold', marginTop: 8 },
  statLabel: { fontSize: 12, color: 'rgba(150,150,150,0.6)', marginTop: 4 },
  statDivider: { width: 1, height: 40, backgroundColor: 'rgba(150,150,150,0.2)' },
  
  infoBlock: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  description: { fontSize: 15, lineHeight: 24 },
  
  discountCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, marginBottom: 24, backgroundColor: 'rgba(255, 202, 40, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 202, 40, 0.3)' },
  discountIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.accentAmber, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  discountTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  discountText: { fontSize: 14 },
  
  contactCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, marginBottom: 24 },
  contactInfo: { flex: 1 },
  contactLabel: { fontSize: 12, marginBottom: 4 },
  contactValue: { fontSize: 16, fontWeight: '600' },
  callButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accentAmber, alignItems: 'center', justifyContent: 'center' },
  
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 24, paddingBottom: Platform.OS === 'ios' ? 34 : 24, paddingTop: 20 },
  bottomBarBlur: { borderRadius: 24, overflow: 'hidden' },
  actionButton: { backgroundColor: colors.accentAmber, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, borderRadius: 24 },
  actionButtonText: { color: '#000', fontSize: 16, fontWeight: 'bold', marginRight: 8 },
});
