/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import { Plus, Calendar, Users, MoreVertical, ToggleLeft, ToggleRight, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

interface Event {
  id: string;
  title: string;
  description: string;
  startsAt: any;
  endsAt: any;
  maxParticipants: number;
  currentParticipants: number;
  coverImage: string;
  isActive: boolean;
}

// Demo events
const DEMO_EVENTS: Event[] = [
  {
    id: 'demo_1',
    title: 'DJ Set — Sabato Notte',
    description: 'I migliori DJ della capitale si esibiscono live.',
    startsAt: new Date('2026-05-03T23:00:00'),
    endsAt: new Date('2026-05-04T04:00:00'),
    maxParticipants: 200,
    currentParticipants: 86,
    coverImage: '',
    isActive: true,
  },
  {
    id: 'demo_2',
    title: 'Brunch Domenicale',
    description: 'Brunch internazionale con specialty coffee.',
    startsAt: new Date('2026-05-04T10:00:00'),
    endsAt: new Date('2026-05-04T14:00:00'),
    maxParticipants: 40,
    currentParticipants: 18,
    coverImage: '',
    isActive: true,
  },
  {
    id: 'demo_3',
    title: 'Quiz Night',
    description: 'Serata trivia a squadre con premi.',
    startsAt: new Date('2026-05-06T21:00:00'),
    endsAt: new Date('2026-05-06T23:30:00'),
    maxParticipants: 60,
    currentParticipants: 45,
    coverImage: '',
    isActive: false,
  },
];

export default function EventsPage() {
  const { currentVenue } = useVenue();
  const [events, setEvents] = useState<Event[]>(DEMO_EVENTS);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const toggleActive = async (eventId: string) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === eventId ? { ...e, isActive: !e.isActive } : e))
    );
    // TODO: Update Firestore when connected
  };

  if (!currentVenue) {
    return <div className="text-[var(--muted-foreground)]">Seleziona un locale.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Eventi</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">
            Gestisci gli eventi di {currentVenue.name}
          </p>
        </div>
        <Link
          href="/dashboard/events/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
                     bg-[var(--primary)] text-black hover:brightness-110 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Nuovo Evento
        </Link>
      </div>

      {/* Events List */}
      <div className="space-y-3">
        {events.map((event) => (
          <div
            key={event.id}
            className={`rounded-2xl border bg-[var(--card)] p-5 transition-all
              ${event.isActive ? 'border-[var(--border)]' : 'border-[var(--border)] opacity-60'}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-sm">{event.title}</h3>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md
                    ${event.isActive
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-zinc-700/50 text-zinc-500'
                    }`}>
                    {event.isActive ? 'Attivo' : 'Inattivo'}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mb-3">{event.description}</p>
                <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)]">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {event.startsAt instanceof Date
                        ? format(event.startsAt, "d MMM yyyy · HH:mm", { locale: it })
                        : 'Data TBD'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>{event.currentParticipants}/{event.maxParticipants}</span>
                  </div>
                </div>
              </div>

              {/* Actions Menu */}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(menuOpen === event.id ? null : event.id)}
                  className="p-2 rounded-xl hover:bg-[var(--secondary)] transition-colors"
                >
                  <MoreVertical className="w-4 h-4 text-[var(--muted-foreground)]" />
                </button>
                {menuOpen === event.id && (
                  <div className="absolute top-full right-0 mt-1 w-48 bg-[var(--card)] border border-[var(--border)]
                                  rounded-xl shadow-2xl shadow-black/40 z-50 overflow-hidden p-1.5">
                    <button
                      onClick={() => { toggleActive(event.id); setMenuOpen(null); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs hover:bg-[var(--secondary)] transition-all"
                    >
                      {event.isActive ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
                      {event.isActive ? 'Disattiva' : 'Attiva'}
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
        ))}
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
