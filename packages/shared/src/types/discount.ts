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
