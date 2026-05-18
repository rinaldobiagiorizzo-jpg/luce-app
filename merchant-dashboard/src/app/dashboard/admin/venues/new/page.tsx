/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Building2, MapPin, Phone, Palette } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const ACTIVITY_TYPES = ['FOOD', 'NIGHTLIFE', 'CULTURE', 'SERVICES', 'STUDY', 'WELLNESS'] as const;

const venueSchema = z.object({
  name: z.string().min(2).max(80),
  type: z.enum(ACTIVITY_TYPES),
  description: z.string().min(5).max(300),
  fullDescription: z.string().min(10).max(1000),
  address: z.string().min(5).max(200),
  phone: z.string().min(5).max(20),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Colore HEX non valido'),
  icon: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  coverImage: z.string().url().optional().or(z.literal('')),
  ownerEmail: z.string().email('Email non valida'),
});

type VenueFormValues = z.infer<typeof venueSchema>;

export default function NewVenuePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<VenueFormValues>({
    resolver: zodResolver(venueSchema),
    defaultValues: {
      name: '', type: 'FOOD', description: '', fullDescription: '',
      address: '', phone: '', color: '#FFCA28', icon: 'coffee',
      latitude: 41.9028, longitude: 12.4964, coverImage: '', ownerEmail: '',
    },
  });

  const onSubmit = async (data: VenueFormValues) => {
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'venues'), {
        name: data.name,
        slug: data.name.toLowerCase().replace(/\s+/g, '-'),
        type: data.type,
        description: data.description,
        fullDescription: data.fullDescription,
        address: data.address,
        phone: data.phone,
        color: data.color,
        icon: data.icon,
        location: { latitude: data.latitude, longitude: data.longitude },
        coverImage: data.coverImage || '',
        tags: [],
        isActive: true,
        ownerId: '', // Will be set when claims are assigned
        ownerEmail: data.ownerEmail,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      router.push('/dashboard/admin');
    } catch (err) {
      console.error('Error creating venue:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin" className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center hover:bg-[var(--secondary)]/80 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Onboarding Locale</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-0.5">Registra un nuovo esercente sulla piattaforma</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Building2 className="w-3.5 h-3.5" /> Nome
              </label>
              <input {...register('name')} placeholder="UNIWAY Caffè" className={inputClass} />
              {errors.name && <p className="text-xs text-red-400 mt-1.5">{errors.name.message}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2 block">Tipo</label>
              <select {...register('type')} className={inputClass}>
                {ACTIVITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2 block">Descrizione Breve</label>
            <input {...register('description')} placeholder="Caffè artigianale e lieviti freschi" className={inputClass} />
            {errors.description && <p className="text-xs text-red-400 mt-1.5">{errors.description.message}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2 block">Descrizione Completa</label>
            <textarea {...register('fullDescription')} rows={3} placeholder="Descrizione dettagliata del locale..." className={inputClass + ' resize-none'} />
            {errors.fullDescription && <p className="text-xs text-red-400 mt-1.5">{errors.fullDescription.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <MapPin className="w-3.5 h-3.5" /> Indirizzo
              </label>
              <input {...register('address')} placeholder="Via dei Fori Imperiali, Roma" className={inputClass} />
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Phone className="w-3.5 h-3.5" /> Telefono
              </label>
              <input {...register('phone')} placeholder="+39 06 1234 5678" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Palette className="w-3.5 h-3.5" /> Colore
              </label>
              <input {...register('color')} type="color" className="w-full h-12 rounded-xl border border-[var(--border)] bg-[var(--input)] cursor-pointer" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2 block">Latitudine</label>
              <input {...register('latitude', { valueAsNumber: true })} type="number" step="0.0001" className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2 block">Longitudine</label>
              <input {...register('longitude', { valueAsNumber: true })} type="number" step="0.0001" className={inputClass} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2 block">
              Email Proprietario (per assegnazione claims)
            </label>
            <input {...register('ownerEmail')} type="email" placeholder="proprietario@esempio.it" className={inputClass} />
            {errors.ownerEmail && <p className="text-xs text-red-400 mt-1.5">{errors.ownerEmail.message}</p>}
          </div>
        </div>

        <button type="submit" disabled={submitting}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold bg-amber-500 text-black hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]">
          {submitting ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <><Save className="w-4 h-4" />Registra Locale</>}
        </button>
      </form>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
