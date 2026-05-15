/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Users, Ticket, TrendingUp, CalendarDays, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPIData {
  visitors: number;
  visitorsTrend: number;
  redemptions: number;
  redemptionsTrend: number;
  redemptionRate: number;
  rateTrend: number;
  activeEvents: number;
}

// Demo data for initial display before Firebase is populated
const DEMO_KPI: KPIData = {
  visitors: 124,
  visitorsTrend: 12.5,
  redemptions: 18,
  redemptionsTrend: 8.3,
  redemptionRate: 14.5,
  rateTrend: 2.1,
  activeEvents: 3,
};

export function KPICards({ venueId }: { venueId: string }) {
  const [kpi, setKpi] = useState<KPIData>(DEMO_KPI);
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  const cards = [
    {
      id: 'visitors',
      label: 'Visite Oggi',
      value: kpi.visitors,
      trend: kpi.visitorsTrend,
      icon: Users,
      tooltip: 'Numero di utenti unici che hanno interagito con il tuo locale oggi tramite l\'app UniWay.',
      format: (v: number) => v.toString(),
    },
    {
      id: 'redemptions',
      label: 'Sconti Riscossi',
      value: kpi.redemptions,
      trend: kpi.redemptionsTrend,
      icon: Ticket,
      tooltip: 'Quanti codici sconto sono stati effettivamente utilizzati dagli utenti oggi.',
      format: (v: number) => v.toString(),
    },
    {
      id: 'rate',
      label: 'Tasso Redenzione',
      value: kpi.redemptionRate,
      trend: kpi.rateTrend,
      icon: TrendingUp,
      tooltip: 'Percentuale di utenti che, dopo aver visto il tuo sconto, lo hanno effettivamente riscattato. Un buon tasso è sopra il 10%.',
      format: (v: number) => `${v.toFixed(1)}%`,
    },
    {
      id: 'events',
      label: 'Eventi Attivi',
      value: kpi.activeEvents,
      trend: 0,
      icon: CalendarDays,
      tooltip: 'Numero di eventi attualmente pubblicati e visibili agli utenti nell\'app.',
      format: (v: number) => v.toString(),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.id}
          className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 
                     hover:border-[var(--primary)]/30 transition-all group"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center
                            group-hover:bg-[var(--primary)]/10 transition-colors">
              <card.icon className="w-5 h-5 text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />
            </div>
            <button
              onMouseEnter={() => setShowTooltip(card.id)}
              onMouseLeave={() => setShowTooltip(null)}
              className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          <p className="text-2xl font-bold tracking-tight">{card.format(card.value)}</p>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-[var(--muted-foreground)]">{card.label}</p>
            {card.trend !== 0 && (
              <span className={cn(
                'text-xs font-medium px-1.5 py-0.5 rounded-md',
                card.trend > 0 ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'
              )}>
                {card.trend > 0 ? '+' : ''}{card.trend}%
              </span>
            )}
          </div>

          {/* Tooltip */}
          {showTooltip === card.id && (
            <div className="absolute top-14 right-4 w-56 p-3 rounded-xl bg-zinc-900 border border-zinc-700 
                            shadow-xl z-50 text-xs text-zinc-300 leading-relaxed">
              {card.tooltip}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
