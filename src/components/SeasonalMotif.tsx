import type {MotifKey, Season} from '../types';

interface SeasonalMotifProps {
  monthId: number;
  monthName: string;
  season: Season;
  motif: MotifKey;
  compact?: boolean;
}

const SEASON_PALETTE: Record<Season, {bg: string; stroke: string; accent: string}> = {
  winter: {
    bg: 'radial-gradient(circle at 30% 25%, #341b35 0%, #1d1020 60%, #120914 100%)',
    stroke: '#f7d694',
    accent: '#f5b7c6',
  },
  spring: {
    bg: 'radial-gradient(circle at 70% 25%, #4a2334 0%, #2a1420 62%, #180b12 100%)',
    stroke: '#fde3c0',
    accent: '#fda4af',
  },
  summer: {
    bg: 'radial-gradient(circle at 50% 20%, #522c24 0%, #2b1822 60%, #170c13 100%)',
    stroke: '#f7d694',
    accent: '#f5c28d',
  },
  autumn: {
    bg: 'radial-gradient(circle at 35% 30%, #44221d 0%, #241216 62%, #14090d 100%)',
    stroke: '#f5ca82',
    accent: '#e89b8d',
  },
};

function MotifArtwork({motif, stroke, accent}: {motif: MotifKey; stroke: string; accent: string}) {
  switch (motif) {
    case 'crescent':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18" fill="none" aria-hidden="true">
          <path
            d="M66 19a24 24 0 1 0 17 41 20 20 0 1 1-17-41Z"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="84" cy="24" r="1.8" fill={accent} />
          <path d="M40 24v7M36.5 27.5h7" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M89 44v5M86.5 46.5h5" stroke={accent} strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="31" cy="54" r="1.4" fill={stroke} opacity="0.7" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18" fill="none" aria-hidden="true">
          <line x1="60" y1="6" x2="60" y2="20" stroke={stroke} strokeWidth="1.2" opacity="0.8" />
          <path d="M51 20h18l4 8H47l4-8Z" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="47" y="28" width="26" height="34" rx="8" stroke={stroke} strokeWidth="1.4" />
          <ellipse cx="60" cy="45" rx="6" ry="9" stroke={accent} strokeWidth="1.2" opacity="0.9" />
          <circle cx="60" cy="46" r="2.2" fill={stroke} />
          <path d="M50 62h20l-3 7H53l-3-7Z" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case 'meadow':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18" fill="none" aria-hidden="true">
          <path d="M60 72V28" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M60 54c-11-2-18-9-19-18 11 0 18 6 19 18Z" stroke={accent} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M60 46c11-2 17-9 18-17-10 0-17 6-18 17Z" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="60" cy="22" r="5" stroke={stroke} strokeWidth="1.4" />
          <circle cx="51" cy="27" r="4" stroke={accent} strokeWidth="1.1" opacity="0.85" />
          <circle cx="69" cy="27" r="4" stroke={accent} strokeWidth="1.1" opacity="0.85" />
          <path d="M36 72h48" stroke={stroke} strokeWidth="1.1" opacity="0.45" strokeLinecap="round" />
        </svg>
      );
    case 'sunburst':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18" fill="none" aria-hidden="true">
          <circle cx="60" cy="52" r="14" stroke={stroke} strokeWidth="1.5" />
          <path d="M24 58h72" stroke={stroke} strokeWidth="1.2" opacity="0.65" strokeLinecap="round" />
          <path d="M34 65h52" stroke={accent} strokeWidth="1.1" opacity="0.45" strokeLinecap="round" />
          <path
            d="M60 18v12M36 28l8 8M84 28l-8 8M28 46h10M82 46h10"
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      );
    case 'waves':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18" fill="none" aria-hidden="true">
          <circle cx="60" cy="30" r="9" stroke={accent} strokeWidth="1.3" opacity="0.85" />
          <path
            d="M20 48c10-6 20-6 30 0s20 6 30 0 20-6 20-2"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M20 59c10-6 20-6 30 0s20 6 30 0 20-6 20-2"
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M28 70c8-4 16-4 24 0s16 4 24 0 12-4 16-1"
            stroke={accent}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18" fill="none" aria-hidden="true">
          <circle cx="60" cy="45" r="24" stroke={stroke} strokeWidth="1.3" opacity="0.85" />
          <circle cx="60" cy="45" r="18" stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
          <path d="M60 27l5 18-5 18-5-18 5-18Z" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M42 45h36" stroke={accent} strokeWidth="1" opacity="0.55" strokeLinecap="round" />
          <circle cx="60" cy="45" r="2.2" fill={stroke} />
        </svg>
      );
    case 'raindrop':
    default:
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-18" fill="none" aria-hidden="true">
          <path
            d="M60 20c0 0-16 20-16 32a16 16 0 0 0 32 0c0-12-16-32-16-32Z"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M52 50a8 8 0 0 0 6 10" stroke={accent} strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
          <path d="M36 30l-2 6M84 36l-2 6M78 21l-1 4" stroke={accent} strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
  }
}

export function SeasonalMotif({monthId, monthName, season, motif, compact = false}: SeasonalMotifProps) {
  const palette = SEASON_PALETTE[season];
  const padded = String(monthId).padStart(2, '0');

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{background: palette.bg}}
    >
      <div
        className="absolute inset-3 border border-amber-200/15 pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 text-center px-3">
        <MotifArtwork motif={motif} stroke={palette.stroke} accent={palette.accent} />
        <span
          className={`font-display tracking-wide text-champagne-200/95 ${
            compact ? 'text-lg' : 'text-2xl'
          }`}
        >
          {monthName}
        </span>
        <span className="text-[11px] tabular-nums-lining text-rose-200/65">
          الشهر {padded} · 2027
        </span>
      </div>
    </div>
  );
}
