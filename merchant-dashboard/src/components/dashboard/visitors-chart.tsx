/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// Demo data — will be replaced by Firestore query
const DEMO_DATA = [
  { day: 'Lun', visitors: 86 },
  { day: 'Mar', visitors: 105 },
  { day: 'Mer', visitors: 92 },
  { day: 'Gio', visitors: 128 },
  { day: 'Ven', visitors: 164 },
  { day: 'Sab', visitors: 189 },
  { day: 'Dom', visitors: 124 },
];

export function VisitorsChart({ venueId }: { venueId: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
      <div className="mb-6">
        <h3 className="text-sm font-semibold">Andamento Visite</h3>
        <p className="text-xs text-[var(--muted-foreground)] mt-1">Ultimi 7 giorni</p>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={DEMO_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="visitorsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFCA28" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#FFCA28" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#71717a' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#71717a' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#18181b',
                border: '1px solid #27272a',
                borderRadius: '12px',
                fontSize: '12px',
                color: '#fafafa',
                boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
              }}
              labelStyle={{ color: '#a1a1aa', fontSize: '11px', marginBottom: '4px' }}
              formatter={(value: number) => [`${value} visite`, 'Visite']}
            />
            <Area
              type="monotone"
              dataKey="visitors"
              stroke="#FFCA28"
              strokeWidth={2}
              fill="url(#visitorsGradient)"
              dot={false}
              activeDot={{ r: 5, fill: '#FFCA28', stroke: '#09090b', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
