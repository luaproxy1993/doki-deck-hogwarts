import React, { useEffect, useRef, useState } from 'react';
import { createPackedAlpha, PackedAlphaRenderer } from '../lib/sbsAlpha';
import { NpcDef } from '../data/hogwartsLore';

interface NpcStageProps {
  npc: NpcDef;
  className?: string;
  compact?: boolean;
}

/**
 * Renders an illustrated Hogwarts NPC using the WebGL SBS packed-alpha idle loop,
 * seamlessly falling back to the illustrated bust image until video frames decode.
 */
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

    const tick = () => {
      if (!alive) return;
      if (video.readyState >= 2 && video.videoWidth > 0 && renderer) {
        const ok = renderer.draw(video);
        if (ok) setVideoReady(true);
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
        crossOrigin="anonymous"
      />
      <canvas
        ref={canvasRef}
        className={`npc-stage__canvas ${videoReady ? 'npc-stage__canvas--visible' : ''}`}
      />
    </div>
  );
};
