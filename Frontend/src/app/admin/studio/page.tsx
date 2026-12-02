'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Lock } from 'lucide-react';
import { adminAuth } from '@/services/adminAuth';
import {
  StudioWorkspace,
  type StudioMode,
} from '@/components/studio/StudioWorkspace';

function StudioPageContent() {
  const searchParams = useSearchParams();
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    setAuthed(adminAuth.isAuthenticated());
  }, []);

  if (authed === null) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Loading HUTARK Admin Studio...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-950 p-6 text-center text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold">HUTARK Admin Authentication Required</h1>
        <p className="max-w-md text-sm text-slate-400">
          Please sign in via the HUTARK Admin Portal to access Visual Editing,
          Manual CMS, and Split-View Studio.
        </p>
        <Link
          href="/admin"
          className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Go to Admin Login
        </Link>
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
    />
  );
}

export default function AdminStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
          Initializing Studio...
        </div>
      }
    >
      <StudioPageContent />
    </Suspense>
  );
}
