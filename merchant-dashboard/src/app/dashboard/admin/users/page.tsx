/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { Users, Shield, Search, UserPlus, Mail, MoreHorizontal } from 'lucide-react';

const MOCK_USERS = [
  { id: '1', name: 'Rinaldo B.', email: 'admin@uniway.it', role: 'super_admin', status: 'active' },
  { id: '2', name: 'Marco V.', email: 'uniway-caffe@test.it', role: 'merchant', status: 'active' },
  { id: '3', name: 'Sara L.', email: 'sara@utente.it', role: 'consumer', status: 'active' },
  { id: '4', name: 'Luca M.', email: 'luca@test.it', role: 'consumer', status: 'inactive' },
];

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Gestione Utenti</h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">
            Gestisci i permessi e i ruoli di tutti gli utenti UniWay
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
                     bg-amber-500 text-black hover:brightness-110 transition-all active:scale-[0.98]"
        >
          <UserPlus className="w-4 h-4" />
          Invita Utente
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
        <input
          type="text"
          placeholder="Cerca per nome o email..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm
                     focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
        />
      </div>

      {/* Users List */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
        <div className="divide-y divide-[var(--border)]">
          {MOCK_USERS.map((user) => (
            <div key={user.id} className="flex items-center gap-4 p-5 hover:bg-[var(--secondary)]/30 transition-all group">
              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold border border-[var(--border)]">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold truncate">{user.name}</p>
                  {user.role === 'super_admin' && (
                    <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20">
                      <Shield className="w-3 h-3 text-amber-400" />
                      <span className="text-[9px] font-bold text-amber-400 uppercase">Admin</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                  <Mail className="w-3 h-3" />
                  <span>{user.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md
                  ${user.status === 'active' ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-500 bg-zinc-700/50'}`}>
                  {user.status === 'active' ? 'Attivo' : 'Inattivo'}
                </span>
                <button className="p-2 rounded-lg hover:bg-[var(--secondary)] transition-colors">
                  <MoreHorizontal className="w-4 h-4 text-[var(--muted-foreground)]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
