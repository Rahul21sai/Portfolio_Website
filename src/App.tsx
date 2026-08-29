import { SmoothScroll } from './components/layout/SmoothScroll';
import { Nav } from './components/layout/Nav';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/sections/Hero';
import { Work } from './components/sections/Work';
import { Now } from './components/sections/Now';
import { Capabilities } from './components/sections/Capabilities';
import { Recognition } from './components/sections/Recognition';
import { Contact } from './components/sections/Contact';
import './design/tokens.css';

/**
 * The artificial 3-second LoadingScreen is gone — it delayed first paint for
 * everyone to hide a bundle cost, and the component also had two competing
 * completion paths. CustomCursor is gone too: it required `body { cursor: none }`,
 * which left some viewports with no visible cursor at all.
 */
export default function App() {
  return (
    <SmoothScroll>
      <Nav />
      <main>
        <Hero />
        <Work />
        <Now />
        <Capabilities />
        <Recognition />
        <Contact />
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
    </SmoothScroll>
  );
}
