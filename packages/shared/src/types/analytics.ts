/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
/**
 * Analytics — Aggregated KPI data per venue per day.
 * Stored at: Firestore /analytics/{venueId}/daily/{YYYY-MM-DD}
 */
export interface DailyAnalytics {
  date: string; // YYYY-MM-DD
  venueId: string;
  totalVisitors: number;
  discountsRedeemed: number;
  eventsCreated: number;
  redemptionRate: number; // 0-100
  topDiscount: string | null;
}

export interface KPICard {
  label: string;
  value: string | number;
  trend: number; // percentage change vs previous period
  trendDirection: 'up' | 'down' | 'neutral';
  icon: string;
  tooltip: string;
}

export interface AnalyticsDateRange {
  from: Date;
  to: Date;
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
