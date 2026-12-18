'use client';

import { useState } from 'react';

export default function SignOutButton({ destination }: { destination: '/admin/login' | '/client/login' }) {
  const [failed, setFailed] = useState(false);
  return (
    <button type="button" className="button-quiet" onClick={async () => {
      try {
        const response = await fetch('/api/auth', { method: 'DELETE' });
        if (!response.ok) throw new Error('Sign-out failed');
        window.location.replace(destination);
      } catch {
        setFailed(true);
      }
    }}>{failed ? 'Retry sign-out' : 'Sign out'}</button>
  );
}
