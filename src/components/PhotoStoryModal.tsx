/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, Dimensions, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

interface Photo {
  id: string;
  url: string;
  username?: string;
  locationName?: string;
  timestamp?: string;
}

interface Props {
  visible: boolean;
  photos: Photo[];
  initialIndex?: number;
  onClose: () => void;
}

export const PhotoStoryModal: React.FC<Props> = ({ visible, photos, initialIndex = 0, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && photos.length > 0) {
      setCurrentIndex(initialIndex);
      startProgress();
    } else {
      progressAnim.setValue(0);
    }
  }, [visible, initialIndex]);

  const startProgress = () => {
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 5000,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        nextPhoto();
      }
    });
  };

  const nextPhoto = () => {
    if (currentIndex < photos.length - 1) {
      setCurrentIndex(prev => prev + 1);
      startProgress();
    } else {
      onClose();
    }
  };

  const prevPhoto = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      startProgress();
    } else {
      startProgress(); // Restart current
    }
  };

  const handlePress = (evt: any) => {
    const x = evt.nativeEvent.locationX;
    if (x < width / 3) {
      prevPhoto();
    } else {
      nextPhoto();
    }
  };

  const currentPhoto = photos[currentIndex];
  if (!visible || photos.length === 0 || !currentPhoto) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.container}>
        {/* Background Blur */}
        <BlurView intensity={100} tint="dark" style={StyleSheet.absoluteFillObject} />
        
        {/* Main Content */}
        <Pressable style={styles.pressableArea} onPress={handlePress}>
          <Image 
            source={{ uri: currentPhoto.url }} 
            style={styles.image} 
            contentFit="cover" 
          />
          
          {/* Top Overlay */}
          <View style={styles.topOverlay}>
            <View style={styles.progressBarContainer}>
              {photos.map((p, idx) => (
                <View key={p.id} style={styles.progressTrack}>
                  <Animated.View 
                    style={[
                      styles.progressFill, 
                      { 
                        width: idx === currentIndex 
                          ? progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) 
                          : idx < currentIndex ? '100%' : '0%' 
                      }
                    ]} 
                  />
                </View>
              ))}
            </View>

            <View style={styles.headerRow}>
              <View style={styles.userInfo}>
                <Image source={{ uri: 'https://i.pravatar.cc/150?u=' + (currentPhoto.username || 'user') }} style={styles.avatar} />
                <View>
                  <Text style={styles.username}>{currentPhoto.username || '@uniway_user'}</Text>
                  <Text style={styles.location}>{currentPhoto.locationName || 'Roma Centro'} • {currentPhoto.timestamp || '2h fa'}</Text>
                </View>
              </View>
              <Pressable onPress={onClose} style={styles.closeBtn}>
                <Feather name="x" size={24} color="#FFF" />
              </Pressable>
            </View>
          </View>
          
          {/* Bottom Gradient for text readability if needed */}
          <View style={styles.bottomOverlay}>
            <View style={styles.interactionRow}>
              <View style={styles.inputPill}>
                <Text style={styles.inputText}>Invia un messaggio...</Text>
              </View>
              <Feather name="heart" size={24} color="#FFF" style={{ marginLeft: 16 }} />
              <Feather name="send" size={24} color="#FFF" style={{ marginLeft: 16 }} />
            </View>
          </View>
        </Pressable>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  pressableArea: {
    flex: 1,
    paddingTop: 50,
    paddingBottom: 30,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    marginHorizontal: 4,
    marginVertical: 45,
    overflow: 'hidden',
  },
  topOverlay: {
    position: 'absolute',
    top: 55,
    left: 12,
    right: 12,
    zIndex: 10,
  },
  progressBarContainer: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 12,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFF',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#FFCA28',
  },
  username: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  location: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  closeBtn: {
    padding: 4,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 45,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  interactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputPill: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backdropFilter: 'blur(10px)',
  },
  inputText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
});

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
