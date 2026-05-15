/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import Link from 'next/link';
import { CalendarDays, Ticket, Plus } from 'lucide-react';

export function QuickActions() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Link
        href="/dashboard/events/new"
        className="flex items-center gap-4 p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)]
                   hover:border-[var(--primary)]/30 hover:bg-[var(--primary)]/5 transition-all group"
      >
        <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center
                        group-hover:bg-[var(--primary)]/20 transition-colors">
          <CalendarDays className="w-6 h-6 text-[var(--primary)]" />
        </div>
        <div>
          <p className="text-sm font-semibold">Crea Evento</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Pubblica un nuovo evento visibile nell'app
          </p>
        </div>
        <Plus className="w-5 h-5 text-[var(--muted-foreground)] ml-auto group-hover:text-[var(--primary)] transition-colors" />
      </Link>

      <Link
        href="/dashboard/discounts/new"
        className="flex items-center gap-4 p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)]
                   hover:border-[var(--primary)]/30 hover:bg-[var(--primary)]/5 transition-all group"
      >
        <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center
                        group-hover:bg-purple-500/20 transition-colors">
          <Ticket className="w-6 h-6 text-purple-400" />
        </div>
        <div>
          <p className="text-sm font-semibold">Nuovo Sconto</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Crea un'offerta per attrarre utenti
          </p>
        </div>
        <Plus className="w-5 h-5 text-[var(--muted-foreground)] ml-auto group-hover:text-purple-400 transition-colors" />
      </Link>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
