import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Compass from './pages/Compass';
import Access from './pages/Access';
import Growth from './pages/Growth';
import OurStory from './pages/OurStory';
import News from './pages/News';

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

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/compass" element={<Compass />} />
        <Route path="/access" element={<Access />} />
        <Route path="/growth" element={<Growth />} />
        <Route path="/our-story" element={<OurStory />} />
        <Route path="/news" element={<News />} />
        <Route
          path="/news/:slug"
          element={
            <Suspense fallback={<ArticleFallback />}>
              <NewsArticle />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}
