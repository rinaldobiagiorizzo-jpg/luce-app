/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserData {
  name: string;
  interests: string[];
  avatar: string | null;
  theme: 'DARK' | 'LIGHT';
  hasSeenOnboarding: boolean;
  age?: string;
  gender?: string;
  locationPreference?: string;
  bio?: string;
  userActivities: any[];
  userAgenda: any[];
  bookings?: any[];
  settings: {
    language: string;
    showOnMap: boolean;
    locationSharing: boolean;
    pushNotifications: boolean;
    eventAlerts: boolean;
    promoAlerts: boolean;
    widgetMap?: boolean;
    widgetVenues?: boolean;
    widgetFriends?: boolean;
  };
}

interface UserContextType {
  userData: UserData;
  updateUserData: (data: Partial<UserData>) => void;
  isLoading: boolean;
  isHubOpen: boolean;
  setIsHubOpen: (open: boolean) => void;
  selectedActivityId: string | null;
  setSelectedActivityId: (id: string | null) => void;
  globalSearch: string;
  setGlobalSearch: (search: string) => void;
  globalCategory: string;
  setGlobalCategory: (category: string) => void;
  completeOnboarding: (profileData: Partial<UserData>) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (v: boolean) => void;
  isCameraOpen: boolean;
  setIsCameraOpen: (v: boolean) => void;
}

const DEFAULT_USER: UserData = {
  name: 'Alessandro',
  interests: [],
  avatar: 'https://i.pravatar.cc/150?img=11',
  theme: 'DARK',
  hasSeenOnboarding: false,
  userActivities: [],
  userAgenda: [
    { id: 't1', time: '09:30', title: 'Ripasso Analisi II', location: 'Biblioteca Centrale', icon: 'book' },
  ],
  settings: {
    language: 'IT',
    showOnMap: true,
    locationSharing: false,
    pushNotifications: true,
    eventAlerts: true,
    promoAlerts: false,
    widgetMap: true,
    widgetVenues: false,
    widgetFriends: true,
  }
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userData, setUserData] = useState<UserData>(DEFAULT_USER);
  const [isLoading, setIsLoading] = useState(true);
  const [isHubOpen, setIsHubOpen] = useState(false);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [globalCategory, setGlobalCategory] = useState('ALL');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedData = await AsyncStorage.getItem('user_data');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setUserData({ ...DEFAULT_USER, ...parsed });
      }
    } catch (e) {
      console.error('Failed to load user data', e);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserData = async (data: Partial<UserData>) => {
    const newData = { ...userData, ...data };
    setUserData(newData);
    try {
      await AsyncStorage.setItem('user_data', JSON.stringify(newData));
    } catch (e) {
      console.error('Failed to save user data', e);
    }
  };

  const completeOnboarding = async (profileData: Partial<UserData>) => {
    await updateUserData({ hasSeenOnboarding: true, ...profileData });
  };

  return (
    <UserContext.Provider value={{ 
      userData, 
      updateUserData, 
      isLoading, 
      isHubOpen, 
      setIsHubOpen,
      selectedActivityId,
      setSelectedActivityId,
      globalSearch,
      setGlobalSearch,
      globalCategory,
      setGlobalCategory,
      completeOnboarding,
      isLoggedIn,
      setIsLoggedIn,
      isCameraOpen,
      setIsCameraOpen,
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
