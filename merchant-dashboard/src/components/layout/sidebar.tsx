/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { useVenue } from '@/context/venue-context';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  BarChart3,
  CalendarDays,
  Ticket,
  Settings,
  Shield,
  Building2,
  Users,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const MERCHANT_NAV = [
  { label: 'Panoramica', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Analitiche', href: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Eventi', href: '/dashboard/events', icon: CalendarDays },
  { label: 'Sconti', href: '/dashboard/discounts', icon: Ticket },
  { label: 'Impostazioni', href: '/dashboard/settings', icon: Settings },
];

const ADMIN_NAV = [
  { label: 'Piattaforma', href: '/dashboard/admin', icon: Shield },
  { label: 'Locali', href: '/dashboard/admin/venues', icon: Building2 },
  { label: 'Utenti', href: '/dashboard/admin/users', icon: Users },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { isSuperAdmin } = useAuth();
  const { currentVenue } = useVenue();

  return (
    <aside
      className={cn(
        'h-screen flex flex-col border-r border-[var(--border)] bg-[var(--card)] transition-sidebar shrink-0',
        collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]'
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 p-5 border-b border-[var(--border)]">
        <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-black"
             style={{ background: 'linear-gradient(135deg, #FFCA28, #FFB300)' }}>
          U
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h2 className="font-bold text-sm truncate">UniWay</h2>
            <p className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-widest">
              {isSuperAdmin ? 'Super Admin' : 'Dashboard'}
            </p>
          </div>
        )}
      </div>

      {/* Venue Badge */}
      {currentVenue && !collapsed && (
        <div className="mx-4 mt-4 p-3 rounded-xl bg-[var(--secondary)] border border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: currentVenue.color }} />
            <span className="text-xs font-medium truncate">{currentVenue.name}</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {MERCHANT_NAV.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-[var(--primary)] text-black'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]',
                collapsed && 'justify-center px-0'
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && item.label}
            </Link>
          );
        })}

        {/* Admin Section */}
        {isSuperAdmin && (
          <>
            <div className={cn('pt-4 pb-2', collapsed ? 'px-0' : 'px-3')}>
              {!collapsed && (
                <p className="text-[10px] font-semibold text-[var(--muted-foreground)] uppercase tracking-widest">
                  Amministrazione
                </p>
              )}
              {collapsed && <div className="w-6 h-px bg-[var(--border)] mx-auto" />}
            </div>
            {ADMIN_NAV.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard/admin' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                    isActive
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]',
                    collapsed && 'justify-center px-0'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {!collapsed && item.label}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      {/* Collapse Toggle */}
      <div className="p-3 border-t border-[var(--border)]">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs 
                     text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)] transition-all"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && 'Comprimi'}
        </button>
      </div>
    </aside>
  );
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
