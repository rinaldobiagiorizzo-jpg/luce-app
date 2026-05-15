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

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
