// Shared EduGames backend (Ram-N/games-api). The session cookie lives on .genwise.in,
// so this only signs players in when the game is served from a genwise.in subdomain.
export const API_URL = import.meta.env.VITE_GAMES_API_URL ?? 'https://games-api.genwise.in';

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API_URL + path, {
    ...init,
    credentials: 'include',
    headers: init?.body ? { 'Content-Type': 'application/json', ...init.headers } : init?.headers,
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

export interface Stats {
  current_streak: number;
  max_streak: number;
  last_played_date: string | null;
}
