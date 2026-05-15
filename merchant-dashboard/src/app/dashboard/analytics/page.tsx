/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useVenue } from '@/context/venue-context';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { Info, TrendingUp, Users, Ticket } from 'lucide-react';
import { useState } from 'react';

// Demo data for charts
const VISITORS_MONTHLY = [
  { month: 'Gen', visitors: 820, redemptions: 95 },
  { month: 'Feb', visitors: 1050, redemptions: 120 },
  { month: 'Mar', visitors: 980, redemptions: 110 },
  { month: 'Apr', visitors: 1320, redemptions: 185 },
  { month: 'Mag', visitors: 1580, redemptions: 210 },
  { month: 'Giu', visitors: 1420, redemptions: 195 },
];

const DISCOUNT_BREAKDOWN = [
  { name: '20% Off Caffè', count: 89, fill: '#FFCA28' },
  { name: 'Ingresso Free', count: 67, fill: '#AB47BC' },
  { name: 'Menu Studente', count: 45, fill: '#42A5F5' },
  { name: 'Sconto 15%', count: 32, fill: '#4CAF50' },
];

const RETENTION_DATA = [
  { week: 'S1', rate: 72 },
  { week: 'S2', rate: 68 },
  { week: 'S3', rate: 75 },
  { week: 'S4', rate: 71 },
  { week: 'S5', rate: 78 },
  { week: 'S6', rate: 82 },
  { week: 'S7', rate: 79 },
  { week: 'S8', rate: 85 },
];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: '#18181b',
    border: '1px solid #27272a',
    borderRadius: '12px',
    fontSize: '12px',
    color: '#fafafa',
    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
  },
  labelStyle: { color: '#a1a1aa', fontSize: '11px', marginBottom: '4px' },
};

function MetricTooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
      >
        <Info className="w-3.5 h-3.5" />
      </button>
      {show && (
        <div className="absolute bottom-full right-0 mb-2 w-56 p-3 rounded-xl bg-zinc-900 border border-zinc-700 
                        shadow-xl z-50 text-xs text-zinc-300 leading-relaxed">
          {text}
        </div>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  const { currentVenue } = useVenue();

  if (!currentVenue) {
    return <div className="text-[var(--muted-foreground)]">Seleziona un locale per vedere le analitiche.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analitiche</h1>
        <p className="text-[var(--muted-foreground)] text-sm mt-1">
          Dati storici e previsioni per {currentVenue.name}
        </p>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-[var(--muted-foreground)]">Lead Velocity</span>
            </div>
            <MetricTooltip text="Tasso di crescita degli utenti che scoprono il tuo locale ogni settimana. Un valore positivo indica crescita organica." />
          </div>
          <p className="text-2xl font-bold mt-3">+18.5%</p>
          <p className="text-[10px] text-emerald-400 mt-1">↑ In crescita rispetto al mese scorso</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-[var(--muted-foreground)]">Retention 30gg</span>
            </div>
            <MetricTooltip text="Percentuale di utenti che tornano a interagire col tuo locale entro 30 giorni dalla prima visita." />
          </div>
          <p className="text-2xl font-bold mt-3">79%</p>
          <p className="text-[10px] text-blue-400 mt-1">Ottimo — sopra la media piattaforma (65%)</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-[var(--muted-foreground)]">Tasso Redenzione</span>
            </div>
            <MetricTooltip text="Rapporto tra sconti visualizzati e sconti effettivamente utilizzati. Sopra il 10% è un ottimo risultato." />
          </div>
          <p className="text-2xl font-bold mt-3">14.5%</p>
          <p className="text-[10px] text-purple-400 mt-1">Eccellente — top 20% della piattaforma</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visitors + Redemptions Line Chart */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <h3 className="text-sm font-semibold mb-1">Visite e Riscatti Mensili</h3>
          <p className="text-xs text-[var(--muted-foreground)] mb-6">Trend degli ultimi 6 mesi</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={VISITORS_MONTHLY} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFCA28" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#FFCA28" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradRedemptions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#AB47BC" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#AB47BC" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                <Tooltip {...tooltipStyle} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }} />
                <Area type="monotone" dataKey="visitors" name="Visite" stroke="#FFCA28" strokeWidth={2} fill="url(#gradVisitors)" dot={false} />
                <Area type="monotone" dataKey="redemptions" name="Riscatti" stroke="#AB47BC" strokeWidth={2} fill="url(#gradRedemptions)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Discount Breakdown Bar Chart */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <h3 className="text-sm font-semibold mb-1">Sconti per Tipologia</h3>
          <p className="text-xs text-[var(--muted-foreground)] mb-6">Distribuzione dei riscatti</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DISCOUNT_BREAKDOWN} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#a1a1aa' }} width={120} />
                <Tooltip {...tooltipStyle} formatter={(value: number) => [`${value} riscatti`, 'Riscatti']} />
                <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Retention Trend */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold">Trend Retention</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">Percentuale di ritorno utenti per settimana</p>
            </div>
            <MetricTooltip text="Questo grafico mostra quanti utenti che hanno visitato il tuo locale tornano nelle settimane successive. Un trend in crescita indica fidelizzazione." />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RETENTION_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis domain={[60, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(value: number) => [`${value}%`, 'Retention']} />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#42A5F5"
                  strokeWidth={2.5}
                  dot={{ fill: '#42A5F5', r: 4, stroke: '#09090b', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#42A5F5', stroke: '#09090b', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
