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
import { ArrowLeft, Save, Ticket, Hash, Calendar, Users, FileText } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const discountSchema = z.object({
  title: z.string().min(3, 'Il titolo deve avere almeno 3 caratteri').max(80),
  description: z.string().min(5, 'La descrizione deve avere almeno 5 caratteri').max(300),
  discountPercent: z.number().min(1, 'Minimo 1%').max(100, 'Massimo 100%'),
  code: z.string().min(3, 'Il codice deve avere almeno 3 caratteri').max(20).toUpperCase(),
  validFrom: z.string().min(1, 'Data inizio richiesta'),
  validUntil: z.string().min(1, 'Data fine richiesta'),
  maxRedemptions: z.number().min(1, 'Minimo 1 riscatto').max(100000),
});

type DiscountFormValues = z.infer<typeof discountSchema>;

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'UNIWAY';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export default function NewDiscountPage() {
  const { currentVenue } = useVenue();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<DiscountFormValues>({
    resolver: zodResolver(discountSchema),
    defaultValues: {
      title: '', description: '', discountPercent: 10,
      code: generateCode(), validFrom: '', validUntil: '', maxRedemptions: 100,
    },
  });

  const onSubmit = async (data: DiscountFormValues) => {
    if (!currentVenue) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'venues', currentVenue.id, 'discounts'), {
        ...data,
        code: data.code.toUpperCase(),
        validFrom: Timestamp.fromDate(new Date(data.validFrom)),
        validUntil: Timestamp.fromDate(new Date(data.validUntil)),
        currentRedemptions: 0,
        isActive: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      router.push('/dashboard/discounts');
    } catch (err) {
      console.error('Error creating discount:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentVenue) return <div className="text-[var(--muted-foreground)]">Seleziona un locale.</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/discounts" className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center hover:bg-[var(--secondary)]/80 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Nuovo Sconto</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-0.5">{currentVenue.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-5">
          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              <Ticket className="w-3.5 h-3.5" /> Titolo
            </label>
            <input {...register('title')} placeholder="es. 20% Off Caffè" className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all" />
            {errors.title && <p className="text-xs text-red-400 mt-1.5">{errors.title.message}</p>}
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              <FileText className="w-3.5 h-3.5" /> Descrizione
            </label>
            <textarea {...register('description')} placeholder="Descrivi lo sconto..." rows={2} className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all resize-none" />
            {errors.description && <p className="text-xs text-red-400 mt-1.5">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                Percentuale (%)
              </label>
              <input {...register('discountPercent', { valueAsNumber: true })} type="number" min={1} max={100} className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all" />
              {errors.discountPercent && <p className="text-xs text-red-400 mt-1.5">{errors.discountPercent.message}</p>}
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Hash className="w-3.5 h-3.5" /> Codice
              </label>
              <div className="flex gap-2">
                <input {...register('code')} className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all" />
                <button type="button" onClick={() => setValue('code', generateCode())}
                  className="px-3 py-3 rounded-xl bg-[var(--secondary)] text-xs hover:bg-[var(--secondary)]/80 transition-all">
                  🔄
                </button>
              </div>
              {errors.code && <p className="text-xs text-red-400 mt-1.5">{errors.code.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Calendar className="w-3.5 h-3.5" /> Valido da
              </label>
              <input {...register('validFrom')} type="datetime-local" className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all [color-scheme:dark]" />
              {errors.validFrom && <p className="text-xs text-red-400 mt-1.5">{errors.validFrom.message}</p>}
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                <Calendar className="w-3.5 h-3.5" /> Valido fino a
              </label>
              <input {...register('validUntil')} type="datetime-local" className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all [color-scheme:dark]" />
              {errors.validUntil && <p className="text-xs text-red-400 mt-1.5">{errors.validUntil.message}</p>}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              <Users className="w-3.5 h-3.5" /> Max Riscatti
            </label>
            <input {...register('maxRedemptions', { valueAsNumber: true })} type="number" min={1} className="w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 transition-all" />
            {errors.maxRedemptions && <p className="text-xs text-red-400 mt-1.5">{errors.maxRedemptions.message}</p>}
          </div>
        </div>

        <button type="submit" disabled={submitting}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold bg-[var(--primary)] text-black hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]">
          {submitting ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <><Save className="w-4 h-4" />Pubblica Sconto</>}
        </button>
      </form>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
