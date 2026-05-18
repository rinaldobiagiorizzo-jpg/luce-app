/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
export const typography = {
  headlineXl: {
    fontFamily: 'Manrope_300Light',
    fontSize: 48,
    lineHeight: 52,
    letterSpacing: 2.4, // 0.05em
  },
  headlineLg: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: 0.96, // 0.03em
  },
  bodyMd: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 16,
    lineHeight: 25.6, // 1.6
    letterSpacing: 0.16, // 0.01em
  },
  labelSm: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 1.2, // 0.1em
    textTransform: 'uppercase' as const,
  },
};
