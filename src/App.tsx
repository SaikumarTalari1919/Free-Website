import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { GitHubProvider } from './context/GitHubContext';
import { Layout } from './components/Layout';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const StudioPage = lazy(() => import('./pages/StudioPage').then((m) => ({ default: m.StudioPage })));
const FreeTextToSpeechPage = lazy(() => import('./pages/FreeTextToSpeechPage').then((m) => ({ default: m.FreeTextToSpeechPage })));
const DownloadPage = lazy(() => import('./pages/DownloadPage').then((m) => ({ default: m.DownloadPage })));
const HowToUsePage = lazy(() => import('./pages/HowToUsePage').then((m) => ({ default: m.HowToUsePage })));
const SamplesPage = lazy(() => import('./pages/SamplesPage').then((m) => ({ default: m.SamplesPage })));
const ModelsPage = lazy(() => import('./pages/ModelsPage').then((m) => ({ default: m.ModelsPage })));
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const OpenSourcePage = lazy(() => import('./pages/OpenSourcePage').then((m) => ({ default: m.OpenSourcePage })));
const ReleasesPage = lazy(() => import('./pages/ReleasesPage').then((m) => ({ default: m.ReleasesPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const PageLoader: React.FC = () => (
  <div className="container-page py-24">
    <div className="mx-auto max-w-3xl space-y-4 animate-pulse">
      <div className="h-4 w-28 rounded bg-bg-elevated" />
      <div className="h-12 w-3/4 rounded-xl bg-bg-elevated" />
      <div className="h-5 w-full rounded bg-bg-elevated" />
      <div className="h-5 w-2/3 rounded bg-bg-elevated" />
    </div>
  </div>
);

export const App: React.FC = () => {
  // Normalize basename without trailing slash for React Router
  const rawBase = import.meta.env.BASE_URL || '/';
  const basename = rawBase === '/' ? '/' : rawBase.replace(/\/+$/, '');

  return (
    <MotionConfig reducedMotion="user">
      <GitHubProvider>
        <BrowserRouter basename={basename}>
          <Layout>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/studio" element={<StudioPage />} />
                <Route path="/voxstudio" element={<FreeTextToSpeechPage />} />
                <Route path="/freetexttospeech" element={<FreeTextToSpeechPage />} />
                <Route path="/download" element={<DownloadPage />} />
                <Route path="/how-to-use" element={<HowToUsePage />} />
                <Route path="/samples" element={<SamplesPage />} />
                <Route path="/models" element={<ModelsPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/open-source" element={<OpenSourcePage />} />
                <Route path="/releases" element={<ReleasesPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </GitHubProvider>
    </MotionConfig>
  );
};

export default App;
