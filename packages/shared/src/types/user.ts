/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
/**
 * User — Platform user profile stored in Firestore.
 * Stored at: Firestore /users/{uid}
 */
export interface PlatformUser {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  venueId: string | null;
  interests: string[];
  avatar: string;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'consumer' | 'merchant' | 'super_admin';

/**
 * Firebase Custom Claims shape injected into JWT tokens.
 */
export interface CustomClaims {
  role: UserRole;
  venueId: string | null;
  super_admin: boolean;
}

/**
 * Redemption — Records when a consumer redeems a discount.
 * Stored at: Firestore /redemptions/{redemptionId}
 */
export interface Redemption {
  id: string;
  userId: string;
  userName: string;
  venueId: string;
  discountId: string;
  discountTitle: string;
  redeemedAt: Date;
  status: 'pending' | 'confirmed' | 'expired';
}
