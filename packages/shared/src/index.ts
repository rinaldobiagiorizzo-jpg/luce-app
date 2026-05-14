/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
// @uniway/shared — Core domain models, types, and constants for the UniWay platform.

// Domain Types
export type {
  Venue,
  ActivityType,
  VenueFormData,
  VenueEvent,
  EventFormData,
  Discount,
  DiscountFormData,
  DiscountStatus,
  PlatformUser,
  UserRole,
  CustomClaims,
  Redemption,
  DailyAnalytics,
  KPICard,
  AnalyticsDateRange,
} from './types';

export { getDiscountStatus } from './types';

// Constants
export {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LABELS,
  ACTIVITY_TYPE_ICONS,
  ACTIVITY_TYPE_COLORS,
} from './constants/activity-types';

export {
  USER_ROLES,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
} from './constants/roles';

// Firebase Config
export { firebaseConfig } from './firebase-config';
