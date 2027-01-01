// Anonymous play events for the GenWise usage dashboard, sent by games-api's track.js (loaded in
// index.html). Optional: if the script is blocked or slow, nothing is sent and the game is unaffected.

declare global {
  interface Window {
    genwiseTrack?: (event: 'start' | 'finish', data: Record<string, unknown>) => void;
  }
}

export function track(event: 'start' | 'finish', data: { game: 'borderline' | 'landmark'; puzzle_date: string; score?: number; max_score?: number }) {
  window.genwiseTrack?.(event, data);
}
