import { useCallback, useEffect, useRef, useState } from 'react';
import {
  caseStudyBySlug,
  isCaseStudySlug,
  type CaseStudy,
  type CaseStudySlug,
} from '../data/caseStudies';
import { restoreScrollPosition } from '../components/layout/scroll';

const PREFIX = '#case-study/';

function slugFromHash(hash: string): CaseStudySlug | null {
  if (!hash.startsWith(PREFIX)) return null;
  try {
    const value = decodeURIComponent(hash.slice(PREFIX.length));
    return isCaseStudySlug(value) ? value : null;
  } catch {
    return null;
  }
}

function isInvalidCaseStudyHash(hash: string) {
  return hash.startsWith(PREFIX) && slugFromHash(hash) === null;
}

export function useCaseStudyRoute() {
  const initial = slugFromHash(window.location.hash);
  const [activeSlug, setActiveSlug] = useState<CaseStudySlug | null>(initial);
  const activeSlugRef = useRef<CaseStudySlug | null>(initial);
  const openerRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(window.scrollY);

  const restoreContext = useCallback(() => {
    requestAnimationFrame(() => {
      restoreScrollPosition(scrollRef.current);
      (openerRef.current ?? document.querySelector<HTMLElement>('#work h2'))?.focus();
    });
  }, []);

  useEffect(() => {
    if (isInvalidCaseStudyHash(window.location.hash)) {
      history.replaceState(null, '', '#work');
    }
  }, []);

  useEffect(() => {
    const onHistory = () => {
      if (isInvalidCaseStudyHash(window.location.hash)) {
        history.replaceState(null, '', '#work');
      }
      const next = slugFromHash(window.location.hash);
      if (activeSlugRef.current === next) return;
      activeSlugRef.current = next;
      setActiveSlug(next);
      if (!next) restoreContext();
    };

    window.addEventListener('popstate', onHistory);
    window.addEventListener('hashchange', onHistory);
    return () => {
      window.removeEventListener('popstate', onHistory);
      window.removeEventListener('hashchange', onHistory);
    };
  }, [restoreContext]);

  const openCaseStudy = useCallback((slug: CaseStudySlug, opener: HTMLElement) => {
    scrollRef.current = window.scrollY;
    openerRef.current = opener;
    history.pushState({ caseStudyOverlay: true }, '', PREFIX + slug);
    activeSlugRef.current = slug;
    setActiveSlug(slug);
  }, []);

  const closeCaseStudy = useCallback(() => {
    if (history.state?.caseStudyOverlay) {
      history.back();
      return;
    }
    history.replaceState(null, '', '#work');
    activeSlugRef.current = null;
    setActiveSlug(null);
    restoreContext();
  }, [restoreContext]);

  const activeCaseStudy: CaseStudy | null = activeSlug
    ? caseStudyBySlug.get(activeSlug) ?? null
    : null;

  return { activeCaseStudy, openCaseStudy, closeCaseStudy };
}
