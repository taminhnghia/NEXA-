import React from 'react';

interface NexaLogoProps {
  variant?: 'primary' | 'corporate' | 'digital' | 'monochrome';
  theme?: 'light' | 'dark';
  showSlogan?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Approved master artwork from /public/brand/.
 * Do NOT redraw the NEXA navy wordmark, rounded red/green X icon,
 * or balanced gold THINK FORWARD slogan in text or inline SVG.
 */
export const NexaXMark: React.FC<{ className?: string; monoColor?: string }> = ({
  className = 'h-8 w-8',
  monoColor,
}) => (
  <span className={`inline-block shrink-0 ${className}`} aria-hidden="true">
    <img
      src="/brand/nexa-x.webp"
      alt=""
      draggable={false}
      referrerPolicy="no-referrer"
      className="h-full w-full object-contain"
      style={
        monoColor
          ? {
              filter:
                monoColor.toUpperCase() === '#FFFFFF'
                  ? 'brightness(0) invert(1)'
                  : 'brightness(0)',
            }
          : undefined
      }
    />
  </span>
);

export const NexaLogo: React.FC<NexaLogoProps> = ({
  variant = 'primary',
  theme = 'light',
  size = 'md',
  className = '',
}) => {
  const monoColor = variant === 'monochrome' ? (theme === 'dark' ? '#FFFFFF' : '#0A1D4F') : undefined;

  if (variant === 'digital') {
    const dim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
    return (
      <span className={`inline-flex items-center shrink-0 ${className}`} role="img" aria-label="NEXA">
        <NexaXMark className={dim} monoColor={monoColor} />
      </span>
    );
  }

  // Exact corporate master lockup: rounded red/green X + navy NEXA + balanced gold THINK FORWARD (no period).
  // CSS framing trims only transparent/white margin without distorting aspect ratio.
  return (
    <span
      role="img"
      aria-label="NEXA — THINK FORWARD"
      className={`nexa-brand-master nexa-brand-${size} ${className}`}
      style={
        monoColor
          ? { filter: theme === 'dark' ? 'brightness(0) invert(1)' : 'brightness(0)' }
          : theme === 'dark'
            ? { backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '2px 6px' }
            : undefined
      }
    />
  );
};
