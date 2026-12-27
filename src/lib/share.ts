// The standard GenWise share message comes from games-api's share.js (window.genwiseShare),
// so every game's message has the same shape and links back to games.genwise.in.
// Without the script (offline, blocked) a plain text keeps sharing working.

export interface ShareOptions {
  game: 'borderline' | 'landmark';
  score: string;
  date?: string;
  grid?: string;
  perfect?: boolean;
  lines?: string[];
  url?: string;
}

declare global {
  interface Window {
    genwiseShare?: { text(o: ShareOptions): string };
  }
}

const PLAY_URL = { borderline: 'https://borderline.genwise.in/daily', landmark: 'https://landmark.genwise.in/' };

export function shareText(o: ShareOptions): string {
  return window.genwiseShare?.text(o)
    ?? [o.score, o.grid, ...(o.lines ?? []), o.url ?? PLAY_URL[o.game]].filter(Boolean).join('\n');
}
