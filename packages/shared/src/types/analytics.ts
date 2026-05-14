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
