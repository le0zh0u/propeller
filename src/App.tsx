import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { APP_ROUTES, type RoutePath } from './routes';
import MetaSync from './components/MetaSync';
import Home from './pages/Home';
import Compass from './pages/Compass';
import Access from './pages/Access';
import Growth from './pages/Growth';
import OurStory from './pages/OurStory';
import News from './pages/News';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfUse from './pages/TermsOfUse';
import CookieSettings from './pages/CookieSettings';

// The Markdown renderer is only needed on the article page — keep it out of the main bundle.
const NewsArticle = lazy(() => import('./pages/NewsArticle'));

function ArticleFallback() {
  return (
    <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center px-6">
      <span className="uppercase tracking-[0.3em] text-sm text-white/40 font-semibold">
        Loading
      </span>
    </div>
  );
}

/** The page behind each route. Typed against the route list, so it cannot drift. */
const ELEMENTS: Record<RoutePath, ReactNode> = {
  '/': <Home />,
  '/compass': <Compass />,
  '/access': <Access />,
  '/growth': <Growth />,
  '/our-story': <OurStory />,
  '/news': <News />,
  '/privacy-policy': <PrivacyPolicy />,
  '/terms-of-use': <TermsOfUse />,
  '/cookie-settings': <CookieSettings />,
  '/news/:slug': (
    <Suspense fallback={<ArticleFallback />}>
      <NewsArticle />
    </Suspense>
  ),
};

export default function App() {
  return (
    <>
      <MetaSync />
      <Routes>
        <Route element={<MainLayout />}>
          {APP_ROUTES.map((route) => (
            <Route key={route.path} path={route.path} element={ELEMENTS[route.path]} />
          ))}
        </Route>
      </Routes>
    </>
  );
}
