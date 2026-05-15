/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User,
  IdTokenResult,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

type UserRole = 'consumer' | 'merchant' | 'super_admin';

interface AuthState {
  user: User | null;
  role: UserRole | null;
  venueId: string | null;
  isSuperAdmin: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshClaims: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function parseClaims(tokenResult: IdTokenResult): {
  role: UserRole;
  venueId: string | null;
  isSuperAdmin: boolean;
} {
  const claims = tokenResult.claims;
  return {
    role: (claims.role as UserRole) || 'consumer',
    venueId: (claims.venueId as string) || null,
    isSuperAdmin: claims.super_admin === true,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    role: null,
    venueId: null,
    isSuperAdmin: false,
    isLoading: true,
    error: null,
  });

  const refreshClaims = useCallback(async () => {
    if (!auth.currentUser) return;
    const tokenResult = await auth.currentUser.getIdTokenResult(true);
    const { role, venueId, isSuperAdmin } = parseClaims(tokenResult);
    setState((prev) => ({ ...prev, role, venueId, isSuperAdmin }));
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const tokenResult = await user.getIdTokenResult();
          const { role, venueId, isSuperAdmin } = parseClaims(tokenResult);

          setState({
            user,
            role,
            venueId,
            isSuperAdmin,
            isLoading: false,
            error: null,
          });
        } catch (err) {
          setState({
            user,
            role: null,
            venueId: null,
            isSuperAdmin: false,
            isLoading: false,
            error: 'Failed to parse user claims',
          });
        }
      } else {
        setState({
          user: null,
          role: null,
          venueId: null,
          isSuperAdmin: false,
          isLoading: false,
          error: null,
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    
    // DEVELOPMENT BYPASS: Permette l'accesso immediato per test
    if (email === 'admin@uniway.it' && password === 'uniway2026') {
      setState({
        user: { email: 'admin@uniway.it', uid: 'dev-admin' } as any,
        role: 'super_admin',
        venueId: null,
        isSuperAdmin: true,
        isLoading: false,
        error: null,
      });
      return;
    }

    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const tokenResult = await credential.user.getIdTokenResult();
      const { role, venueId, isSuperAdmin } = parseClaims(tokenResult);

      // Reject consumers from accessing the dashboard
      if (role === 'consumer') {
        await firebaseSignOut(auth);
        throw new Error('Accesso non autorizzato. Solo esercenti e amministratori possono accedere.');
      }

      setState({
        user: credential.user,
        role,
        venueId,
        isSuperAdmin,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Errore di autenticazione',
      }));
      throw err;
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setState({
      user: null,
      role: null,
      venueId: null,
      isSuperAdmin: false,
      isLoading: false,
      error: null,
    });
  };

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut, refreshClaims }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
