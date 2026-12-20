export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export type MotifKey =
  | 'crescent'
  | 'lantern'
  | 'meadow'
  | 'sunburst'
  | 'waves'
  | 'compass'
  | 'raindrop';

export interface MonthMemory {
  id: number; // 1..12
  name: string;
  season: Season;
  caption: string;
  dateNote: string;
  /** Either bundled generated image URL, user-uploaded data URL, or null to render bespoke seasonal motif */
  imageUrl: string | null;
  isCustomImage?: boolean;
  motif: MotifKey;
  tiltDeg: number;
}

export interface GiftConfig {
  title: string;
  recipientName: string;
  senderName: string;
  targetIsoDate: string; // e.g. "2027-01-01T00:00:00"
  letterHeading: string;
  letterBody: string;
  letterSignature: string;
  songTitle: string;
  songArtist: string;
  months: MonthMemory[];
}

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isUnlocked: boolean;
}
