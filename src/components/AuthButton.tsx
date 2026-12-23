import { useAuth } from '../context/AuthContext';

// Initials instead of the Google photo: games-api stores no photos (players are mostly minors).
const AVATAR_COLORS = ['#E53935', '#8E24AA', '#3949AB', '#039BE5', '#00897B', '#43A047', '#F4511E', '#6D4C41'];
function avatarColor(id: string): string {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

export default function AuthButton() {
  const { user, signInWithGoogle, signOut } = useAuth()

  if (user) {
    return (
      <div className='auth-user'>
        <span className='auth-avatar' style={{ background: avatarColor(user.id) }} aria-hidden>{user.name.charAt(0)}</span>
        <span className='auth-name'>{user.name}</span>
        <button className='auth-signout' onClick={signOut}>Sign out</button>
      </div>
    )
  }

  return (
    <button className='auth-signin' onClick={signInWithGoogle}>Sign in</button>
  )
}
