'use client';

import React, { useEffect, useRef } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const retriedRef = useRef(false);

  useEffect(() => {
    console.error('[HUTARK ErrorBoundary]', error);
    const msg = error?.message || '';
    const isDomSyncError =
      msg.includes('removeChild') ||
      msg.includes('insertBefore') ||
      msg.includes('NotFoundError');
    if (isDomSyncError && !retriedRef.current) {
      retriedRef.current = true;
      const t = setTimeout(() => reset(), 50);
      return () => clearTimeout(t);
    }
  }, [error, reset]);

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center bg-white px-6 py-16 text-center text-slate-900">
      <div className="max-w-lg rounded-2xl border border-slate-200 bg-slate-50 p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          Something went wrong while loading this view
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          {error?.message || 'An unexpected client-side error occurred.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Reload Page
          </button>
        </div>
      </div>
    </div>
  );
}
