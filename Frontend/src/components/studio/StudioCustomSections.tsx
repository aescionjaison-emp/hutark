'use client';

import React, { useEffect, useState } from 'react';
import { studioStore, type StudioSection } from '@/services/studioStore';
import { StudioSectionRenderer } from './StudioSectionRenderer';

interface StudioCustomSectionsProps {
  pageId: string;
}

export function StudioCustomSections({ pageId }: StudioCustomSectionsProps) {
  const [sections, setSections] = useState<StudioSection[]>([]);

  useEffect(() => {
    const sync = () => {
      const state = studioStore.getState();
      const page = state.publishedPages[pageId];
      setSections(page?.published ? page.sections : []);
    };
    sync();
    return studioStore.subscribe(sync);
  }, [pageId]);

  if (!sections || sections.length === 0) return null;

  return <StudioSectionRenderer sections={sections} isEditor={false} />;
}
