/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import { Settings, Store, Phone, MapPin, Palette } from 'lucide-react';

export default function SettingsPage() {
  const { currentVenue } = useVenue();

  if (!currentVenue) return <div className="text-[var(--muted-foreground)]">Seleziona un locale.</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Impostazioni</h1>
        <p className="text-[var(--muted-foreground)] text-sm mt-1">
          Configurazione di {currentVenue.name}
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-5">
        <div className="flex items-center gap-4 pb-5 border-b border-[var(--border)]">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-black"
               style={{ backgroundColor: currentVenue.color }}>
            {currentVenue.name.charAt(0)}
          </div>
          <div>
            <h2 className="font-semibold">{currentVenue.name}</h2>
            <p className="text-xs text-[var(--muted-foreground)]">{currentVenue.type}</p>
          </div>
        </div>

        {[
          { label: 'Nome Locale', value: currentVenue.name, icon: Store },
          { label: 'Indirizzo', value: currentVenue.address || 'Non impostato', icon: MapPin },
          { label: 'Telefono', value: currentVenue.phone || 'Non impostato', icon: Phone },
          { label: 'Colore Marker', value: currentVenue.color, icon: Palette },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <item.icon className="w-4 h-4 text-[var(--muted-foreground)]" />
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">{item.label}</p>
                <p className="text-sm font-medium mt-0.5">{item.value}</p>
              </div>
            </div>
            <button className="text-xs text-[var(--primary)] hover:underline">Modifica</button>
          </div>
        ))}
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
