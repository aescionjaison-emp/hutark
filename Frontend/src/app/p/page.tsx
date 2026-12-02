'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { studioStore, type StudioPageConfig } from '@/services/studioStore';
import { StudioSectionRenderer } from '@/components/studio/StudioSectionRenderer';

function CustomStudioPageContent() {
  const searchParams = useSearchParams();
  const slugParam = (searchParams.get('slug') || '').replace(/^\//, '').trim();
  const [page, setPage] = useState<StudioPageConfig | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => {
      const state = studioStore.getState();
      const allPages = Object.values(state.publishedPages);
      const found =
        allPages.find(
          (p) =>
            p.published &&
            p.slug.replace(/^\//, '').toLowerCase() === slugParam.toLowerCase()
        ) || null;
      setPage(found);
      setLoaded(true);
    };
    sync();
    return studioStore.subscribe(sync);
  }, [slugParam]);

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        Loading page...
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Page Not Found</h1>
        <p className="max-w-md text-sm text-slate-600">
          This custom page has not been published yet or its slug has changed in
          HUTARK Admin Studio.
        </p>
        <Link
          href="/"
          className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <StudioSectionRenderer sections={page.sections} isEditor={false} />
    </main>
  );
}

export default function DynamicStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <CustomStudioPageContent />
    </Suspense>
  );
}
