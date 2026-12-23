import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GUEST_KEY = 'borderline_guest_mode';

function isGuest(): boolean {
  try { return localStorage.getItem(GUEST_KEY) === 'true'; } catch { return false; }
}

// First-visit welcome, same as ClueChain's: sign in, or remember the guest choice.
export default function AuthGateModal({ game = 'Borderline' }: { game?: string }) {
  const { user, loading, signInWithGoogle } = useAuth();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(isGuest);

  if (loading || user || dismissed || pathname.startsWith('/qa')) return null;

  function continueAsGuest() {
    try { localStorage.setItem(GUEST_KEY, 'true'); } catch { /* private mode: dismiss for this visit only */ }
    setDismissed(true);
  }

  return (
    <div className='auth-gate-overlay'>
      <div className='auth-gate' role='dialog' aria-modal='true' aria-labelledby='auth-gate-title'>
        <div className='auth-gate-header'>
          <h2 id='auth-gate-title'>Welcome to {game}</h2>
        </div>
        <div className='auth-gate-body'>
          <p>Sign in to track your streak and progress, or play as a guest.</p>
          <div>
            <button className='auth-gate-btn auth-gate-google' onClick={signInWithGoogle}>
              <svg viewBox='0 0 24 24' aria-hidden>
                <path d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z' fill='#4285F4' />
                <path d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z' fill='#34A853' />
                <path d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z' fill='#FBBC05' />
                <path d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z' fill='#EA4335' />
              </svg>
              Sign in with Google
            </button>
            <button className='auth-gate-btn auth-gate-guest' onClick={continueAsGuest}>
              Continue as Guest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
