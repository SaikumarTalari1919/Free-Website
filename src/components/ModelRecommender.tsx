import React, { useMemo, useState } from 'react';
import { Check, Cpu, HardDrive, Sparkles, Zap } from 'lucide-react';
import { MODELS, type ModelSpec } from '../data/models';

type UseCase = 'narration' | 'dialogue' | 'cloning' | 'design' | 'short';
type GpuType = 'none' | 'nvidia' | 'other';
type Priority = 'speed' | 'balanced' | 'expression';

interface Recommendation {
  model: ModelSpec;
  fit: 'Best match' | 'Good fit' | 'Tight / slower';
  reason: string;
}

export const ModelRecommender: React.FC = () => {
  const [useCase, setUseCase] = useState<UseCase>('narration');
  const [ramGb, setRamGb] = useState<number>(16);
  const [gpuType, setGpuType] = useState<GpuType>('nvidia');
  const [vramGb, setVramGb] = useState<number>(6);
  const [priority, setPriority] = useState<Priority>('balanced');

  const recommendations = useMemo<Recommendation[]>(() => {
    const hasNvidia = gpuType === 'nvidia';
    const effectiveVram = hasNvidia ? vramGb : 0;

    return MODELS.map((model) => {
      let score = 0;
      const reasons: string[] = [];

      // Use case scoring
      if (useCase === 'narration') {
        if (model.id === 'kokoro-82m') {
          score += 60;
          reasons.push('Built for fast long-form narration with 28 English starter voices');
        } else if (model.id === 'qwen3-tts-0.6b-custom') {
          score += 20;
          reasons.push('Good for short intro hooks');
        }
      } else if (useCase === 'dialogue') {
        if (model.id === 'chatterbox-turbo') {
          score += 60;
          reasons.push('Supports expressive dialogue and vocal cues');
        } else if (model.id === 'chatterbox-expressive') {
          score += 50;
          reasons.push('Adds native Exaggeration and CFG controls');
        } else if (model.id === 'kokoro-82m') {
          score += 42;
          reasons.push('Reliable baseline two-speaker setup on any PC');
        }
      } else if (useCase === 'cloning') {
        if (model.id === 'chatterbox-turbo') {
          score += 58;
          reasons.push('Fast zero-shot authorized cloning with cues');
        } else if (model.id === 'chatterbox-expressive') {
          score += 52;
          reasons.push('Cloning with native expression sliders');
        } else if (model.id === 'qwen3-tts-0.6b-base') {
          score += 46;
          reasons.push('Reference audio + transcript voice matching');
        } else {
          score -= 20;
          reasons.push('Does not support reference voice cloning');
        }
      } else if (useCase === 'design') {
        if (model.id === 'qwen3-tts-1.7b-design') {
          score += 65;
          reasons.push('Only model that designs voices from text descriptions');
        } else if (model.id === 'qwen3-tts-0.6b-custom') {
          score += 18;
          reasons.push('Includes preset speakers instead of prompt design');
        }
      } else if (useCase === 'short') {
        if (model.id === 'qwen3-tts-0.6b-custom') {
          score += 55;
          reasons.push('Crisp preset voices for short hooks & intros');
        } else if (model.id === 'kokoro-82m') {
          score += 45;
          reasons.push('Fast turnaround for frequent drafts');
        }
      }

      // Priority
      if (priority === 'speed') {
        if (model.id === 'kokoro-82m') score += 28;
        if (model.id === 'chatterbox-turbo') score += 12;
        if (model.id === 'qwen3-tts-1.7b-design') score -= 18;
      } else if (priority === 'expression') {
        if (model.id === 'chatterbox-expressive' || model.id === 'chatterbox-turbo') score += 24;
        if (model.id === 'qwen3-tts-1.7b-design') score += 18;
      } else {
        if (model.id === 'kokoro-82m' || model.id === 'chatterbox-turbo') score += 14;
      }

      // Hardware estimate
      const ramOk = ramGb >= model.ramRecommendedGb;

      let fit: Recommendation['fit'] = 'Good fit';
      if (!ramOk) {
        score -= 22;
        fit = 'Tight / slower';
        reasons.push(`Needs ~${model.ramRecommendedGb} GB RAM estimated`);
      } else if (!hasNvidia && !model.cpuFriendly) {
        score -= 30;
        fit = 'Tight / slower';
        reasons.push('Designed primarily for NVIDIA GPUs');
      } else if (hasNvidia && effectiveVram < model.vramRecommendedGb) {
        score -= 14;
        fit = 'Tight / slower';
        reasons.push(`May require CPU offload under ${model.vramRecommendedGb} GB VRAM`);
      }

      return {
        model,
        fit,
        reason: reasons[0] ?? model.summary,
        _score: score,
      };
    })
      .sort((a, b) => b._score - a._score)
      .slice(0, 3)
      .map((item, idx) => ({
        model: item.model,
        fit: idx === 0 && item.fit !== 'Tight / slower' ? 'Best match' : item.fit,
        reason: item.reason,
      }));
  }, [useCase, ramGb, gpuType, vramGb, priority]);

  return (
    <div className="space-y-10">
      {/* Interactive Wizard */}
      <div className="surface-panel border-line-strong p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line-subtle pb-5">
          <div>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Model Guide
            </span>
            <h3 className="mt-2 font-display text-2xl font-bold text-ink-primary">
              Which model should I use?
            </h3>
            <p className="mt-1 text-sm text-ink-secondary">
              Runs strictly in your browser using transparent rules. Nothing is detected or transmitted.
            </p>
          </div>
          <span className="chip">Estimates only</span>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* 1. Use case */}
          <div>
            <label htmlFor="mc-usecase" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              1. Primary use case
            </label>
            <select
              id="mc-usecase"
              value={useCase}
              onChange={(e) => setUseCase(e.target.value as UseCase)}
              className="w-full rounded-xl border border-line-strong bg-bg-primary px-3.5 py-2.5 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="narration">YouTube / long-form narration</option>
              <option value="dialogue">Expressive multi-speaker dialogue</option>
              <option value="cloning">Authorized voice cloning</option>
              <option value="design">Original character voice design</option>
              <option value="short">Short intros & hooks</option>
            </select>
          </div>

          {/* 2. RAM */}
          <div>
            <label htmlFor="mc-ram" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              2. System RAM
            </label>
            <select
              id="mc-ram"
              value={ramGb}
              onChange={(e) => setRamGb(Number(e.target.value))}
              className="w-full rounded-xl border border-line-strong bg-bg-primary px-3.5 py-2.5 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value={8}>8 GB RAM</option>
              <option value={16}>16 GB RAM</option>
              <option value={32}>32 GB+ RAM</option>
            </select>
          </div>

          {/* 3. GPU Type */}
          <div>
            <label htmlFor="mc-gpu" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              3. GPU type
            </label>
            <select
              id="mc-gpu"
              value={gpuType}
              onChange={(e) => setGpuType(e.target.value as GpuType)}
              className="w-full rounded-xl border border-line-strong bg-bg-primary px-3.5 py-2.5 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="nvidia">NVIDIA CUDA GPU</option>
              <option value="none">CPU only (no dedicated GPU)</option>
              <option value="other">AMD / Intel integrated GPU</option>
            </select>
          </div>

          {/* 4. VRAM */}
          <div>
            <label htmlFor="mc-vram" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              4. Available VRAM
            </label>
            <select
              id="mc-vram"
              value={vramGb}
              disabled={gpuType !== 'nvidia'}
              onChange={(e) => setVramGb(Number(e.target.value))}
              className="w-full rounded-xl border border-line-strong bg-bg-primary px-3.5 py-2.5 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none disabled:opacity-45"
            >
              <option value={4}>4 GB VRAM</option>
              <option value={6}>6 GB VRAM</option>
              <option value={8}>8 GB VRAM</option>
              <option value={12}>12 GB+ VRAM</option>
            </select>
          </div>

          {/* 5. Priority */}
          <div className="md:col-span-2">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              5. Priority
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'speed' as const, label: 'Speed', icon: Zap },
                { id: 'balanced' as const, label: 'Balanced', icon: Cpu },
                { id: 'expression' as const, label: 'Expression', icon: Sparkles },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = priority === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPriority(opt.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                      active
                        ? 'border-accent-purple bg-accent-purple/20 text-ink-primary'
                        : 'border-line-subtle bg-bg-primary text-ink-secondary hover:border-line-strong hover:text-ink-primary'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recommendation Results */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {recommendations.map((rec) => (
            <div
              key={rec.model.id}
              className={`rounded-2xl border p-5 transition-all ${
                rec.fit === 'Best match'
                  ? 'border-accent-purple/70 bg-accent-purple/10'
                  : 'border-line-subtle bg-bg-primary/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                    rec.fit === 'Best match'
                      ? 'bg-accent-success/15 text-accent-success'
                      : rec.fit === 'Good fit'
                        ? 'bg-accent-cyan/15 text-accent-cyan'
                        : 'bg-accent-warning/15 text-accent-warning'
                  }`}
                >
                  {rec.fit}
                </span>
                <span className="font-mono text-[11px] text-ink-muted">{rec.model.weightLabel} weights</span>
              </div>
              <h4 className="mt-3 font-display text-lg font-semibold text-ink-primary">{rec.model.shortName}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{rec.reason}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] text-ink-muted">
                <span className="rounded border border-line-subtle px-2 py-0.5">
                  ~{rec.model.vramRecommendedGb} GB VRAM est.
                </span>
                <span className="rounded border border-line-subtle px-2 py-0.5">
                  ~{rec.model.ramRecommendedGb} GB RAM est.
                </span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
          <HardDrive className="h-3.5 w-3.5 shrink-0 text-accent-cyan" />
          Model weight sizes are separate from Python, PyTorch, FFmpeg, and temporary download space (~6 GB CPU / ~12 GB
          NVIDIA for initial setup).
        </p>
      </div>

      {/* Full Comparison Table */}
      <div className="overflow-x-auto rounded-2xl border border-line-subtle bg-bg-secondary/80">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-line-subtle bg-bg-primary/50 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              <th className="px-5 py-3.5">Model</th>
              <th className="px-4 py-3.5">Weight Size</th>
              <th className="px-4 py-3.5">License</th>
              <th className="px-4 py-3.5">CPU Friendly</th>
              <th className="px-4 py-3.5">Cloning</th>
              <th className="px-5 py-3.5">Primary Strengths</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {MODELS.map((m) => (
              <tr key={m.id} className="transition-colors hover:bg-white/[0.02]">
                <td className="px-5 py-4">
                  <div className="font-display font-semibold text-ink-primary">{m.name}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-ink-muted">{m.repoId}</div>
                </td>
                <td className="px-4 py-4 font-mono text-xs text-ink-primary">{m.weightLabel}</td>
                <td className="px-4 py-4 font-mono text-xs text-ink-secondary">{m.license}</td>
                <td className="px-4 py-4">
                  {m.cpuFriendly ? (
                    <span className="inline-flex items-center gap-1 text-xs text-accent-success">
                      <Check className="h-3.5 w-3.5" /> Yes
                    </span>
                  ) : (
                    <span className="text-xs text-ink-muted">GPU rec.</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  {m.voiceCloning ? (
                    <span className="text-xs text-accent-cyan">Authorized</span>
                  ) : (
                    <span className="text-xs text-ink-muted">No</span>
                  )}
                </td>
                <td className="px-5 py-4 text-xs leading-relaxed text-ink-secondary">
                  {m.bestFor.join(' · ')}
                  {m.benchmarkNote && <div className="mt-1 font-mono text-[10px] text-ink-muted">{m.benchmarkNote}</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
