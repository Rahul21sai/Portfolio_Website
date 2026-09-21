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
import { useIsBelowDesktop } from './hooks/useMediaQuery';
import { useCaseStudyRoute } from './hooks/useCaseStudyRoute';
import { startScrollSignal } from './design/scrollSignal';
import './design/tokens.css';

/**
 * three.js is ~800KB and desktop-only, so it is code-split and only imported
 * when it will actually render. Phones and tablets never fetch the chunk.
 */
const OrchestrationGraph = lazy(() =>
  import('./components/canvas/OrchestrationGraph').then((m) => ({
    default: m.OrchestrationGraph,
  }))
);

/**
 * The scene is a persistent fixed layer behind the whole page rather than a
 * decoration inside the hero, so scrolling reads as one continuous camera move
 * through the graph. One WebGL context for the entire site.
 *
 * It is gated by UNMOUNTING below desktop, never by `display: none` — a hidden
 * container measures 0x0, which makes R3F skip configure() so the frameloop
 * change never lands, and the loop renders forever into an invisible element.
 */
export default function App() {
  const belowDesktop = useIsBelowDesktop();
  const { activeCaseStudy, openCaseStudy, closeCaseStudy } = useCaseStudyRoute();

  useEffect(() => startScrollSignal(), []);

  return (
    <SmoothScroll>
      {!belowDesktop && (
        <div className="scene-layer" aria-hidden="true">
          <Suspense fallback={null}>
            <OrchestrationGraph />
          </Suspense>
        </div>
      )}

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
