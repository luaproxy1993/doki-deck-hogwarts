import React, { useEffect, useRef, useState } from 'react';
import { deckAudio } from '../deck/audio';
import { HOUSES, HouseId } from '../data/hogwartsLore';

interface TitleCoverProps {
  hasSave: boolean;
  savedHouseId?: HouseId;
  onStartNew: () => void;
  onContinue: () => void;
}

interface Ember {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  emerald: boolean;
}

export const TitleCover: React.FC<TitleCoverProps> = ({
  hasSave,
  savedHouseId,
  onStartNew,
  onContinue,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [bgmOn, setBgmOn] = useState(() => deckAudio.isBgmPlaying());
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Ensure muted autoplay kicks in reliably across mobile Safari/Chrome
  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  }, []);

  // Gentle mouse parallax (3-5px) for desktop depth
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx * -5, y: ny * -4 });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Real-time 60fps Canvas VFX: rising golden-emerald embers, candle motes & breathing light shafts
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const embers: Ember[] = Array.from({ length: 68 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.4,
      vy: -(0.28 + Math.random() * 0.72),
      vx: (Math.random() - 0.5) * 0.32,
      alpha: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      emerald: Math.random() < 0.36,
    }));

    const render = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // Subtle breathing volumetric diagonal shafts from the gothic window
      const shaftPulse = 0.045 + Math.sin(t * 0.0009) * 0.018;
      ctx.save();
      const grad = ctx.createLinearGradient(w * 0.12, 0, w * 0.72, h * 0.78);
      grad.addColorStop(0, `rgba(130, 185, 235, ${shaftPulse})`);
      grad.addColorStop(0.55, `rgba(76, 178, 148, ${shaftPulse * 0.65})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.42, 0);
      ctx.lineTo(w * 0.92, h * 0.85);
      ctx.lineTo(w * 0.22, h * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Rising arcane embers & candle dust
      for (const e of embers) {
        e.y += e.vy;
        e.x += e.vx + Math.sin(t * 0.0014 + e.phase) * 0.26;
        if (e.y < -12) {
          e.y = h + 10;
          e.x = Math.random() * w;
        }
        if (e.x < -12) e.x = w + 10;
        if (e.x > w + 12) e.x = -10;

        const flicker = 0.55 + 0.45 * Math.sin(t * 0.004 + e.phase);
        const a = e.alpha * flicker;

        ctx.beginPath();
        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 3.2);
        if (e.emerald) {
          glow.addColorStop(0, `rgba(132, 245, 206, ${a})`);
          glow.addColorStop(0.45, `rgba(42, 184, 140, ${a * 0.45})`);
          glow.addColorStop(1, 'rgba(42, 184, 140, 0)');
        } else {
          glow.addColorStop(0, `rgba(255, 232, 168, ${a})`);
          glow.addColorStop(0.45, `rgba(222, 168, 72, ${a * 0.48})`);
          glow.addColorStop(1, 'rgba(222, 168, 72, 0)');
        }
        ctx.fillStyle = glow;
        ctx.arc(e.x, e.y, e.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const triggerTransition = (cb: () => void) => {
    if (leaving) return;
    setLeaving(true);
    deckAudio.playFanfare();
    if (!deckAudio.isBgmPlaying()) {
      deckAudio.toggleBgm();
      setBgmOn(true);
    }
    setTimeout(() => cb(), 620);
  };

  const handleToggleAudio = () => {
    const next = deckAudio.toggleBgm();
    setBgmOn(next);
  };

  const savedHouse = savedHouseId ? HOUSES[savedHouseId] : null;

  return (
    <div className={`title-cover ${leaving ? 'title-cover--leaving' : ''}`}>
      {/* Layer 0: Full-bleed PixVerse seamless heavy-motion video loop */}
      <div
        className="title-cover__media"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.03)`,
        }}
      >
        <img
          src="/assets/cover_hogwarts_poster.webp"
          alt="霍格沃茨：异乡人 动态封面"
          className="title-cover__poster"
        />
        <video
          ref={videoRef}
          src="/assets/cover_hogwarts_loop.mp4"
          poster="/assets/cover_hogwarts_poster.webp"
          className="title-cover__video"
          autoPlay
          loop
          muted
          playsInline
        />
        <div className="title-cover__scrim" />
      </div>

      {/* Layer 1: Real-time HTML5 Canvas golden-emerald embers & volumetric shafts */}
      <canvas ref={canvasRef} className="title-cover__vfx" aria-hidden="true" />

      {/* Unobtrusive corner audio toggle */}
      <button
        type="button"
        className="cover-audio-btn"
        onClick={handleToggleAudio}
        aria-label={bgmOn ? '静音背景音乐' : '开启背景音乐'}
        title={bgmOn ? '静音背景音乐' : '开启背景音乐'}
      >
        {bgmOn ? '🔊' : '🔇'}
      </button>

      {/* Layer 2: Hades II-inspired borderless sculpted title & floating menu */}
      <div className="title-cover__content">
        {/* Subtle counter-rotating ornate brass arcane sigil behind title */}
        <svg
          className="cover-arcane-ring"
          viewBox="0 0 360 360"
          aria-hidden="true"
        >
          <g className="cover-arcane-ring__outer">
            <circle cx="180" cy="180" r="154" fill="none" stroke="rgba(218,178,104,0.22)" strokeWidth="1" strokeDasharray="6 6" />
            <circle cx="180" cy="180" r="144" fill="none" stroke="rgba(218,178,104,0.14)" strokeWidth="0.75" />
            <polygon points="180,20 185,32 180,40 175,32" fill="rgba(235,208,150,0.45)" />
            <polygon points="180,340 185,328 180,320 175,328" fill="rgba(235,208,150,0.45)" />
            <polygon points="20,180 32,185 40,180 32,175" fill="rgba(235,208,150,0.45)" />
            <polygon points="340,180 328,185 320,180 328,175" fill="rgba(235,208,150,0.45)" />
          </g>
          <g className="cover-arcane-ring__inner">
            <circle cx="180" cy="180" r="112" fill="none" stroke="rgba(96,214,178,0.18)" strokeWidth="0.9" strokeDasharray="2 9" />
            <rect x="102" y="102" width="156" height="156" fill="none" stroke="rgba(218,178,104,0.12)" strokeWidth="0.8" transform="rotate(45 180 180)" />
          </g>
        </svg>

        <div className="cover-lockup">
          <div className="cover-eyebrow">DOKIDECK · 1991</div>
          <h1 className="cover-title">霍格沃茨：异乡人</h1>
          <div className="cover-divider" aria-hidden="true">
            <span className="cover-divider__line" />
            <span className="cover-divider__diamond" />
            <span className="cover-divider__line" />
          </div>
        </div>

        <nav className="cover-menu" aria-label="主菜单">
          {hasSave && (
            <button
              type="button"
              className="cover-menu-item cover-menu-item--primary"
              onClick={() => triggerTransition(onContinue)}
            >
              <span className="cover-menu-item__sigil">❖</span>
              <span>继续学年{savedHouse ? ` · ${savedHouse.name}` : ''}</span>
              <span className="cover-menu-item__sigil">❖</span>
            </button>
          )}

          <button
            type="button"
            className={`cover-menu-item ${!hasSave ? 'cover-menu-item--primary' : 'cover-menu-item--secondary'}`}
            onClick={() => triggerTransition(onStartNew)}
          >
            <span className="cover-menu-item__sigil">❖</span>
            <span>{hasSave ? '重返 1991 · 填写新生档案' : '踏入 1991 · 填写新生档案'}</span>
            <span className="cover-menu-item__sigil">❖</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
