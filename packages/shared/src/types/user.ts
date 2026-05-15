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

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
