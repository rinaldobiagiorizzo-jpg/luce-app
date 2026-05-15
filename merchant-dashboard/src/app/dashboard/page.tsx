/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import { useAuth } from '@/context/auth-context';
import { KPICards } from '@/components/dashboard/kpi-cards';
import { VisitorsChart } from '@/components/dashboard/visitors-chart';
import { RecentRedemptions } from '@/components/dashboard/recent-redemptions';
import { QuickActions } from '@/components/dashboard/quick-actions';

export default function DashboardOverview() {
  const { currentVenue, isLoadingVenue } = useVenue();
  const { isSuperAdmin } = useAuth();

  if (isLoadingVenue) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-[var(--muted-foreground)]">Caricamento dati...</div>
      </div>
    );
  }

  if (!currentVenue) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center gap-4">
        <p className="text-[var(--muted-foreground)]">
          {isSuperAdmin 
            ? 'Nessun locale trovato. Crea il primo locale dal pannello Admin.'
            : 'Nessun locale associato al tuo account. Contatta l\'amministratore.'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Panoramica</h1>
        <p className="text-[var(--muted-foreground)] text-sm mt-1">
          Metriche in tempo reale per {currentVenue.name}
        </p>
      </div>

      {/* KPI Grid */}
      <KPICards venueId={currentVenue.id} />

      {/* Charts + Feed Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <VisitorsChart venueId={currentVenue.id} />
        </div>
        <div>
          <RecentRedemptions venueId={currentVenue.id} />
        </div>
      </div>

      {/* Quick Actions */}
      <QuickActions />
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
