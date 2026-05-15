/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import { Shield, Building2, Users, CalendarDays, Ticket } from 'lucide-react';

export default function AdminPage() {
  const { allVenues } = useVenue();

  const stats = [
    { label: 'Locali Totali', value: allVenues.length, icon: Building2, color: 'text-amber-400' },
    { label: 'Locali Attivi', value: allVenues.filter(v => v.isActive).length, icon: Shield, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <Shield className="w-6 h-6 text-amber-400" />
          <h1 className="text-2xl font-bold tracking-tight">Piattaforma</h1>
        </div>
        <p className="text-[var(--muted-foreground)] text-sm">
          Pannello di controllo globale — Solo Super Admin
        </p>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
            <stat.icon className={`w-5 h-5 ${stat.color} mb-3`} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Venues List */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <div className="p-5 border-b border-[var(--border)]">
          <h2 className="font-semibold text-sm">Tutti i Locali</h2>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {allVenues.length === 0 ? (
            <div className="p-8 text-center text-[var(--muted-foreground)] text-sm">
              Nessun locale registrato. Usa il pannello "Locali" per aggiungerne uno.
            </div>
          ) : (
            allVenues.map((venue) => (
              <div key={venue.id} className="flex items-center gap-4 p-4 hover:bg-[var(--secondary)]/50 transition-all">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-black"
                     style={{ backgroundColor: venue.color }}>
                  {venue.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{venue.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{venue.type} · {venue.address}</p>
                </div>
                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md
                  ${venue.isActive ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-500 bg-zinc-700/50'}`}>
                  {venue.isActive ? 'Attivo' : 'Inattivo'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
