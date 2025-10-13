"use client";
import * as React from "react";
import { createClientBrowser } from "@/lib/supabase/browser";

export default function PortfolioClient({ providerId, initialMedia }: any) {
  const [media, setMedia] = React.useState(initialMedia || []);
  const [file, setFile] = React.useState<File | null>(null);
  const [caption, setCaption] = React.useState('');
  const [uploading, setUploading] = React.useState(false);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
  };

  const upload = async () => {
    if (!file) return alert('Select a file');
    if (!providerId) return alert('Missing provider id');
    setUploading(true);
    try {
      const supabase = createClientBrowser();
      const key = `${providerId}/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage.from('portfolio').upload(key, file, { cacheControl: '3600', upsert: false });
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from('portfolio').getPublicUrl(key);
      const url = publicUrlData?.publicUrl;

      const res = await fetch('/api/provider/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, caption }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Save failed');
      setMedia([json.data, ...media]);
      setFile(null);
      setCaption('');
    } catch (err:any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <input type="file" accept="image/*" onChange={onFile} />
        <input value={caption} onChange={(e)=>setCaption(e.target.value)} placeholder="Caption (optional)" className="ml-2 p-1 border rounded" />
        <button onClick={upload} disabled={uploading} className="ml-2 px-3 py-1 bg-blue-600 text-white rounded">{uploading ? 'Uploading...' : 'Upload'}</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {media.map((m:any)=>(
          <div key={m.id ?? m.url} className="border rounded overflow-hidden">
            <img src={m.url} alt={m.caption ?? ''} className="w-full h-40 object-cover" />
            <div className="p-2 text-sm">{m.caption}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
