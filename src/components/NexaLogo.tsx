import React from 'react';

interface NexaLogoProps {
  variant?: 'primary' | 'corporate' | 'digital' | 'monochrome';
  theme?: 'light' | 'dark';
  showSlogan?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * NEXA placeholder vector mark pending TIM's approved master vector file.
 * Strictly zero gradients. Exact directional colors:
 * Royal Blue #174A91, Signal Red #ED2532, NEXA Green #168744, Gold #D6A532, Deep Navy #0A1D4F.
 */
export const NexaXMark: React.FC<{ className?: string; monoColor?: string }> = ({
  className = 'h-8 w-8',
  monoColor,
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M10 8h13l11 17-8 11L10 8Z" fill={monoColor ?? '#ED2532'} />
    <path d="M31 35l7 10 16 11H41L25 39l6-4Z" fill={monoColor ?? '#ED2532'} />
    <path d="M54 8H41L10 56h13L54 8Z" fill={monoColor ?? '#168744'} />
    <path d="M10 8h13l31 48H41L10 8Z" fill={monoColor ?? '#ED2532'} />
    <polygon points="27,32 32,25 37,32 32,39" fill={monoColor ? 'transparent' : '#FFFFFF'} />
    {!monoColor && <polygon points="28.5,32 32,27 35.5,32 32,37" fill="#D6A532" />}
  </svg>
);

export const NexaLogo: React.FC<NexaLogoProps> = ({
  variant = 'primary',
  theme = 'light',
  showSlogan = false,
  size = 'md',
  className = '',
}) => {
  const isDark = theme === 'dark';
  const monoColor = variant === 'monochrome' ? (isDark ? '#FFFFFF' : '#0A1D4F') : undefined;

  if (variant === 'digital') {
    const dim = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
    return (
      <span className={`inline-flex items-center justify-center shrink-0 ${className}`} aria-label="NEXA">
        <NexaXMark className={dim} monoColor={monoColor} />
      </span>
    );
  }

  const textSize =
    size === 'sm'
      ? 'text-[1.15rem] tracking-[0.06em]'
      : size === 'lg'
        ? 'text-[2.1rem] tracking-[0.08em]'
        : 'text-[1.45rem] tracking-[0.06em]';
  const sloganSize = size === 'sm' ? 'text-[7px]' : size === 'lg' ? 'text-[11px]' : 'text-[8.5px]';

  if (variant === 'corporate') {
    const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
    return (
      <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`} aria-label="NEXA THINK FORWARD">
        <NexaXMark className={iconSize} />
        <span className="inline-flex flex-col leading-none">
          <span className={`font-extrabold ${textSize} ${isDark ? 'text-white' : 'text-[#0A1D4F]'}`}>
            NEXA
          </span>
          {showSlogan && (
            <span
              className={`mt-1 w-full text-justify font-semibold tracking-[0.14em] text-[#D6A532] ${sloganSize}`}
            >
              THINK FORWARD
            </span>
          )}
        </span>
      </span>
    );
  }

  // Primary & Monochrome wordmark: N E A Royal Blue, integrated dual-color X, slogan Gold (no period)
  const wordColor = monoColor ? (isDark ? 'text-white' : 'text-[#0A1D4F]') : isDark ? 'text-white' : 'text-[#174A91]';
  const xInlineDim = size === 'sm' ? 'h-[0.95em] w-[0.95em]' : size === 'lg' ? 'h-[0.92em] w-[0.92em]' : 'h-[0.94em] w-[0.94em]';

  return (
    <span className={`inline-flex flex-col items-start leading-none shrink-0 select-none ${className}`} aria-label="NEXA THINK FORWARD">
      <span className={`inline-flex items-center font-extrabold ${textSize} ${wordColor}`}>
        <span>N</span>
        <span>E</span>
        <span className="mx-[0.04em] inline-flex items-center">
          <NexaXMark className={xInlineDim} monoColor={monoColor} />
        </span>
        <span>A</span>
      </span>
      {showSlogan && (
        <span
          className={`mt-1 font-semibold tracking-[0.16em] ${
            variant === 'monochrome' ? (isDark ? 'text-white/80' : 'text-[#0A1D4F]/80') : 'text-[#D6A532]'
          } ${sloganSize}`}
        >
          THINK FORWARD
        </span>
      )}
    </span>
  );
};
