"use client";
import { useState } from 'react';

export default function CreateAppProfileButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/users/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Failed to create profile');
        return;
      }
      // reload the page to pick up the new app user row
      window.location.reload();
    } catch (err:any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handleCreate} disabled={loading} className="btn bg-blue-600 text-white px-4 py-2 rounded">
        {loading ? 'Creating...' : 'Create App Profile'}
      </button>
      {error && <p className="text-red-600 mt-2">{error}</p>}
    </div>
  );
}
