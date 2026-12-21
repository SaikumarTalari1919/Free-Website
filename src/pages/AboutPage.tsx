import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Cpu, ExternalLink, Github, HeartHandshake, Shield } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FreeLogo } from '../components/BrandMark';
import { SITE_CONFIG } from '../config/site';

export const AboutPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="About FREE — Independent Open-Source Software"
        description="Learn about FREE, the independent developer identity behind FreeTextToSpeech and local-first creative software."
        path="/about"
      />

      <section className="bg-radial-hero pt-16 pb-12">
        <div className="container-page max-w-4xl">
          <span className="eyebrow">About FREE</span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-primary sm:text-5xl">
            Powerful software. Accessible to everyone.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-secondary">
            <strong className="text-ink-primary">Free</strong> is an independent software developer creating open-source
            desktop tools designed to run locally on everyday computers—so creators can build without being locked into
            recurring subscriptions.
          </p>
        </div>
      </section>

      <section className="container-page max-w-4xl pb-20">
        <div className="surface-panel border-line-strong p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-6">
            <FreeLogo className="h-9" />
            <a
              href={SITE_CONFIG.githubProfile}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary !py-2 text-xs"
            >
              <Github className="h-4 w-4" />
              github.com/SaikumarTalari1919
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {[
              {
                icon: Cpu,
                title: 'Local AI first',
                desc: 'Modern speech models can run right on your own Windows PC. Local workflows mean offline capability and full control over scripts and exported audio.',
              },
              {
                icon: Shield,
                title: 'Lower recurring costs',
                desc: 'Creative software should not always require a monthly meter. Where local hardware can do the work, FREE prioritizes zero-fee tools under open licenses.',
              },
              {
                icon: Code2,
                title: 'Open source by default',
                desc: 'Original code is published under the MIT license so users can inspect how things work, verify checksums, and build upon the project.',
              },
              {
                icon: HeartHandshake,
                title: 'Improved through feedback',
                desc: 'Real reports from students, video editors, and creators running different CPUs and GPUs shape every release.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-line-subtle bg-bg-primary/50 p-5">
                  <Icon className="h-5 w-5 text-accent-cyan" />
                  <h2 className="mt-3 font-display text-lg font-semibold text-ink-primary">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="prose-dark mt-10">
            <h2>Why FREE exists</h2>
            <p>
              Many useful creative workflows—like recording a documentary voice-over, prototyping dialogue between two
              characters, or narrating a student video project—are increasingly gated behind monthly cloud plans and
              API credits.
            </p>
            <p>
              FREE started with a straightforward goal: build practical, approachable desktop software that wraps strong
              open-source engines in a clean interface anyone can install and use without touching a command line.
            </p>
            <p>
              FreeTextToSpeech is the first public release under FREE, and it continues to improve alongside community testing
              and honest feedback on GitHub.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-line-subtle pt-6">
            <Link to="/freetexttospeech" className="btn-primary !py-2.5 text-sm">
              Explore FreeTextToSpeech
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/open-source" className="btn-secondary !py-2.5 text-sm">
              Contribute on GitHub
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
