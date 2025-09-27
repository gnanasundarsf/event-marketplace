"use client";
import * as React from "react";

type Props = { initialData: any | null };

export default function ProfileForm({ initialData }: Props) {
  const [displayName, setDisplayName] = React.useState(initialData?.display_name ?? "");
  const [bio, setBio] = React.useState(initialData?.bio ?? "");
  const [city, setCity] = React.useState(initialData?.city ?? "");
  const [serviceCities, setServiceCities] = React.useState((initialData?.service_cities ?? []).join(", ") ?? "");
  const [avgMin, setAvgMin] = React.useState(initialData?.avg_price_min ?? "");
  const [avgMax, setAvgMax] = React.useState(initialData?.avg_price_max ?? "");
  const [status, setStatus] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    try {
      const body = {
        display_name: displayName,
        bio,
        city,
        service_cities: serviceCities,
        avg_price_min: avgMin ? Number(avgMin) : null,
        avg_price_max: avgMax ? Number(avgMax) : null,
      };

      const res = await fetch('/api/provider/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Save failed');
      setStatus('Saved successfully');
    } catch (err: any) {
      setStatus(err.message || 'Save failed');
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4 mt-4">
      <div>
        <label className="block text-sm font-medium">Display name *</label>
        <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
      </div>

      <div>
        <label className="block text-sm font-medium">Bio</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
      </div>

      <div>
        <label className="block text-sm font-medium">City</label>
        <input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
      </div>

      <div>
        <label className="block text-sm font-medium">Service cities (comma separated)</label>
        <input value={serviceCities} onChange={(e) => setServiceCities(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Avg price min</label>
          <input value={avgMin} onChange={(e) => setAvgMin(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-sm font-medium">Avg price max</label>
          <input value={avgMax} onChange={(e) => setAvgMax(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
        </div>
      </div>

      <div>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save profile</button>
      </div>

      {status && <div className="mt-2 text-sm">{status}</div>}
    </form>
  );
}
