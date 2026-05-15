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

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
