'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Lock, Eye, EyeOff, AlertCircle, Shield } from 'lucide-react';
import { adminAuth } from '@/services/adminAuth';
import {
  StudioWorkspace,
  type StudioMode,
} from '@/components/studio/StudioWorkspace';

function AdminStudioEntry() {
  const searchParams = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [adminIdInput, setAdminIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    setIsAuthenticated(adminAuth.isAuthenticated());
    setAuthChecked(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = adminAuth.login(adminIdInput, passwordInput);
    if (res.success) {
      setIsAuthenticated(true);
      setAdminIdInput('');
      setPasswordInput('');
    } else {
      setLoginError(res.message || 'Invalid credentials');
    }
  };

  const handleLogout = () => {
    adminAuth.logout();
    setIsAuthenticated(false);
  };

  if (!authChecked) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Loading HUTARK ADMIN STUDIO...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-4 text-white">
        <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
          <div className="space-y-3 text-center">
            <Link
              href="/"
              className="mx-auto inline-flex items-center gap-2.5"
              title="Return to Website Homepage"
            >
              <div className="relative h-10 w-8 flex-shrink-0">
                <Image
                  src="/images/hutark-mark.png"
                  alt="HUTARK"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <span className="text-2xl font-black tracking-[0.18em] text-white">
                HUTARK
              </span>
            </Link>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-600/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-300">
              <Shield className="h-3.5 w-3.5" />
              HUTARK ADMIN STUDIO
            </div>
            <p className="text-xs text-slate-400">
              Sign in to access Visual Editing, Manual CMS, and Split-View Studio.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Admin ID
              </label>
              <input
                type="text"
                required
                value={adminIdInput}
                onChange={(e) => setAdminIdInput(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 pr-10 text-sm text-white outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500"
            >
              <Lock className="h-4 w-4" />
              <span>Enter HUTARK Admin Studio</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const modeParam = searchParams.get('mode');
  const initialMode: StudioMode =
    modeParam === 'visual' || modeParam === 'manual' || modeParam === 'split'
      ? modeParam
      : 'split';
  const initialPageId = searchParams.get('page') || 'home';

  return (
    <StudioWorkspace
      initialMode={initialMode}
      initialPageId={initialPageId}
      onLogout={handleLogout}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
          Initializing HUTARK ADMIN STUDIO...
        </div>
      }
    >
      <AdminStudioEntry />
    </Suspense>
  );
}
