import React, { useEffect, useState } from 'react';
import { deckAudio } from '../deck/audio';

interface AudioToggleButtonProps {
  className?: string;
}

export const AudioToggleButton: React.FC<AudioToggleButtonProps> = ({ className = '' }) => {
  const [muted, setMuted] = useState(() => deckAudio.isMuted());
  const [theme, setTheme] = useState(() => deckAudio.getCurrentTheme());

  useEffect(() => {
    return deckAudio.subscribe(() => {
      setMuted(deckAudio.isMuted());
      setTheme(deckAudio.getCurrentTheme());
    });
  }, []);

  const handleToggle = () => {
    const nextMuted = deckAudio.toggleMute();
    if (!nextMuted) {
      deckAudio.playClick();
    }
  };

  return (
    <button
      type="button"
      className={'hl-audio-chip' + (muted ? ' hl-audio-chip--muted' : '') + (className ? ' ' + className : '')}
      onClick={handleToggle}
      aria-label={muted ? '开启音乐与音效' : '静音音乐与音效'}
      aria-pressed={!muted}
      data-audio-muted={muted ? 'true' : 'false'}
      data-bgm-theme={theme}
      title={muted ? '点击开启原声配乐与音效' : '点击静音'}
    >
      {muted ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
    </button>
  );
};
