'use client';

import React, { useEffect, useRef } from 'react';
import { FallingEffectType } from './studioTypes';

interface Props {
  enabled: boolean;
  type: FallingEffectType;
  width: number;
  height: number;
}

type ParticleKind =
  | 'snow-dot'
  | 'snow-crystal'
  | 'petal-sakura'
  | 'petal-rose'
  | 'leaf-eucalyptus'
  | 'gold-flake'
  | 'firefly'
  | 'sparkle'
  | 'heart'
  | 'ribbon'
  | 'butterfly'
  | 'bubble';

interface Particle {
  x: number;
  y: number;
  kind: ParticleKind;
  color: string;
  size: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  rotation: number;
  rotSpeed: number;
  tumblePhase: number;
  tumbleSpeed: number;
  opacity: number;
  baseOpacity: number;
}

const PALETTES: Record<string, string[]> = {
  petals: ['#FDA4AF', '#FBCFE8', '#FFE4E6', '#F9A8D4'],
  'rose-petals': ['#9F1239', '#BE123C', '#E11D48', '#FB7185'],
  eucalyptus: ['#3E5C49', '#588157', '#6B8E6E', '#84A98C'],
  'gold-leaf': ['#D4AF37', '#EAB308', '#FDE68A', '#CA8A04'],
  fireflies: ['#FEF08A', '#FDE68A', '#FFFBEB'],
  hearts: ['#F43F5E', '#FB7185', '#FDA4AF'],
  stars: ['#FBBF24', '#FDE68A', '#FFFBEB', '#EAB308'],
  confetti: ['#D4AF37', '#FB7185', '#FDE68A', '#93C5FD', '#FBCFE8'],
  butterfly: ['#E2B13C', '#F9A8D4', '#FDE68A', '#BAE6FD'],
  bubbles: ['rgba(255,255,255,0.65)', 'rgba(254,205,211,0.55)', 'rgba(224,242,254,0.6)'],
  snow: ['#FFFFFF', '#F1F5F9', '#E0F2FE'],
};

function pickKindAndColor(type: FallingEffectType, index: number): { kind: ParticleKind; color: string } {
  const palette = PALETTES[type] || PALETTES.snow;
  const color = palette[index % palette.length];

  switch (type) {
    case 'petals':
      return { kind: 'petal-sakura', color };
    case 'rose-petals':
      return { kind: 'petal-rose', color };
    case 'eucalyptus':
      return { kind: 'leaf-eucalyptus', color };
    case 'gold-leaf':
      return { kind: 'gold-flake', color };
    case 'fireflies':
      return { kind: 'firefly', color };
    case 'stars':
      return { kind: 'sparkle', color };
    case 'hearts':
      return { kind: 'heart', color };
    case 'confetti':
      return { kind: 'ribbon', color };
    case 'butterfly':
      return { kind: 'butterfly', color };
    case 'bubbles':
      return { kind: 'bubble', color };
    case 'heart-snow':
      return index % 3 === 0
        ? { kind: 'heart', color: PALETTES.hearts[index % PALETTES.hearts.length] }
        : { kind: index % 2 === 0 ? 'snow-crystal' : 'snow-dot', color: '#FFFFFF' };
    case 'snow':
    default:
      return { kind: index % 4 === 0 ? 'snow-crystal' : 'snow-dot', color };
  }
}

export default function StudioFallingOverlay({ enabled, type, width, height }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId: number;
    let isHidden = false;
    let lastDrawTime = 0;
    const frameInterval = 1000 / 30; // Max 30 FPS per AGENTS.md rule

    const handleVisibilityChange = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Scale particle budget cleanly across both phone preview (~780px) and full canvas (~5500px)
    const particleCount = Math.min(46, Math.max(16, Math.round(height / 210)));

    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => {
      const { kind, color } = pickKindAndColor(type, i);
      const isUpwardFloat = kind === 'firefly' || kind === 'bubble';
      const baseOpacity =
        kind === 'firefly'
          ? 0.45 + Math.random() * 0.4
          : kind === 'snow-dot' || kind === 'bubble'
            ? 0.38 + Math.random() * 0.4
            : 0.55 + Math.random() * 0.35;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        kind,
        color,
        size:
          kind === 'snow-dot'
            ? 2.2 + Math.random() * 3.5
            : kind === 'firefly'
              ? 6 + Math.random() * 8
              : kind === 'bubble'
                ? 7 + Math.random() * 9
                : 6.5 + Math.random() * 6,
        speedY: isUpwardFloat ? -(0.35 + Math.random() * 0.55) : 0.65 + Math.random() * 1.15,
        swayAmp: 0.35 + Math.random() * 0.65,
        swayFreq: 0.0012 + Math.random() * 0.0014,
        swayPhase: Math.random() * Math.PI * 2,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 1.4,
        tumblePhase: Math.random() * Math.PI * 2,
        tumbleSpeed: 0.03 + Math.random() * 0.04,
        opacity: baseOpacity,
        baseOpacity,
      };
    });

    const drawParticle = (p: Particle, time: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);

      const tumbleScale = 0.45 + 0.55 * Math.abs(Math.cos(p.tumblePhase));

      switch (p.kind) {
        case 'petal-sakura':
        case 'petal-rose': {
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.scale(1, tumbleScale);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.55);
          ctx.bezierCurveTo(-s * 0.85, s * 0.1, -s * 0.7, -s * 0.85, -s * 0.15, -s * 0.55);
          ctx.lineTo(0, -s * 0.35);
          ctx.lineTo(s * 0.15, -s * 0.55);
          ctx.bezierCurveTo(s * 0.7, -s * 0.85, s * 0.85, s * 0.1, 0, s * 0.55);
          ctx.fill();
          break;
        }

        case 'leaf-eucalyptus': {
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.scale(1, tumbleScale);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.8);
          ctx.quadraticCurveTo(s * 0.65, -s * 0.1, 0, s * 0.85);
          ctx.quadraticCurveTo(-s * 0.65, -s * 0.1, 0, -s * 0.8);
          ctx.fill();
          // Subtle central leaf vein
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.55);
          ctx.lineTo(0, s * 0.65);
          ctx.stroke();
          break;
        }

        case 'gold-flake': {
          const shimmer = 0.45 + 0.55 * Math.abs(Math.sin(p.tumblePhase * 1.4));
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.scale(tumbleScale, 1);
          ctx.globalAlpha = p.baseOpacity * shimmer;
          ctx.fillStyle = p.color;
          const s = p.size * 0.65;
          ctx.beginPath();
          ctx.moveTo(-s, -s * 0.4);
          ctx.lineTo(s * 0.5, -s * 0.8);
          ctx.lineTo(s, s * 0.5);
          ctx.lineTo(-s * 0.4, s * 0.7);
          ctx.closePath();
          ctx.fill();
          break;
        }

        case 'firefly': {
          const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.0025 + p.swayPhase));
          ctx.globalAlpha = p.baseOpacity * pulse;
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.3, p.color);
          grad.addColorStop(1, 'rgba(253,230,138,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        }

        case 'sparkle': {
          const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * 0.004 + p.swayPhase));
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.globalAlpha = p.baseOpacity * twinkle;
          ctx.fillStyle = p.color;
          const r = p.size * 0.7;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
          ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
          ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
          ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
          ctx.fill();
          break;
        }

        case 'heart': {
          ctx.rotate((p.rotation * 0.3 * Math.PI) / 180);
          ctx.globalAlpha = p.opacity * 0.85;
          ctx.fillStyle = p.color;
          const s = p.size * 0.55;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.45);
          ctx.bezierCurveTo(-s, -s * 0.25, -s * 0.65, -s * 1.15, 0, -s * 0.45);
          ctx.bezierCurveTo(s * 0.65, -s * 1.15, s, -s * 0.25, 0, s * 0.45);
          ctx.fill();
          break;
        }

        case 'ribbon': {
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.scale(1, tumbleScale);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.55, -p.size * 0.18, p.size * 1.1, p.size * 0.36);
          break;
        }

        case 'butterfly': {
          const flap = 0.28 + 0.72 * Math.abs(Math.cos(p.tumblePhase * 2.2));
          ctx.rotate(((p.rotation * 0.25 - 12) * Math.PI) / 180);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          const s = p.size * 0.72;
          // Left & right symmetric delicate wings
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.scale(dir * flap, 1);
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.1);
            ctx.bezierCurveTo(s * 0.9, -s * 0.95, s * 1.15, s * 0.1, 0, s * 0.2);
            ctx.bezierCurveTo(s * 0.75, s * 0.35, s * 0.6, s * 0.95, 0, s * 0.45);
            ctx.fill();
            ctx.restore();
          }
          break;
        }

        case 'bubble': {
          ctx.globalAlpha = p.opacity;
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.fillStyle = p.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Tiny specular reflection dot
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.arc(-p.size * 0.22, -p.size * 0.22, Math.max(1, p.size * 0.12), 0, Math.PI * 2);
          ctx.fill();
          break;
        }

        case 'snow-crystal': {
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.globalAlpha = p.opacity * 0.85;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.1;
          ctx.lineCap = 'round';
          const r = p.size * 0.6;
          for (let a = 0; a < 3; a++) {
            const ang = (a * Math.PI) / 3;
            const dx = Math.cos(ang) * r;
            const dy = Math.sin(ang) * r;
            ctx.beginPath();
            ctx.moveTo(-dx, -dy);
            ctx.lineTo(dx, dy);
            ctx.stroke();
          }
          break;
        }

        case 'snow-dot':
        default: {
          ctx.globalAlpha = p.opacity * 0.8;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
      }

      ctx.restore();
    };

    const render = (time: number) => {
      animId = requestAnimationFrame(render);
      if (isHidden || time - lastDrawTime < frameInterval) return;
      lastDrawTime = time;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const swayX = Math.sin(time * p.swayFreq + p.swayPhase) * p.swayAmp;
        p.x += swayX;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;
        p.tumblePhase += p.tumbleSpeed;

        if (p.speedY >= 0 && p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        } else if (p.speedY < 0 && p.y < -24) {
          p.y = height + 24;
          p.x = Math.random() * width;
        }
        if (p.x < -24) p.x = width + 24;
        if (p.x > width + 24) p.x = -24;

        drawParticle(p, time);
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, type, width, height]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: `${width}px`, height: `${height}px` }}
      className="absolute left-0 top-0 pointer-events-none z-40"
    />
  );
}
