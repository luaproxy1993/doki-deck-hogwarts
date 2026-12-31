import React from 'react';
import { HouseId } from '../data/hogwartsLore';

interface NotchedFrameProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  as?: 'div' | 'button' | 'section' | 'article';
  accentColor?: string;
}

/**
 * Signature Component 1: 1px Double-Hairline Stepped/Notched Corner Frame
 */
export const NotchedFrame: React.FC<NotchedFrameProps> = ({
  children,
  className = '',
  active = false,
  interactive = false,
  onClick,
  as = onClick ? 'button' : 'div',
  accentColor,
}) => {
  const cls = `hl-notched ${active ? 'hl-notched--active' : ''} ${interactive || onClick ? 'hl-notched--interactive' : ''} ${className}`;
  const style = accentColor ? ({ ['--hl-frame-accent' as string]: accentColor } as React.CSSProperties) : undefined;

  const inner = (
    <>
      <span className="hl-notched__inner" aria-hidden="true" />
      <span className="hl-notched__c hl-notched__c--tl" aria-hidden="true" />
      <span className="hl-notched__c hl-notched__c--tr" aria-hidden="true" />
      <span className="hl-notched__c hl-notched__c--bl" aria-hidden="true" />
      <span className="hl-notched__c hl-notched__c--br" aria-hidden="true" />
      <div className="hl-notched__body">{children}</div>
    </>
  );

  if (as === 'button') {
    return (
      <button type="button" className={cls} style={style} onClick={onClick}>
        {inner}
      </button>
    );
  }
  if (as === 'section') {
    return <section className={cls} style={style}>{inner}</section>;
  }
  if (as === 'article') {
    return <article className={cls} style={style}>{inner}</article>;
  }
  return <div className={cls} style={style} onClick={onClick}>{inner}</div>;
};

/**
 * Signature Component 2: Ultra-Thin 1px Gold Concentric Rings & Inscribed Triangle Astrolabe
 */
export const SacredGeometryBg: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 340,
}) => (
  <svg
    className={`hl-sacred-geo ${className}`}
    viewBox="0 0 360 360"
    width={size}
    height={size}
    aria-hidden="true"
  >
    <g className="hl-sacred-geo__spin-slow">
      <circle cx="180" cy="180" r="168" fill="none" stroke="rgba(201,169,110,0.22)" strokeWidth="0.9" />
      <circle cx="180" cy="180" r="154" fill="none" stroke="rgba(201,169,110,0.14)" strokeWidth="0.7" strokeDasharray="3 7" />
      <polygon points="180,14 324,263 36,263" fill="none" stroke="rgba(201,169,110,0.18)" strokeWidth="0.85" />
      <line x1="180" y1="14" x2="180" y2="346" stroke="rgba(201,169,110,0.10)" strokeWidth="0.7" />
      <polygon points="180,8 184,14 180,20 176,14" fill="#c9a96e" opacity="0.7" />
      <polygon points="180,340 184,346 180,352 176,346" fill="#c9a96e" opacity="0.45" />
    </g>
    <g className="hl-sacred-geo__spin-rev">
      <circle cx="180" cy="180" r="112" fill="none" stroke="rgba(232,208,156,0.24)" strokeWidth="0.85" />
      <circle cx="180" cy="180" r="82" fill="none" stroke="rgba(201,169,110,0.16)" strokeWidth="0.7" strokeDasharray="1 6" />
      <rect
        x="101"
        y="101"
        width="158"
        height="158"
        fill="none"
        stroke="rgba(201,169,110,0.14)"
        strokeWidth="0.75"
        transform="rotate(45 180 180)"
      />
    </g>
  </svg>
);

interface MarbleBarProps {
  value: number;
  max: number;
  accent?: 'gold' | 'ivory' | 'emerald';
}

/**
 * Signature Component 3: Slim Pointed-Hexagonal Marble/Ivory & Gold Progress Bar
 */
export const MarbleBar: React.FC<MarbleBarProps> = ({ value, max, accent = 'ivory' }) => {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="hl-marble-bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className="hl-marble-bar__track">
        <div
          className={`hl-marble-bar__fill hl-marble-bar__fill--${accent}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

/**
 * Bespoke Fine-Gold Heraldic House Crests (replaces all OS emojis!)
 */
export const HouseCrestSvg: React.FC<{ houseId: HouseId; size?: number; className?: string }> = ({
  houseId,
  size = 52,
  className = '',
}) => {
  const palette: Record<HouseId, { glow: string; rim: string }> = {
    gryffindor: { glow: '#6e1c26', rim: '#e8c47a' },
    hufflepuff: { glow: '#6b5219', rim: '#ecd183' },
    ravenclaw: { glow: '#1a3f6b', rim: '#d9c08a' },
    slytherin: { glow: '#134733', rim: '#c7d9c9' },
  };
  const { glow, rim } = palette[houseId];
  const gradId = `crest-grad-${houseId}-${size}`;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`hl-crest-svg ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor={glow} stopOpacity="0.95" />
          <stop offset="72%" stopColor={glow} stopOpacity="0.42" />
          <stop offset="100%" stopColor="#0b1219" stopOpacity="0.92" />
        </radialGradient>
      </defs>

      {/* Heraldic Shield Silhouette */}
      <path
        d="M32 5 L53 13 V31 C53 45 43.5 54.5 32 59 C20.5 54.5 11 45 11 31 V13 Z"
        fill={`url(#${gradId})`}
        stroke={rim}
        strokeWidth="1.2"
      />
      <path
        d="M32 9 L49.5 15.8 V30.5 C49.5 42.3 41.5 50.4 32 54.4 C22.5 50.4 14.5 42.3 14.5 30.5 V15.8 Z"
        fill="none"
        stroke={rim}
        strokeOpacity="0.38"
        strokeWidth="0.75"
      />

      {houseId === 'gryffindor' && (
        <g fill="none" stroke="#f2dca8" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          {/* Upright Heraldic Sword + Lion Crown & Flame */}
          <line x1="32" y1="15" x2="32" y2="47" />
          <line x1="25" y1="26" x2="39" y2="26" />
          <path d="M24 21 L28 16 L32 20 L36 16 L40 21" />
          <path d="M22 33 C22 28 26 24 32 24 C38 24 42 28 42 33 C42 39 37 43 32 45 C27 43 22 39 22 33 Z" strokeOpacity="0.8" />
          <polygon points="32,12 34,15 32,17 30,15" fill="#f2dca8" stroke="none" />
        </g>
      )}

      {houseId === 'hufflepuff' && (
        <g fill="none" stroke="#f2dca8" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          {/* Heraldic Badger Crest + Laurel Wheat Arcs */}
          <path d="M21 38 C17 32 18 23 24 18" strokeOpacity="0.8" />
          <path d="M43 38 C47 32 46 23 40 18" strokeOpacity="0.8" />
          <path d="M25 26 L32 20 L39 26 L37 36 L32 41 L27 36 Z" />
          <line x1="29" y1="25" x2="29" y2="36" strokeOpacity="0.85" />
          <line x1="35" y1="25" x2="35" y2="36" strokeOpacity="0.85" />
          <polygon points="32,44 34,47 32,50 30,47" fill="#f2dca8" stroke="none" />
        </g>
      )}

      {houseId === 'ravenclaw' && (
        <g fill="none" stroke="#f2dca8" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          {/* Spread-Winged Eagle + Star Diadem */}
          <polygon points="32,14 33.6,17.4 37,19 33.6,20.6 32,24 30.4,20.6 27,19 30.4,17.4" fill="#f2dca8" stroke="none" />
          <path d="M32 26 C28 24 21 23 17 28 C21 29 24 31 27 34 L32 46 L37 34 C40 31 43 29 47 28 C43 23 36 24 32 26 Z" />
          <path d="M20 32 C23 33 26 35 29 38" strokeOpacity="0.7" />
          <path d="M44 32 C41 33 38 35 35 38" strokeOpacity="0.7" />
        </g>
      )}

      {houseId === 'slytherin' && (
        <g fill="none" stroke="#e4efe6" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          {/* Coiled Heraldic Serpent + Crescent Moon */}
          <path d="M36 15 C32 14 28 16 28 19 C28 22 32 23 35 25 C39 27 40 31 36 34 C32 37 25 36 25 41 C25 45 30 47 35 46" />
          <circle cx="35" cy="18" r="1.4" fill="#e4efe6" stroke="none" />
          <path d="M22 20 A6 6 0 1 0 28 26 A4.5 4.5 0 1 1 22 20 Z" strokeOpacity="0.75" />
        </g>
      )}
    </svg>
  );
};

/**
 * Fine-Gold Vector Wax-Sealed Letter Glyph (replaces 📜 emoji!)
 */
export const ScrollGlyphSvg: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="none"
    stroke="#e8d09c"
    strokeWidth="1.35"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="1" />
    <path d="M3.5 6 L12 13 L20.5 6" />
    <polygon points="12,11 14,13 12,15 10,13" fill="#c9a96e" stroke="none" />
  </svg>
);
