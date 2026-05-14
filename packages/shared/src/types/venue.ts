/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
/**
 * Venue (Locale) — Represents a physical business location on the platform.
 * Stored at: Firestore /venues/{venueId}
 */
export interface Venue {
  id: string;
  name: string;
  slug: string;
  type: ActivityType;
  description: string;
  fullDescription: string;
  address: string;
  phone: string;
  coverImage: string;
  icon: string;
  color: string;
  location: {
    latitude: number;
    longitude: number;
  };
  ownerId: string;
  tags: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ActivityType = 'FOOD' | 'NIGHTLIFE' | 'CULTURE' | 'SERVICES' | 'STUDY' | 'WELLNESS';

export interface VenueFormData {
  name: string;
  type: ActivityType;
  description: string;
  fullDescription: string;
  address: string;
  phone: string;
  coverImage: string;
  icon: string;
  color: string;
  latitude: number;
  longitude: number;
  tags: string[];
}
