/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import { useState } from 'react';
import Link from 'next/link';
import { Plus, Ticket, MoreVertical, ToggleLeft, ToggleRight, Pencil, Trash2, Clock, Hash } from 'lucide-react';

interface Discount {
  id: string;
  title: string;
  description: string;
  discountPercent: number;
  code: string;
  validUntil: Date;
  maxRedemptions: number;
  currentRedemptions: number;
  isActive: boolean;
}

const DEMO_DISCOUNTS: Discount[] = [
  {
    id: 'd1', title: '20% Off Caffè', description: 'Sconto su caffè e cornetto',
    discountPercent: 20, code: 'UNIWAY20', validUntil: new Date('2026-06-30'),
    maxRedemptions: 500, currentRedemptions: 89, isActive: true,
  },
  {
    id: 'd2', title: 'Ingresso Omaggio', description: 'Ingresso gratuito in lista UNIWAY',
    discountPercent: 100, code: 'UNIWAYFREE', validUntil: new Date('2026-05-15'),
    maxRedemptions: 200, currentRedemptions: 67, isActive: true,
  },
  {
    id: 'd3', title: 'Menu Studente €8', description: 'Pasta + bevanda per studenti',
    discountPercent: 30, code: 'STUDENT8', validUntil: new Date('2026-04-20'),
    maxRedemptions: 100, currentRedemptions: 100, isActive: false,
  },
];

function getStatus(d: Discount): { label: string; color: string } {
  if (d.currentRedemptions >= d.maxRedemptions) return { label: 'Esaurito', color: 'text-orange-400 bg-orange-500/10' };
  if (new Date(d.validUntil) < new Date()) return { label: 'Scaduto', color: 'text-red-400 bg-red-500/10' };
  if (!d.isActive) return { label: 'Inattivo', color: 'text-zinc-500 bg-zinc-700/50' };
  return { label: 'Attivo', color: 'text-emerald-400 bg-emerald-500/10' };
}

export default function DiscountsPage() {
  const { currentVenue } = useVenue();
  const [discounts, setDiscounts] = useState<Discount[]>(DEMO_DISCOUNTS);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  if (!currentVenue) {
    return <div className="text-[var(--muted-foreground)]">Seleziona un locale.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sconti</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">
            Gestisci le offerte di {currentVenue.name}
          </p>
        </div>
        <Link
          href="/dashboard/discounts/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
                     bg-[var(--primary)] text-black hover:brightness-110 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Nuovo Sconto
        </Link>
      </div>

      <div className="space-y-3">
        {discounts.map((disc) => {
          const status = getStatus(disc);
          return (
            <div key={disc.id}
                 className={`rounded-2xl border bg-[var(--card)] p-5 transition-all
                   ${disc.isActive ? 'border-[var(--border)]' : 'border-[var(--border)] opacity-60'}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-sm">{disc.title}</h3>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mb-3">{disc.description}</p>
                  <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)]">
                    <div className="flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5" />
                      <span>{disc.discountPercent}% sconto</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Hash className="w-3.5 h-3.5" />
                      <span className="font-mono">{disc.code}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{disc.currentRedemptions}/{disc.maxRedemptions} riscatti</span>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(menuOpen === disc.id ? null : disc.id)}
                    className="p-2 rounded-xl hover:bg-[var(--secondary)] transition-colors"
                  >
                    <MoreVertical className="w-4 h-4 text-[var(--muted-foreground)]" />
                  </button>
                  {menuOpen === disc.id && (
                    <div className="absolute top-full right-0 mt-1 w-48 bg-[var(--card)] border border-[var(--border)]
                                    rounded-xl shadow-2xl shadow-black/40 z-50 overflow-hidden p-1.5">
                      <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs hover:bg-[var(--secondary)] transition-all">
                        {disc.isActive ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
                        {disc.isActive ? 'Disattiva' : 'Attiva'}
                      </button>
                      <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs hover:bg-[var(--secondary)] transition-all">
                        <Pencil className="w-4 h-4" />
                        Modifica
                      </button>
                      <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-all">
                        <Trash2 className="w-4 h-4" />
                        Elimina
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
