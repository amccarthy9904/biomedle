import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import Game from './components/biomedle/Game';
import Archive from './components/biomedle/Archive';
import Titled from './components/pages/Titled';
import HowToPlay from './components/pages/HowToPlay';
import About from './components/pages/About';
import Privacy from './components/pages/Privacy';
import Contact from './components/pages/Contact';
import BiomesIndex from './components/pages/BiomesIndex';
import BiomePage from './components/pages/BiomePage';
import NotFound from './components/pages/NotFound';
import ScrollToTop from './components/pages/ScrollToTop';
import LegacyRedirect from './components/pages/LegacyRedirect';
import { SettingsProvider } from './components/biomedle/SettingsContext';
import { ARCHIVE_PATH, GAME_PATH, pageFor } from './routes';

// Review lab (npm run review): import.meta.env.DEV is false in production builds, which drop it.
const ReviewLab = import.meta.env.DEV ? lazy(() => import('./review/ReviewLab')) : null;

const page = (path, el) => <Route path={path} element={<Titled title={pageFor(path).title}>{el}</Titled>} />;

const BiomeRoute = () => {
  const { pathname } = useLocation();
  const p = pageFor(pathname.replace(/\/$/, ''));
  return p ? <Titled title={p.title}><BiomePage /></Titled> : <NotFound />;
};

const App = () => (
  <SettingsProvider>
  {/* Page changes render at once, not as a React transition: Back must restore the page before the browser restores its scroll. */}
  <BrowserRouter useTransitions={false}>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<Navigate to={GAME_PATH} replace />} />
      {page('/how-to-play', <HowToPlay />)}
      {page('/about', <About />)}
      {page('/privacy', <Privacy />)}
      {page('/contact', <Contact />)}
      {page('/biomes', <BiomesIndex />)}
      <Route path="/biomes/:slug" element={<BiomeRoute />} />
      {page(GAME_PATH, <Game />)}
      {page(ARCHIVE_PATH, <Archive />)}
      {ReviewLab && <Route path="/biomedle/demo" element={<Suspense fallback={null}><ReviewLab /></Suspense>} />}
      <Route path="/game" element={<LegacyRedirect to={GAME_PATH} />} />
      <Route path="/game/archive" element={<LegacyRedirect to={ARCHIVE_PATH} />} />
      <Route path="/gamestart" element={<LegacyRedirect to={GAME_PATH} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
  </SettingsProvider>
);

export default App;
