import React from 'react';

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
 * Inspired by Hogwarts Legacy AAA UI — razor-sharp at 3x Retina via pure CSS/SVG corners.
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
      <circle cx="180" cy="180" r="168" fill="none" stroke="rgba(201,169,110,0.20)" strokeWidth="0.9" />
      <circle cx="180" cy="180" r="154" fill="none" stroke="rgba(201,169,110,0.14)" strokeWidth="0.7" strokeDasharray="3 7" />
      <polygon points="180,14 324,263 36,263" fill="none" stroke="rgba(201,169,110,0.18)" strokeWidth="0.85" />
      <line x1="180" y1="14" x2="180" y2="346" stroke="rgba(201,169,110,0.10)" strokeWidth="0.7" />
      <polygon points="180,8 184,14 180,20 176,14" fill="#c9a96e" opacity="0.65" />
      <polygon points="180,340 184,346 180,352 176,346" fill="#c9a96e" opacity="0.45" />
    </g>
    <g className="hl-sacred-geo__spin-rev">
      <circle cx="180" cy="180" r="112" fill="none" stroke="rgba(232,208,156,0.22)" strokeWidth="0.85" />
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
