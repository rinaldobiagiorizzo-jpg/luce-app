/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ArrowLeft, Save, Calendar, Users, Type, FileText, Image } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const eventSchema = z.object({
  title: z.string().min(3, 'Il titolo deve avere almeno 3 caratteri').max(80),
  description: z.string().min(10, 'La descrizione deve avere almeno 10 caratteri').max(500),
  startsAt: z.string().min(1, 'Data di inizio richiesta'),
  endsAt: z.string().min(1, 'Data di fine richiesta'),
  maxParticipants: z.number().min(1, 'Minimo 1 partecipante').max(100000),
  coverImage: z.string().url('URL immagine non valido').optional().or(z.literal('')),
});

type EventFormValues = z.infer<typeof eventSchema>;

export default function NewEventPage() {
  const { currentVenue } = useVenue();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      description: '',
      startsAt: '',
      endsAt: '',
      maxParticipants: 50,
      coverImage: '',
    },
  });

  const onSubmit = async (data: EventFormValues) => {
    if (!currentVenue) return;
    setSubmitting(true);

    try {
      await addDoc(collection(db, 'venues', currentVenue.id, 'events'), {
        title: data.title,
        description: data.description,
        startsAt: Timestamp.fromDate(new Date(data.startsAt)),
        endsAt: Timestamp.fromDate(new Date(data.endsAt)),
        maxParticipants: data.maxParticipants,
        currentParticipants: 0,
        coverImage: data.coverImage || '',
        isActive: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      router.push('/dashboard/events');
    } catch (err) {
      console.error('Error creating event:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentVenue) {
    return <div className="text-[var(--muted-foreground)]">Seleziona un locale.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/events"
          className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center
                     hover:bg-[var(--secondary)]/80 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Nuovo Evento</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-0.5">{currentVenue.name}</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              <Type className="w-3.5 h-3.5" /> Titolo
            </label>
            <input
              {...register('title')}
              placeholder="es. DJ Set Sabato Notte"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm 
                         placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all"
            />
            {errors.title && <p className="text-xs text-red-400 mt-1.5">{errors.title.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              <FileText className="w-3.5 h-3.5" /> Descrizione
            </label>
            <textarea
              {...register('description')}
              placeholder="Descrivi l'evento..."
              rows={3}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm 
                         placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 
                         transition-all resize-none"
            />
            {errors.description && <p className="text-xs text-red-400 mt-1.5">{errors.description.message}</p>}
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Calendar className="w-3.5 h-3.5" /> Inizio
              </label>
              <input
                {...register('startsAt')}
                type="datetime-local"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm 
                           focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all
                           [color-scheme:dark]"
              />
              {errors.startsAt && <p className="text-xs text-red-400 mt-1.5">{errors.startsAt.message}</p>}
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Calendar className="w-3.5 h-3.5" /> Fine
              </label>
              <input
                {...register('endsAt')}
                type="datetime-local"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm 
                           focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all
                           [color-scheme:dark]"
              />
              {errors.endsAt && <p className="text-xs text-red-400 mt-1.5">{errors.endsAt.message}</p>}
            </div>
          </div>

          {/* Max Participants */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              <Users className="w-3.5 h-3.5" /> Max Partecipanti
            </label>
            <input
              {...register('maxParticipants', { valueAsNumber: true })}
              type="number"
              min={1}
              placeholder="50"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm 
                         placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all"
            />
            {errors.maxParticipants && <p className="text-xs text-red-400 mt-1.5">{errors.maxParticipants.message}</p>}
          </div>

          {/* Cover Image URL */}
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              <Image className="w-3.5 h-3.5" /> Immagine Cover (URL)
            </label>
            <input
              {...register('coverImage')}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm 
                         placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all"
            />
            {errors.coverImage && <p className="text-xs text-red-400 mt-1.5">{errors.coverImage.message}</p>}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold
                     bg-[var(--primary)] text-black hover:brightness-110 disabled:opacity-50 
                     disabled:cursor-not-allowed transition-all active:scale-[0.98]"
        >
          {submitting ? (
            <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
          ) : (
            <>
              <Save className="w-4 h-4" />
              Pubblica Evento
            </>
          )}
        </button>
      </form>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
