import { lazy, Suspense, useEffect } from 'react';
import { SmoothScroll } from './components/layout/SmoothScroll';
import { Nav } from './components/layout/Nav';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/sections/Hero';
import { Proof } from './components/sections/Proof';
import { FlagshipWork } from './components/sections/FlagshipWork';
import { ProjectLab } from './components/sections/ProjectLab';
import { Story } from './components/sections/Story';
import { Capabilities } from './components/sections/Capabilities';
import { Recognition } from './components/sections/Recognition';
import { Contact } from './components/sections/Contact';
import { CaseStudyPanel } from './components/case-study/CaseStudyPanel';
import { BuildEngineBoundary } from './components/canvas/BuildEngineBoundary';
import { StaticBuildEngine } from './components/canvas/StaticBuildEngine';
import { useIsBelowDesktop } from './hooks/useMediaQuery';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useWebGLSupport } from './hooks/useWebGLSupport';
import { useCaseStudyRoute } from './hooks/useCaseStudyRoute';
import { useTheme } from './theme/themeContext';
import { startScrollSignal } from './design/scrollSignal';
import './design/tokens.css';

/**
 * three.js is ~800KB and desktop-only, so it is code-split and only imported
 * when it will actually render. Phones and tablets never fetch the chunk.
 */
const BuildEngine = lazy(() =>
  import('./components/canvas/BuildEngine').then((module) => ({
    default: module.BuildEngine,
  }))
);

/**
 * Only the capable desktop path enters the lazy branch. Mobile, reduced motion,
 * loading and WebGL failure all render authored SVG without fetching Three/R3F.
 */
export default function App() {
  const theme = useTheme();
  const belowDesktop = useIsBelowDesktop();
  const reduce = useReducedMotion();
  const webGL = useWebGLSupport(!belowDesktop && !reduce);
  const useLiveEngine = !belowDesktop && !reduce && webGL === true;
  const { activeCaseStudy, openCaseStudy, closeCaseStudy } = useCaseStudyRoute();

  useEffect(() => {
    if (!useLiveEngine) return;
    return startScrollSignal();
  }, [useLiveEngine]);

  return (
    <SmoothScroll>
      <div
        className={`scene-layer ${useLiveEngine ? 'scene-layer--live' : 'scene-layer--static'}`}
        aria-hidden="true"
      >
        {useLiveEngine ? (
          <BuildEngineBoundary>
            <Suspense fallback={<StaticBuildEngine />}>
              <BuildEngine theme={theme.resolvedTheme} />
            </Suspense>
          </BuildEngineBoundary>
        ) : (
          <StaticBuildEngine />
        )}
      </div>

      <Nav />
      <main className="relative z-10">
        <Hero />
        <Proof />
        <FlagshipWork openCaseStudy={openCaseStudy} />
        <ProjectLab />
        <Story />
        <Capabilities />
        <Recognition />
        <Contact />
      </main>
      <Footer />
      <CaseStudyPanel study={activeCaseStudy} onClose={closeCaseStudy} />
      <div className="grain" aria-hidden="true" />
    </SmoothScroll>
  );
}
