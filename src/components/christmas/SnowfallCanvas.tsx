import React, { useEffect, useRef } from 'react';

interface SnowfallCanvasProps {
  mode?: 'loader' | 'ambient';
  className?: string;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  layer: 0 | 1 | 2; // 0: far background, 1: midground crystal/flake, 2: near-camera blurred
  alpha: number;
  isCrystal: boolean;
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  strokeRgba: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = strokeRgba;
  ctx.lineWidth = Math.max(0.95, r * 0.2);
  ctx.lineCap = 'round';

  for (let i = 0; i < 3; i += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();

    if (r >= 3.6) {
      const b = r * 0.45;
      const tip = r * 0.6;
      ctx.beginPath();
      ctx.moveTo(tip, 0);
      ctx.lineTo(tip - b * 0.55, -b * 0.55);
      ctx.moveTo(tip, 0);
      ctx.lineTo(tip - b * 0.55, b * 0.55);
      ctx.moveTo(-tip, 0);
      ctx.lineTo(-tip + b * 0.55, -b * 0.55);
      ctx.moveTo(-tip, 0);
      ctx.lineTo(-tip + b * 0.55, b * 0.55);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export const SnowfallCanvas: React.FC<SnowfallCanvasProps> = ({
  mode = 'loader',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const COL_WIDTH = 4;
    let numCols = Math.ceil(width / COL_WIDTH) + 2;
    let snowHeights = new Float32Array(numCols);

    const initSnowbank = (w: number, h: number) => {
      numCols = Math.ceil(w / COL_WIDTH) + 2;
      const next = new Float32Array(numCols);
      const baseDepth = Math.max(20, Math.min(30, h * 0.032));
      for (let i = 0; i < numCols; i += 1) {
        const u = i / Math.max(1, numCols - 1);
        const edgeBank = Math.pow(Math.abs(u - 0.5) * 2, 2.0) * 24;
        const rollingDrift = Math.sin(u * Math.PI * 5) * 5 + Math.cos(u * Math.PI * 11) * 2.5;
        next[i] = baseDepth + edgeBank + rollingDrift;
      }
      snowHeights = next;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mode === 'loader') {
        initSnowbank(width, height);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const isMobile = width < 640;
    const isLoader = mode === 'loader';

    // Heavy layered storm density in loader mode; refined light winter crystals in ambient mode
    const farCount = isLoader ? (isMobile ? 115 : 210) : (isMobile ? 14 : 26);
    const midCount = isLoader ? (isMobile ? 125 : 220) : (isMobile ? 16 : 28);
    const nearCount = isLoader ? (isMobile ? 26 : 48) : (isMobile ? 3 : 6);

    const makeFlake = (layer: 0 | 1 | 2, randomY: boolean): Snowflake => {
      if (layer === 0) {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -12 - Math.random() * 50,
          radius: 1.1 + Math.random() * 1.5,
          vy: (isLoader ? 42 : 24) + Math.random() * 28,
          vx: -6 + Math.random() * 18,
          swayAmp: 12 + Math.random() * 16,
          swayFreq: 0.7 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.7,
          layer: 0,
          alpha: isLoader ? 0.36 + Math.random() * 0.34 : 0.32 + Math.random() * 0.22,
          isCrystal: false,
        };
      }
      if (layer === 1) {
        const radius = isLoader ? 2.6 + Math.random() * 3.8 : 3.2 + Math.random() * 2.8;
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -18 - Math.random() * 70,
          radius,
          vy: (isLoader ? 96 : 46) + Math.random() * 68,
          vx: 14 + Math.random() * 26,
          swayAmp: 22 + Math.random() * 30,
          swayFreq: 1.0 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 1.6,
          layer: 1,
          alpha: isLoader ? 0.72 + Math.random() * 0.26 : 0.45 + Math.random() * 0.25,
          isCrystal: isLoader ? radius >= 3.8 && Math.random() > 0.32 : true,
        };
      }
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -34 - Math.random() * 90,
        radius: 9 + Math.random() * 11,
        vy: (isLoader ? 195 : 88) + Math.random() * 95,
        vx: 24 + Math.random() * 34,
        swayAmp: 28 + Math.random() * 36,
        swayFreq: 1.2 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.9,
        layer: 2,
        alpha: isLoader ? 0.36 + Math.random() * 0.24 : 0.22 + Math.random() * 0.14,
        isCrystal: false,
      };
    };

    const flakes: Snowflake[] = [
      ...Array.from({ length: farCount }, () => makeFlake(0, true)),
      ...Array.from({ length: midCount }, () => makeFlake(1, true)),
      ...Array.from({ length: nearCount }, () => makeFlake(2, true)),
    ];

    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const depositSnow = (x: number, radius: number) => {
      const col = Math.max(1, Math.min(numCols - 2, Math.floor(x / COL_WIDTH)));
      const amount = Math.min(2.6, radius * 0.38);
      const maxCap = Math.min(145, height * 0.18);
      if (snowHeights[col] < maxCap) {
        snowHeights[col] += amount;
        snowHeights[col - 1] += amount * 0.5;
        snowHeights[col + 1] += amount * 0.5;
      }
    };

    const smoothSnowbank = () => {
      for (let i = 1; i < numCols - 1; i += 1) {
        snowHeights[i] =
          snowHeights[i] * 0.8 + (snowHeights[i - 1] + snowHeights[i + 1]) * 0.1;
      }
    };

    const drawSnowbank = (elapsedSec: number) => {
      const maxRise = Math.min(140, height * 0.17);
      const stormProgress = Math.min(1, elapsedSec / 4.2);
      // Noticeable visible buildup from ~24px up to ~82px+ across the ground
      const ambientBuild = stormProgress * 46;

      ctx.save();

      // Back drift ridge shadow layer (cold blue-slate depth)
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i < numCols; i += 1) {
        const x = i * COL_WIDTH;
        const backOffset = 14 + Math.sin(i * 0.075) * 6;
        const h = Math.min(maxRise + 16, snowHeights[i] + ambientBuild + backOffset);
        ctx.lineTo(x, height - h);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      const backGrad = ctx.createLinearGradient(0, height - 140, 0, height);
      backGrad.addColorStop(0, '#dbeafe');
      backGrad.addColorStop(0.6, '#94a3b8');
      backGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = backGrad;
      ctx.fill();

      // Main foreground accumulated snowbank
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i < numCols; i += 1) {
        const x = i * COL_WIDTH;
        const h = Math.min(maxRise, snowHeights[i] + ambientBuild);
        ctx.lineTo(x, height - h);
      }
      ctx.lineTo(width, height);
      ctx.closePath();

      const fgGrad = ctx.createLinearGradient(0, height - 120, 0, height);
      fgGrad.addColorStop(0, '#ffffff');
      fgGrad.addColorStop(0.45, '#f1f5f9');
      fgGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = fgGrad;
      ctx.fill();

      // Moonlit crest rim & subtle shadow ridge
      ctx.beginPath();
      for (let i = 0; i < numCols; i += 1) {
        const x = i * COL_WIDTH;
        const h = Math.min(maxRise, snowHeights[i] + ambientBuild);
        if (i === 0) ctx.moveTo(x, height - h);
        else ctx.lineTo(x, height - h);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      ctx.clearRect(0, 0, width, height);

      const globalWind = Math.sin(elapsedSec * 0.72) * (isLoader ? 26 : 12) + (isLoader ? 18 : 6);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];

        if (!prefersReducedMotion) {
          const sway = Math.sin(elapsedSec * f.swayFreq + f.phase) * f.swayAmp;
          f.x += (f.vx + globalWind + sway * 0.45) * dt;
          f.y += f.vy * dt;
          f.rotation += f.rotSpeed * dt;
        }

        if (f.x > width + 32) f.x = -32;
        if (f.x < -32) f.x = width + 32;

        if (isLoader && f.layer < 2) {
          const col = Math.max(0, Math.min(numCols - 1, Math.floor(f.x / COL_WIDTH)));
          const stormBuild = Math.min(1, elapsedSec / 4.2) * 46;
          const surfaceY = height - (snowHeights[col] + stormBuild);
          if (f.y >= surfaceY) {
            depositSnow(f.x, f.radius);
            Object.assign(f, makeFlake(f.layer, false));
            continue;
          }
        } else if (f.y > height + 32) {
          Object.assign(f, makeFlake(f.layer, false));
          continue;
        }

        if (f.layer === 2) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
          if (isLoader) {
            grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
            grad.addColorStop(0.45, `rgba(219, 234, 254, ${f.alpha * 0.52})`);
            grad.addColorStop(1, 'rgba(219, 234, 254, 0)');
          } else {
            grad.addColorStop(0, `rgba(147, 197, 253, ${f.alpha})`);
            grad.addColorStop(0.5, `rgba(219, 234, 254, ${f.alpha * 0.4})`);
            grad.addColorStop(1, 'rgba(219, 234, 254, 0)');
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.isCrystal) {
          const strokeRgba = isLoader
            ? `rgba(248, 250, 252, ${f.alpha})`
            : `rgba(96, 165, 250, ${f.alpha * 0.72})`;
          drawCrystal(ctx, f.x, f.y, f.radius, f.rotation, strokeRgba);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          if (isLoader) {
            ctx.fillStyle =
              f.layer === 0
                ? `rgba(219, 234, 254, ${f.alpha})`
                : `rgba(255, 255, 255, ${f.alpha})`;
          } else {
            ctx.fillStyle = `rgba(147, 197, 253, ${f.alpha * 0.75})`;
          }
          ctx.fill();
        }
      }

      if (isLoader) {
        smoothSnowbank();
        drawSnowbank(elapsedSec);
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
