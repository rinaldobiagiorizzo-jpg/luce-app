/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, getDoc, collection, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './auth-context';

interface Venue {
  id: string;
  name: string;
  type: string;
  description: string;
  color: string;
  icon: string;
  address: string;
  phone: string;
  coverImage: string;
  isActive: boolean;
}

interface VenueContextType {
  currentVenue: Venue | null;
  allVenues: Venue[]; // populated only for super_admin
  isLoadingVenue: boolean;
  switchVenue: (venueId: string) => Promise<void>;
}

const VenueContext = createContext<VenueContextType | undefined>(undefined);

// Default mock data from sharedData.ts for development
const DEFAULT_VENUES: Venue[] = [
  {
    id: '1',
    name: 'UNIWAY Caffè',
    type: 'FOOD',
    description: '20% Off per iscritti',
    color: '#FFCA28',
    icon: 'coffee',
    address: 'Via dei Fori Imperiali, Roma',
    phone: '+39 06 1234 5678',
    coverImage: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800&q=80',
    isActive: true,
  },
  {
    id: '2',
    name: 'Obsidian Room',
    type: 'NIGHTLIFE',
    description: 'DJ Set stasera',
    color: '#AB47BC',
    icon: 'music',
    address: 'Via Libetta, Roma',
    phone: '+39 06 9876 5432',
    coverImage: 'https://images.unsplash.com/photo-1571266028243-d220c6a9c999?w=800&q=80',
    isActive: true,
  },
  {
    id: '3',
    name: 'Biblioteca Angelica',
    type: 'CULTURE',
    description: 'Mostra Manoscritti',
    color: '#42A5F5',
    icon: 'book-open',
    address: 'Piazza Sant\'Agostino, Roma',
    phone: '',
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80',
    isActive: true,
  },
  {
    id: '144',
    name: 'Pasta Express',
    type: 'FOOD',
    description: 'Menu Studente €8',
    color: '#FF5252',
    icon: 'utensils',
    address: 'Piazza Navona, Roma',
    phone: '',
    coverImage: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?w=800&q=80',
    isActive: true,
  },
];

export function VenueProvider({ children }: { children: React.ReactNode }) {
  const { user, venueId: claimVenueId, isSuperAdmin } = useAuth();
  const [currentVenue, setCurrentVenue] = useState<Venue | null>(null);
  const [allVenues, setAllVenues] = useState<Venue[]>([]);
  const [isLoadingVenue, setIsLoadingVenue] = useState(true);

  // Load the venue assigned via Custom Claims (for merchants)
  useEffect(() => {
    if (!user) {
      setCurrentVenue(null);
      setIsLoadingVenue(false);
      return;
    }

    const loadVenue = async () => {
      setIsLoadingVenue(true);

      // MOCK LOGIC for development/demo
      if (user.uid === 'dev-admin') {
        setAllVenues(DEFAULT_VENUES);
        setCurrentVenue(DEFAULT_VENUES[0]);
        setIsLoadingVenue(false);
        return;
      }

      if (isSuperAdmin) {
        // Super Admin: load ALL venues for the tenant switcher
        try {
          const snapshot = await getDocs(collection(db, 'venues'));
          const venues = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Venue[];
          setAllVenues(venues);

          // Default to the first venue if available
          if (venues.length > 0) {
            setCurrentVenue(venues[0]);
          }
        } catch (err) {
          console.error('Failed to load venues for super admin:', err);
        }
      } else if (claimVenueId) {
        // Merchant: load only their assigned venue
        try {
          const venueDoc = await getDoc(doc(db, 'venues', claimVenueId));
          if (venueDoc.exists()) {
            setCurrentVenue({ id: venueDoc.id, ...venueDoc.data() } as Venue);
          }
        } catch (err) {
          console.error('Failed to load merchant venue:', err);
        }
      }

      setIsLoadingVenue(false);
    };

    loadVenue();
  }, [user, claimVenueId, isSuperAdmin]);

  const switchVenue = useCallback(async (venueId: string) => {
    if (!isSuperAdmin) return; // Only super admins can switch

    const venueDoc = await getDoc(doc(db, 'venues', venueId));
    if (venueDoc.exists()) {
      setCurrentVenue({ id: venueDoc.id, ...venueDoc.data() } as Venue);
    }
  }, [isSuperAdmin]);

  return (
    <VenueContext.Provider value={{ currentVenue, allVenues, isLoadingVenue, switchVenue }}>
      {children}
    </VenueContext.Provider>
  );
}

export function useVenue() {
  const context = useContext(VenueContext);
  if (context === undefined) {
    throw new Error('useVenue must be used within a VenueProvider');
  }
  return context;
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
