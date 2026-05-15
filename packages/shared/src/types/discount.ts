/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
/**
 * Discount — Represents a promotional offer at a Venue.
 * Stored at: Firestore /venues/{venueId}/discounts/{discountId}
 */
export interface Discount {
  id: string;
  venueId: string;
  title: string;
  description: string;
  discountPercent: number;
  code: string;
  validFrom: Date;
  validUntil: Date;
  maxRedemptions: number;
  currentRedemptions: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscountFormData {
  title: string;
  description: string;
  discountPercent: number;
  code: string;
  validFrom: string;
  validUntil: string;
  maxRedemptions: number;
}

export type DiscountStatus = 'active' | 'expired' | 'exhausted' | 'scheduled';

export function getDiscountStatus(discount: Discount): DiscountStatus {
  const now = new Date();
  if (discount.currentRedemptions >= discount.maxRedemptions) return 'exhausted';
  if (new Date(discount.validUntil) < now) return 'expired';
  if (new Date(discount.validFrom) > now) return 'scheduled';
  return 'active';
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
