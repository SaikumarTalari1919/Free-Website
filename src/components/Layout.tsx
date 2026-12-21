import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { BackToTop } from './BackToTop';
import { AnalyticsConsentBanner } from './AnalyticsConsentBanner';
import { observeView, trackEvent } from '../utils/analytics';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname, hash } = useLocation();

  useEffect(() => observeView(() => {
    trackEvent('page_view', { page_path: pathname });
    if (pathname.replace(/\/$/, '') === '/how-to-use') {
      trackEvent('documentation_opened', { page_path: pathname }, `doc_${pathname}`);
    }
  }), [pathname]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  return (
    <div className="relative flex min-h-screen flex-col bg-bg-primary text-ink-primary">
      <div className="noise-overlay" aria-hidden="true" />
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          id="main-content"
          key={pathname}
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-[100vh] flex-1"
        >
          {children}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <BackToTop />
      <AnalyticsConsentBanner />
    </div>
  );
};
