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
