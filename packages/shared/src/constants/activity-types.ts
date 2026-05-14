/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
export const ACTIVITY_TYPES = ['FOOD', 'NIGHTLIFE', 'CULTURE', 'SERVICES', 'STUDY', 'WELLNESS'] as const;

export const ACTIVITY_TYPE_LABELS: Record<string, string> = {
  FOOD: 'Ristorazione',
  NIGHTLIFE: 'Vita Notturna',
  CULTURE: 'Cultura',
  SERVICES: 'Servizi',
  STUDY: 'Studio',
  WELLNESS: 'Benessere',
};

export const ACTIVITY_TYPE_ICONS: Record<string, string> = {
  FOOD: 'utensils',
  NIGHTLIFE: 'music',
  CULTURE: 'palette',
  SERVICES: 'briefcase',
  STUDY: 'book-open',
  WELLNESS: 'heart',
};

export const ACTIVITY_TYPE_COLORS: Record<string, string> = {
  FOOD: '#FF5252',
  NIGHTLIFE: '#AB47BC',
  CULTURE: '#42A5F5',
  SERVICES: '#78909C',
  STUDY: '#00B0FF',
  WELLNESS: '#4CAF50',
};
