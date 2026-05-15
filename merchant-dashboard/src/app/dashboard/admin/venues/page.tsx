/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import { Building2, Plus, Search, Filter, MoreVertical, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function AdminVenuesPage() {
  const { allVenues } = useVenue();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Gestione Locali</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">
            Visualizza e gestisci tutti i {allVenues.length} locali registrati
          </p>
        </div>
        <Link
          href="/dashboard/admin/venues/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
                     bg-amber-500 text-black hover:brightness-110 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Aggiungi Locale
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
          <input
            type="text"
            placeholder="Cerca per nome, indirizzo o tipo..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm
                       focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]
                           text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-all">
          <Filter className="w-4 h-4" />
          Filtri
        </button>
      </div>

      {/* Venues Grid/Table */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/30">
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Locale</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Tipo</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Contatti</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Stato</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {allVenues.map((venue) => (
              <tr key={venue.id} className="hover:bg-[var(--secondary)]/30 transition-all group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-black"
                         style={{ backgroundColor: venue.color }}>
                      {venue.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{venue.name}</p>
                      <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-[200px]">
                        {venue.address}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs text-[var(--muted-foreground)]">{venue.type}</span>
                </td>
                <td className="px-6 py-4 text-xs text-[var(--muted-foreground)]">
                  {venue.phone || 'N/A'}
                </td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md
                    ${venue.isActive ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-500 bg-zinc-700/50'}`}>
                    {venue.isActive ? 'Attivo' : 'Inattivo'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-[var(--secondary)] transition-colors text-[var(--muted-foreground)] hover:text-amber-400">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-[var(--secondary)] transition-colors text-[var(--muted-foreground)]">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
