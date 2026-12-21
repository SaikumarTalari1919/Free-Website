import React, { useEffect, useRef } from 'react';

interface AudioWaveformCanvasProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  progress?: number; // 0..1
  height?: number;
  className?: string;
  barCount?: number;
}

export const AudioWaveformCanvas: React.FC<AudioWaveformCanvasProps> = ({
  analyser,
  isPlaying,
  progress = 0,
  height = 84,
  className = '',
  barCount = 64,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    let phase = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(200, Math.floor(rect.width));
      const h = Math.max(40, Math.floor(rect.height || height));

      if (canvas.width !== width * dpr || canvas.height !== h * dpr) {
        canvas.width = width * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, h);

      if (isPlaying && analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray);
      }

      const midY = h / 2;
      const gap = width / barCount;
      const barWidth = Math.max(2, Math.min(4.5, gap * 0.52));

      for (let i = 0; i < barCount; i++) {
        const norm = i / (barCount - 1);
        const envelope = Math.sin(norm * Math.PI);
        let amp: number;

        if (isPlaying && dataArray) {
          const binIndex = Math.min(dataArray.length - 1, Math.floor(norm * (dataArray.length * 0.55)));
          const live = dataArray[binIndex] / 255;
          amp = Math.max(0.08, (live * 0.85 + 0.12 * Math.abs(Math.sin(phase + i * 0.35))) * (0.45 + 0.55 * envelope));
        } else if (isPlaying) {
          amp = Math.max(
            0.12,
            (0.28 + 0.48 * Math.abs(Math.sin(phase * 1.4 + i * 0.42)) * Math.abs(Math.cos(phase * 0.7 - i * 0.18))) *
              (0.4 + 0.6 * envelope)
          );
        } else {
          // Subtle decorative idle harmonic curve
          const wave =
            0.16 +
            0.16 * Math.sin(norm * Math.PI * 3.5 + phase) +
            0.09 * Math.cos(norm * Math.PI * 7 - phase * 0.8);
          amp = Math.max(0.08, Math.abs(wave) * (0.35 + 0.65 * envelope));
        }

        const barHeight = Math.max(4, amp * (h - 14));
        const x = i * gap + (gap - barWidth) / 2;
        const y = midY - barHeight / 2;

        const isPast = norm <= progress;
        const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isPast || isPlaying) {
          if (norm > 0.62) {
            grad.addColorStop(0, '#42E8E0');
            grad.addColorStop(1, 'rgba(66, 232, 224, 0.38)');
          } else {
            grad.addColorStop(0, '#A78BFA');
            grad.addColorStop(1, 'rgba(131, 87, 255, 0.48)');
          }
        } else {
          grad.addColorStop(0, 'rgba(162, 168, 188, 0.36)');
          grad.addColorStop(1, 'rgba(131, 87, 255, 0.18)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        phase += isPlaying ? 0.085 : 0.018;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [analyser, isPlaying, progress, height, barCount]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height }}
      className={`block w-full ${className}`}
      aria-hidden="true"
    />
  );
};
