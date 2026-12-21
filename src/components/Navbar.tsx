import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Download, Github, Menu, Star, X } from 'lucide-react';
import { FreeLogo, FreeTextToSpeechMark } from './BrandMark';
import { SITE_CONFIG } from '../config/site';
import { useGitHubData } from '../context/GitHubContext';

const NAV_LINKS = [
  { label: 'FreeTextToSpeech', to: '/freetexttospeech' },
  { label: 'Voice Samples', to: '/samples' },
  { label: 'How to Use', to: '/how-to-use' },
  { label: 'Open Source', to: '/open-source' },
  { label: 'About', to: '/about' },
];

export const Navbar: React.FC = () => {
  const { repo } = useGitHubData();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProductsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProductsOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const isProductsActive = location.pathname.startsWith('/products') || location.pathname.startsWith('/models');

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-line-subtle bg-bg-primary/88 backdrop-blur-xl'
          : 'border-b border-transparent bg-bg-primary/40 backdrop-blur-sm'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent-purple focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Primary">
        <Link to="/" className="shrink-0 focus-visible:outline-accent-cyan" aria-label="FREE Home">
          <FreeLogo className="h-8" />
        </Link>

        {/* Center Desktop Links */}
        <div className="hidden items-center gap-1 xl:flex">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProductsOpen((v) => !v)}
              aria-expanded={productsOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isProductsActive ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Products
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${productsOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {productsOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-line-strong bg-bg-secondary/95 p-2 shadow-card backdrop-blur-xl"
              >
                <Link
                  role="menuitem"
                  to="/freetexttospeech"
                  className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-white/5"
                >
                  <FreeTextToSpeechMark className="mt-0.5 h-9 w-9 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                      FreeTextToSpeech
                      <span className="rounded-full bg-accent-success/15 px-2 py-0.5 font-mono text-[10px] text-accent-success">
                        1.4.1
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Local AI voice-over & dialogue editor for Windows.
                    </p>
                  </div>
                </Link>
                <Link
                  role="menuitem"
                  to="/products"
                  className="mt-1 flex items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-white/5"
                >
                  <div>
                    <span className="font-medium text-ink-primary">FreePlayer</span>
                    <p className="text-xs text-ink-muted">Future media player project</p>
                  </div>
                  <span className="rounded-full border border-line-subtle px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                    Soon
                  </span>
                </Link>
                <div className="mt-1 border-t border-line-subtle pt-1">
                  <Link
                    role="menuitem"
                    to="/models"
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-white/5 hover:text-ink-primary"
                  >
                    Compare speech models →
                  </Link>
                  <Link
                    role="menuitem"
                    to="/products"
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-white/5 hover:text-ink-primary"
                  >
                    View all products →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-gradient-to-r from-accent-purple to-accent-cyan" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <a
            href={SITE_CONFIG.voxstudio.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-xl border border-line-subtle bg-bg-elevated/60 px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary sm:inline-flex"
            aria-label="FreeTextToSpeech on GitHub"
          >
            <Github className="h-4 w-4" />
            {repo && repo.stargazers_count >= 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-primary">
                <Star className="h-3 w-3 text-accent-violet" />
                {repo.stargazers_count}
              </span>
            )}
          </a>

          <Link to="/studio" className="btn-primary !px-3.5 !py-2 !text-xs sm:!text-sm">
            <span>Web Studio</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line-subtle bg-bg-elevated/70 text-ink-primary xl:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-line-subtle bg-bg-secondary/98 px-5 pb-6 pt-3 backdrop-blur-xl xl:hidden">
          <div className="flex flex-col gap-1">
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-white/5 text-ink-primary' : 'text-ink-secondary'}`
              }
            >
              Products
            </NavLink>
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-white/5 text-ink-primary' : 'text-ink-secondary'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/models"
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-white/5 text-ink-primary' : 'text-ink-secondary'}`
              }
            >
              Model Comparison
            </NavLink>
            <NavLink
              to="/faq"
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-white/5 text-ink-primary' : 'text-ink-secondary'}`
              }
            >
              FAQ
            </NavLink>
            <div className="mt-3 flex items-center gap-2 border-t border-line-subtle pt-4">
              <a
                href={SITE_CONFIG.voxstudio.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary flex-1 !py-2.5 text-xs"
              >
                <Github className="h-4 w-4" />
                GitHub
                {repo ? ` (${repo.stargazers_count})` : ''}
              </a>
              <Link to="/download" className="btn-primary flex-1 !py-2.5 text-xs">
                <Download className="h-4 w-4" />
                Download
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
