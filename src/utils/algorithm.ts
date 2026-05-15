/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Activity } from '../data/sharedData';

export const calculateMatchScore = (activity: Activity, userInterests: string[]): number => {
  let score = 0;

  // 1. Tag matching (highest weight)
  if (activity.tags && userInterests.length > 0) {
    activity.tags.forEach(tag => {
      if (userInterests.includes(tag)) {
        score += 30;
      }
    });
  }

  // 2. Type/Category broad matching (medium weight)
  // Map general ActivityTypes to possible interests to give a baseline score
  // E.g., if user likes 'Clubbing' or 'Musica', give points to NIGHTLIFE
  const typeMapping: Record<string, string[]> = {
    'FOOD': ['Cibo', 'Relax'],
    'NIGHTLIFE': ['Clubbing', 'Musica'],
    'CULTURE': ['Arte'],
    'STUDY': ['Studio'],
    'WELLNESS': ['Sport', 'Natura', 'Relax'],
    'SERVICES': ['Tech']
  };

  const relatedInterests = typeMapping[activity.type] || [];
  const hasTypeMatch = relatedInterests.some(interest => userInterests.includes(interest));
  
  if (hasTypeMatch) {
    score += 15;
  }

  // 3. Popularity weighting (low weight but acts as a tie-breaker and boosts huge events)
  const popStr = String(activity.participants).replace(/[^0-9]/g, '');
  const popularity = parseInt(popStr, 10);
  
  if (!isNaN(popularity)) {
    // e.g. 100 participants = +5 points. 1000 participants = +50 points.
    // Cap at 50 points to prevent mega-events from overriding perfect interest matches
    score += Math.min(popularity * 0.05, 50);
  }

  return score;
};

export const sortActivitiesByMatch = (activities: Activity[], userInterests: string[]): Activity[] => {
  return [...activities].sort((a, b) => {
    const scoreA = calculateMatchScore(a, userInterests);
    const scoreB = calculateMatchScore(b, userInterests);
    return scoreB - scoreA; // Descending
  });
};

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
