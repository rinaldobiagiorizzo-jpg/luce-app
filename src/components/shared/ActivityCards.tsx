/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { NF_CARD_WIDTH, NF_CARD_HEIGHT, BIG_CARD_WIDTH, BIG_CARD_HEIGHT } from '../../constants/layout';

interface CardProps {
  item: any;
  onPress: () => void;
}

export const NCard = ({ item, onPress }: CardProps) => {
  return (
    <Pressable style={s.nfCard} onPress={onPress}>
      <Image 
        source={{ uri: item.coverImg || 'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=400&q=80' }} 
        style={StyleSheet.absoluteFill} 
        contentFit="cover" 
      />
      <View style={[s.nfAccent, { backgroundColor: item.color }]} />
      <View style={s.nfBottom}>
        <Text style={s.nfTitle} numberOfLines={2}>{item.title}</Text>
        <View style={s.nfMeta}>
          <Feather name="users" size={10} color={colors.accentAmber} />
          <Text style={s.nfPart}>{item.participants}</Text>
          {item.discount && (
            <>
              <View style={s.nfDivider} />
              <Text style={s.nfOffer}>Offerta</Text>
            </>
          )}
        </View>
      </View>
    </Pressable>
  );
};

export const BigCard = ({ item, onPress }: CardProps) => {
  return (
    <Pressable style={s.bigCard} onPress={onPress}>
      <Image 
        source={{ uri: item.coverImg || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=80' }} 
        style={StyleSheet.absoluteFill} 
        contentFit="cover" 
      />
      <View style={s.bigOverlay} />
      <View style={[s.bigAccent, { backgroundColor: item.color }]} />
      <View style={s.bigInfo}>
        <Text style={s.bigTitle}>{item.title}</Text>
        <Text style={s.bigSub}>{item.subtitle}</Text>
        <View style={s.bigMeta}>
          <Feather name="users" size={11} color={colors.accentAmber} />
          <Text style={s.bigPart}>{item.participants}</Text>
          {item.discount && (
            <View style={s.bigBadge}>
              <Feather name="tag" size={9} color="#000" />
              <Text style={s.bigBadgeText}>{item.discount}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

interface NetflixRowProps {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  items: any[];
  onCardPress: (id: string) => void;
  isDark: boolean;
}

export const NetflixRow = ({ label, icon, items, onCardPress, isDark }: NetflixRowProps) => {
  if (!items?.length) return null;
  return (
    <View style={s.rowWrap}>
      <View style={s.rowHead}>
        <Feather name={icon} size={14} color={colors.accentAmber} />
        <Text style={[s.rowTitle, { color: isDark ? '#FFF' : '#111' }]}>{label}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rowScroll}>
        {items.slice(0, 10).map((item) => (
          <NCard key={item.id} item={item} onPress={() => onCardPress(item.id)} />
        ))}
      </ScrollView>
    </View>
  );
};

const s = StyleSheet.create({
  nfCard: {
    width: NF_CARD_WIDTH,
    height: NF_CARD_HEIGHT,
    borderRadius: 18,
    overflow: 'hidden',
  },
  nfAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  nfBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.58)',
  },
  nfTitle: {
    color: '#FFF',
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    lineHeight: 17,
  },
  nfMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  nfPart: {
    color: colors.accentAmber,
    fontSize: 10,
    fontFamily: 'Manrope_600SemiBold',
  },
  nfDivider: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  nfOffer: {
    color: 'rgba(255,202,40,0.85)',
    fontSize: 10,
    fontFamily: 'Manrope_600SemiBold',
  },
  bigCard: {
    width: BIG_CARD_WIDTH,
    height: BIG_CARD_HEIGHT,
    borderRadius: 26,
    overflow: 'hidden',
  },
  bigOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  bigAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  bigInfo: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
  },
  bigTitle: {
    color: '#FFF',
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 17,
    marginBottom: 2,
  },
  bigSub: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontFamily: 'Manrope_500Medium',
    marginBottom: 8,
  },
  bigMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bigPart: {
    color: colors.accentAmber,
    fontSize: 12,
    fontFamily: 'Manrope_600SemiBold',
  },
  bigBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.accentAmber,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  bigBadgeText: {
    fontSize: 10,
    fontFamily: 'Manrope_700Bold',
    color: '#000',
  },
  rowWrap: {
    marginBottom: 28,
  },
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  rowTitle: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 18,
    flex: 1,
  },
  rowScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
});
