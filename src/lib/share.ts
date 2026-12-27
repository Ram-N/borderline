// Fields for the standard GenWise share message; games-api's share.js lays them out and
// <genwise-share> (components/ShareButtons) shares or copies it.

export interface ShareOptions {
  game: 'borderline' | 'landmark';
  score: string;
  date?: string;
  grid?: string;
  perfect?: boolean;
  /** Current daily streak; shown from 2 days up */
  streak?: number;
  lines?: string[];
  url?: string;
}
