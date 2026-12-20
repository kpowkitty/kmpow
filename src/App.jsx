import { Suspense } from 'react';
import { BrowserRouter, matchRoutes, useLocation, useRoutes } from 'react-router';
import FadeAppBar from './FadeAppBar';
import LoadingStars from './LoadingStars';
import TwinklyStars from './TwinklyStars';
import { ROUTES } from './routes';

const BACKDROP = {
  position: 'fixed',
  top: 0, left: 0, width: '100vw', height: '100vh',
  backgroundColor: 'black',
  zIndex: 0,
  pointerEvents: 'none'
};

function AppContent() {
  const location = useLocation();
  const page = useRoutes(ROUTES);
  const { twinkle } = matchRoutes(ROUTES, location)[0].route; // '*' always matches

  return (
    <>
      <FadeAppBar position="top" />
      <div style={BACKDROP} />
      {twinkle !== null && <TwinklyStars count={twinkle} pageKey={location.pathname} />}
      <Suspense fallback={<LoadingStars />}>{page}</Suspense>
      <FadeAppBar position="bottom" />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
