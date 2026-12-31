import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { deckAudio } from '../deck/audio';

const INTERACTIVE = [
  '[data-ui-interactive]',
  'button',
  'a',
  'input',
  'textarea',
  'select',
  'label',
  'form',
  '[role="dialog"]',
  '.hl-story-panel',
  '.dialogue-sheet',
  '.hl-topbar',
  '.hl-dock',
  '.deck-hud',
  '.deck-dock',
  '.hl-modal-backdrop',
  '.sheet-backdrop',
  '.hl-map3d-wrap',
].join(', ');

function isInteractive(target: EventTarget | null): boolean {
  return !(target instanceof Element) || Boolean(target.closest(INTERACTIVE));
}

export function useSceneryView(options: { enabled?: boolean; resetKey: string; blocked?: boolean }) {
  const { enabled = true, resetKey, blocked = false } = options;
  const [hidden, setHidden] = useState<{ key: string } | null>(null);
  const [prevKey, setPrevKey] = useState(resetKey);
  const down = useRef<{ x: number; y: number; blocked: boolean } | null>(null);

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setHidden(null);
  }

  const uiHidden = enabled && !blocked && hidden !== null && hidden.key === resetKey;

  useEffect(() => {
    if (!uiHidden) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setHidden(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [uiHidden]);

  useEffect(() => {
    const selector = '.scenery-ui-hidden .hl-story-panel, .scenery-ui-hidden .hl-milestone-cta, .scenery-ui-hidden .hl-topbar, .scenery-ui-hidden .hl-dock, .scenery-ui-hidden .dialogue-sheet, .scenery-ui-hidden .npc-switcher-bar, .deck-app .deck-hud, .deck-app .deck-dock';
    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    if (!uiHidden) return;
    const changed: HTMLElement[] = [];
    elements.forEach((el) => {
      if (!el.hasAttribute('inert') && (el.closest('.scenery-ui-hidden') || document.querySelector('.deck-app .scenery-ui-hidden'))) {
        el.setAttribute('inert', '');
        changed.push(el);
      }
    });
    return () => changed.forEach((el) => el.removeAttribute('inert'));
  }, [uiHidden]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    down.current = {
      x: e.clientX,
      y: e.clientY,
      blocked: isInteractive(e.target) || e.button !== 0 || !e.isPrimary,
    };
  };

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const start = down.current;
    down.current = null;
    if (!enabled || blocked || uiHidden) return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (target.closest(INTERACTIVE)) return;
    if (window.getSelection()?.toString()) return;
    if (start?.blocked) return;
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
    if (document.querySelector('.hl-modal-backdrop, .sheet-backdrop')) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setHidden({ key: resetKey });
  };

  const restore = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setHidden(null);
    deckAudio.playHover();
  };

  const overlay = uiHidden
    ? createPortal(
        <div
          className="scenery-restore-catcher"
          data-ui-interactive="true"
          onClick={restore}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="scenery-restore-hint">点击任意处恢复选单</span>
        </div>,
        document.body,
      )
    : null;

  return { uiHidden, sceneryHandlers: { onPointerDown, onClick }, overlay };
}
