import { useCallback, useEffect, useRef, useState } from 'react';
import {
  caseStudyBySlug,
  isCaseStudySlug,
  type CaseStudy,
  type CaseStudySlug,
} from '../data/caseStudies';
import {
  restoreScrollPosition,
  scrollToSection,
  setScrollLocked,
} from '../components/layout/scroll';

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
  const initialInvalidRef = useRef(isInvalidCaseStudyHash(window.location.hash));
  const [activeSlug, setActiveSlug] = useState<CaseStudySlug | null>(initial);
  const activeSlugRef = useRef<CaseStudySlug | null>(initial);
  const openerRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef(window.scrollY);
  const navigationFrameRef = useRef(0);
  const historyFrameRef = useRef(0);

  const scheduleSectionNavigation = useCallback((hash: string, focusHeading = false) => {
    if (!hash || hash.startsWith(PREFIX)) return;
    if (navigationFrameRef.current) cancelAnimationFrame(navigationFrameRef.current);
    navigationFrameRef.current = requestAnimationFrame(() => {
      navigationFrameRef.current = 0;
      scrollToSection(hash, { immediate: true, focusHeading });
    });
  }, []);

  const returnToWork = useCallback(() => {
    if (navigationFrameRef.current) cancelAnimationFrame(navigationFrameRef.current);
    navigationFrameRef.current = requestAnimationFrame(() => {
      navigationFrameRef.current = 0;
      setScrollLocked(false);
      scrollToSection('#work', { immediate: true, focusHeading: true });
    });
  }, []);

  const restoreContext = useCallback(() => {
    if (!openerRef.current) {
      returnToWork();
      return;
    }
    if (navigationFrameRef.current) cancelAnimationFrame(navigationFrameRef.current);
    navigationFrameRef.current = requestAnimationFrame(() => {
      navigationFrameRef.current = 0;
      restoreScrollPosition(scrollRef.current);
      openerRef.current?.focus({ preventScroll: true });
    });
  }, [returnToWork]);

  useEffect(() => {
    if (initialInvalidRef.current) {
      history.replaceState(null, '', '#work');
      activeSlugRef.current = null;
      openerRef.current = null;
      setActiveSlug(null);
      returnToWork();
      return;
    }
    scheduleSectionNavigation(window.location.hash);
  }, [returnToWork, scheduleSectionNavigation]);

  useEffect(() => {
    const handleHistory = () => {
      if (isInvalidCaseStudyHash(window.location.hash)) {
        history.replaceState(null, '', '#work');
        activeSlugRef.current = null;
        openerRef.current = null;
        setActiveSlug(null);
        returnToWork();
        return;
      }
      const next = slugFromHash(window.location.hash);
      if (next) {
        if (activeSlugRef.current === next) return;
        activeSlugRef.current = next;
        setActiveSlug(next);
        return;
      }
      if (activeSlugRef.current) {
        activeSlugRef.current = null;
        setActiveSlug(null);
        restoreContext();
        return;
      }
      scheduleSectionNavigation(window.location.hash);
    };

    const onHistory = () => {
      if (historyFrameRef.current) cancelAnimationFrame(historyFrameRef.current);
      historyFrameRef.current = requestAnimationFrame(() => {
        historyFrameRef.current = 0;
        handleHistory();
      });
    };

    window.addEventListener('popstate', onHistory);
    window.addEventListener('hashchange', onHistory);
    return () => {
      window.removeEventListener('popstate', onHistory);
      window.removeEventListener('hashchange', onHistory);
      if (historyFrameRef.current) cancelAnimationFrame(historyFrameRef.current);
      if (navigationFrameRef.current) cancelAnimationFrame(navigationFrameRef.current);
    };
  }, [restoreContext, returnToWork, scheduleSectionNavigation]);

  const openCaseStudy = useCallback((slug: CaseStudySlug, opener: HTMLElement) => {
    scrollRef.current = window.scrollY;
    openerRef.current = opener;
    history.pushState({ caseStudyOverlay: true }, '', PREFIX + slug);
    activeSlugRef.current = slug;
    setActiveSlug(slug);
  }, []);

  const closeCaseStudy = useCallback(() => {
    if (history.state?.caseStudyOverlay && openerRef.current) {
      history.back();
      return;
    }
    history.replaceState(null, '', '#work');
    activeSlugRef.current = null;
    openerRef.current = null;
    setActiveSlug(null);
    returnToWork();
  }, [returnToWork]);

  const activeCaseStudy: CaseStudy | null = activeSlug
    ? caseStudyBySlug.get(activeSlug) ?? null
    : null;

  return { activeCaseStudy, openCaseStudy, closeCaseStudy };
}
