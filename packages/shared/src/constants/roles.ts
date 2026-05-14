/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
export const USER_ROLES = ['consumer', 'merchant', 'super_admin'] as const;

export const ROLE_LABELS: Record<string, string> = {
  consumer: 'Consumatore',
  merchant: 'Esercente',
  super_admin: 'Super Admin',
};

export const ROLE_PERMISSIONS = {
  consumer: {
    canReadVenues: true,
    canWriteVenues: false,
    canReadOwnProfile: true,
    canManageEvents: false,
    canManageDiscounts: false,
    canAccessAdmin: false,
    canManageUsers: false,
  },
  merchant: {
    canReadVenues: true,
    canWriteVenues: true, // own venue only
    canReadOwnProfile: true,
    canManageEvents: true, // own venue only
    canManageDiscounts: true, // own venue only
    canAccessAdmin: false,
    canManageUsers: false,
  },
  super_admin: {
    canReadVenues: true,
    canWriteVenues: true, // all venues
    canReadOwnProfile: true,
    canManageEvents: true, // all venues
    canManageDiscounts: true, // all venues
    canAccessAdmin: true,
    canManageUsers: true,
  },
} as const;
