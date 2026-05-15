/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
/**
 * Event — Represents a time-bound happening at a Venue.
 * Stored at: Firestore /venues/{venueId}/events/{eventId}
 */
export interface VenueEvent {
  id: string;
  venueId: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  maxParticipants: number;
  currentParticipants: number;
  coverImage: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventFormData {
  title: string;
  description: string;
  startsAt: string; // ISO string from form
  endsAt: string;
  maxParticipants: number;
  coverImage: string;
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
