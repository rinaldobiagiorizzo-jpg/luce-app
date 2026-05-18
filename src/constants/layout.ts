/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
import { Dimensions } from 'react-native';
import { Easing } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

// ── Bottom-sheet snap positions ─────────────────────────────────────────────
export const SNAP_CLOSED = height - 150;
export const SNAP_HALF = height * 0.48;
export const SNAP_FULL = 60;

export type SnapState = 'CLOSED' | 'HALF' | 'FULL';

export const SNAP_TARGETS: Record<SnapState, number> = {
  CLOSED: SNAP_CLOSED,
  HALF: SNAP_HALF,
  FULL: SNAP_FULL,
};

// ── Easing ──────────────────────────────────────────────────────────────────
export const EASE = Easing.bezier(0.25, 0.1, 0.25, 1);
export const SHEET_DURATION = 360;

// ── Card dimensions ─────────────────────────────────────────────────────────
export const NF_CARD_WIDTH = (width - 48 - 10) / 2.4;
export const NF_CARD_HEIGHT = NF_CARD_WIDTH * 1.5;
export const BIG_CARD_WIDTH = 200;
export const BIG_CARD_HEIGHT = 290;
export const SPOT_CARD_WIDTH = 210;
export const SPOT_CARD_HEIGHT = 300;

// ── Screen dimensions (re-exported for convenience) ─────────────────────────
export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;
