/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { Ticket, Clock } from 'lucide-react';

const DEMO_REDEMPTIONS = [
  { id: '1', userName: 'Mario R.', discountTitle: '20% Off Caffè', time: '2 min fa' },
  { id: '2', userName: 'Sara L.', discountTitle: 'Ingresso Free', time: '15 min fa' },
  { id: '3', userName: 'Alex T.', discountTitle: 'Menu Studente €8', time: '1 ora fa' },
  { id: '4', userName: 'Giulia P.', discountTitle: 'Sconto 15%', time: '2 ore fa' },
  { id: '5', userName: 'Luca M.', discountTitle: '20% Off Caffè', time: '3 ore fa' },
];

export function RecentRedemptions({ venueId }: { venueId: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold">Ultimi Riscatti</h3>
          <p className="text-xs text-[var(--muted-foreground)] mt-1">Feed in tempo reale</p>
        </div>
        <Ticket className="w-5 h-5 text-[var(--muted-foreground)]" />
      </div>

      <div className="space-y-3">
        {DEMO_REDEMPTIONS.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 rounded-xl bg-[var(--secondary)] 
                       hover:bg-[var(--secondary)]/80 transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-[var(--primary)]">
                {item.userName.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{item.userName}</p>
              <p className="text-[11px] text-[var(--muted-foreground)] truncate">{item.discountTitle}</p>
            </div>
            <div className="flex items-center gap-1 text-[var(--muted-foreground)] shrink-0">
              <Clock className="w-3 h-3" />
              <span className="text-[10px]">{item.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
