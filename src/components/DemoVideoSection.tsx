import React, { useRef, useState } from 'react';
import { Download, Maximize2, Play, X } from 'lucide-react';
import { assetUrl, SITE_CONFIG } from '../config/site';
import { trackEvent } from '../utils/analytics';

export const DemoVideoSection: React.FC = () => {
  const [playingInline, setPlayingInline] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const openModal = () => {
    setPlayingInline(false);
    videoRef.current?.pause();
    setModalOpen(true);
  };

  return (
    <section id="demo-video" className="container-page py-20 lg:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <span className="eyebrow">Real 50-second walkthrough</span>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl lg:text-5xl">
          See FreeTextToSpeech in action.
        </h2>
        <p className="mt-4 text-base text-ink-secondary">
          Recorded before the name change, this demo shows the desktop workflow—choosing voices, adjusting delivery per
          paragraph, and exporting narration locally.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-5xl">
        <div className="group relative aspect-video overflow-hidden rounded-2xl border border-line-strong bg-bg-secondary shadow-card">
          {playingInline ? (
            <video
              ref={videoRef}
              src={assetUrl('media/voxstudio-demo.mp4')}
              poster={assetUrl('media/images/demo-poster.jpg')}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full bg-black object-contain"
              autoPlay
            >
              <a href={SITE_CONFIG.voxstudio.fallbackDemoUrl}>Download the demonstration video (MP4)</a>
            </video>
          ) : (
            <>
              <img
                src={assetUrl('media/images/demo-poster.jpg')}
                alt="Preview frame from the FreeTextToSpeech 1.4 demonstration video showing the desktop editor"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-primary/85 via-bg-primary/25 to-bg-primary/15" />

              <button
                type="button"
                onClick={() => {
                  setPlayingInline(true);
                  trackEvent('desktop_demo_played', { voice_mode: 'desktop', source_location: 'demo_video_section' });
                }}
                aria-label="Play FreeTextToSpeech 1.4 demonstration video"
                className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-accent-purple/90 text-white shadow-glow transition-all duration-200 hover:scale-105 hover:bg-accent-purple focus-visible:outline-accent-cyan"
              >
                <Play className="ml-1 h-8 w-8 fill-current" />
              </button>

              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
                <div>
                  <p className="font-display text-sm font-semibold text-ink-primary sm:text-base">
                    FreeTextToSpeech Desktop Demo
                  </p>
                  <p className="font-mono text-[11px] text-ink-secondary">1080p · 50s · ~2.4 MB MP4</p>
                </div>
                <button
                  type="button"
                  onClick={openModal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-bg-primary/70 px-3.5 py-2 text-xs font-medium text-ink-primary backdrop-blur transition-colors hover:border-accent-cyan/60"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Expand view
                </button>
              </div>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <span>No autoplay audio · Local web-optimized copy served from this site.</span>
          <a
            href={SITE_CONFIG.voxstudio.fallbackDemoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-ink-secondary hover:text-ink-primary"
          >
            <Download className="h-3.5 w-3.5" />
            Download MP4 from GitHub release
          </a>
        </div>
      </div>

      {/* Expanded Lightbox Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="FreeTextToSpeech 1.4 Demonstration Video"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-6xl overflow-hidden rounded-2xl border border-line-strong bg-bg-primary shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line-subtle px-5 py-3">
              <span className="font-display text-sm font-semibold text-ink-primary">
                FreeTextToSpeech Demonstration Video
              </span>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close video modal"
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-white/10 hover:text-ink-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <video
                src={assetUrl('media/voxstudio-demo.mp4')}
                poster={assetUrl('media/images/demo-poster.jpg')}
                controls
                playsInline
                autoPlay
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
