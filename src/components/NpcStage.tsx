import React, { useEffect, useRef, useState } from 'react';
import { createPackedAlpha, PackedAlphaRenderer } from '../lib/sbsAlpha';
import { NpcDef } from '../data/hogwartsLore';

interface NpcStageProps {
  npc: NpcDef;
  className?: string;
  compact?: boolean;
}

export const NpcStage: React.FC<NpcStageProps> = ({ npc, className = '', compact = false }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    setVideoReady(false);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !npc.idleLoop) return;

    let renderer: PackedAlphaRenderer | null = null;
    try {
      renderer = createPackedAlpha(canvas);
    } catch {
      renderer = null;
    }
    if (!renderer) return;

    let rafId = 0;
    let alive = true;
    let lost = false;

    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      setVideoReady(false);
    };
    canvas.addEventListener('webglcontextlost', onLost);

    const tick = () => {
      if (!alive || lost) return;
      if (video.readyState >= 2 && video.videoWidth > 0 && renderer) {
        try {
          const ok = renderer.draw(video);
          if (ok && !lost) setVideoReady(true);
        } catch {
          lost = true;
          setVideoReady(false);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    video.src = npc.idleLoop;
    video.load();
    video.play().catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', onLost);
      renderer?.dispose();
    };
  }, [npc.idleLoop]);

  return (
    <div className={`npc-stage ${compact ? 'npc-stage--compact' : ''} ${className}`}>
      <img
        src={npc.bust}
        alt={npc.name}
        className={`npc-stage__bust ${videoReady ? 'npc-stage__bust--hidden' : ''}`}
        draggable={false}
      />
      <video
        ref={videoRef}
        className="npc-stage__video-src"
        muted
        loop
        playsInline
        preload="auto"
        crossOrigin="anonymous"
      />
      <canvas
        ref={canvasRef}
        className={`npc-stage__canvas ${videoReady ? 'npc-stage__canvas--visible' : ''}`}
      />
    </div>
  );
};
