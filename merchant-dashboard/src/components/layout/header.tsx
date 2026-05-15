/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useAuth } from '@/context/auth-context';
import { useVenue } from '@/context/venue-context';
import { LogOut, ChevronDown, Shield } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export function DashboardHeader() {
  const { user, isSuperAdmin, signOut } = useAuth();
  const { currentVenue, allVenues, switchVenue } = useVenue();
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setShowSwitcher(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-[var(--border)] bg-[var(--card)]">
      {/* Left: Venue name / Tenant Switcher */}
      <div className="flex items-center gap-3">
        {isSuperAdmin && (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">Admin</span>
          </div>
        )}

        {isSuperAdmin && allVenues.length > 0 ? (
          <div className="relative" ref={switcherRef}>
            <button
              onClick={() => setShowSwitcher(!showSwitcher)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[var(--secondary)] transition-all"
            >
              {currentVenue && (
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: currentVenue.color }} />
              )}
              <span className="text-sm font-semibold">
                {currentVenue?.name || 'Seleziona locale'}
              </span>
              <ChevronDown className="w-4 h-4 text-[var(--muted-foreground)]" />
            </button>

            {showSwitcher && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl shadow-black/40 z-50 overflow-hidden">
                <div className="p-3 border-b border-[var(--border)]">
                  <p className="text-[10px] font-semibold text-[var(--muted-foreground)] uppercase tracking-widest">
                    Cambia locale
                  </p>
                </div>
                <div className="max-h-60 overflow-y-auto p-2">
                  {allVenues.map((venue) => (
                    <button
                      key={venue.id}
                      onClick={() => {
                        switchVenue(venue.id);
                        setShowSwitcher(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                        ${currentVenue?.id === venue.id
                          ? 'bg-[var(--primary)] text-black font-semibold'
                          : 'hover:bg-[var(--secondary)] text-[var(--foreground)]'
                        }`}
                    >
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: venue.color }} />
                      <span className="truncate">{venue.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <h1 className="text-sm font-semibold">
            {currentVenue?.name || 'Dashboard'}
          </h1>
        )}
      </div>

      {/* Right: User Menu */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[var(--secondary)] transition-all"
        >
          <div className="w-8 h-8 rounded-full bg-[var(--secondary)] flex items-center justify-center text-xs font-bold">
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm text-[var(--muted-foreground)] hidden sm:block">
            {user?.email}
          </span>
        </button>

        {showMenu && (
          <div className="absolute top-full right-0 mt-2 w-56 bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl shadow-black/40 z-50 overflow-hidden p-2">
            <div className="px-3 py-2 border-b border-[var(--border)] mb-2">
              <p className="text-xs text-[var(--muted-foreground)] truncate">{user?.email}</p>
            </div>
            <button
              onClick={() => {
                setShowMenu(false);
                signOut();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Esci
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
