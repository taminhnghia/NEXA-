import React from 'react';

interface NexaLogoProps {
  variant?: 'primary' | 'corporate' | 'digital' | 'monochrome';
  theme?: 'light' | 'dark';
  showSlogan?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Approved artwork: do not recreate NEXA or the X in text/SVG. */
export const NexaXMark: React.FC<{ className?: string; monoColor?: string }> = ({
  className = 'h-8 w-8',
  monoColor,
}) => (
  <span className={`inline-block shrink-0 ${className}`} aria-hidden="true">
    <img src="/brand/nexa-x.webp" alt="" draggable={false}
      className="h-full w-full object-contain"
      style={monoColor ? { filter: monoColor.toUpperCase() === '#FFFFFF' ? 'brightness(0) invert(1)' : 'brightness(0)' } : undefined} />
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
    return <span className={`inline-flex items-center shrink-0 ${className}`} role="img" aria-label="NEXA">
      <NexaXMark className={size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10'} monoColor={monoColor} />
    </span>;
  }
  // The corporate master already contains the correctly proportioned navy wordmark
  // and gold slogan, exactly as approved. CSS only removes excess canvas from view.
  return <span role="img" aria-label="NEXA — THINK FORWARD"
    className={`nexa-brand-master nexa-brand-${size} ${className}`}
    style={monoColor ? { filter: theme === 'dark' ? 'brightness(0) invert(1)' : 'brightness(0)' } : theme === 'dark' ? { backgroundColor: '#fff', borderRadius: '6px' } : undefined} />;
};
