"use client";
import * as React from "react";

type Service = any;
type Category = any;

export default function ServicesClient({ initialServices, categories }: { initialServices: Service[]; categories: Category[] }) {
  const [services, setServices] = React.useState<Service[]>(initialServices || []);
  const [isOpen, setIsOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Service | null>(null);

  const openNew = () => { setEditing(null); setIsOpen(true); };
  const openEdit = (s: Service) => { setEditing(s); setIsOpen(true); };

  const save = async (payload: any, method = 'POST') => {
    const res = await fetch('/api/provider/services', {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error || 'Save failed');
    // reload list (simple approach)
    const listRes = await fetch('/api/provider/services');
    const listJson = await listRes.json();
    setServices(listJson?.data || []);
    setIsOpen(false);
    // If this was a create, notify other pages to reload their lists
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const bc = new BroadcastChannel('services');
        bc.postMessage({ type: 'service-created' });
        bc.close();
      }
    } catch (e) {
      // ignore
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Delete service?')) return;
    const res = await fetch('/api/provider/services', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error || 'Delete failed');
    setServices(services.filter(s => s.id !== id));
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={openNew} className="px-3 py-1 bg-blue-600 text-white rounded">New Service</button>
      </div>

      <table className="w-full table-auto border-collapse">
        <thead>
          <tr>
            <th className="text-left p-2">Title</th>
            <th className="text-left p-2">Category</th>
            <th className="text-right p-2">Base price</th>
            <th className="text-left p-2">Unit</th>
            <th className="text-center p-2">Active</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {services.map(s => (
            <tr key={s.id} className="border-t">
              <td className="p-2">{s.title}</td>
              <td className="p-2">{categories.find((c:any)=>c.id===s.category_id)?.name ?? '-'}</td>
              <td className="p-2 text-right">{s.base_price ?? '-'}</td>
              <td className="p-2">{s.price_unit ?? '-'}</td>
              <td className="p-2 text-center">{s.is_active ? 'Yes' : 'No'}</td>
              <td className="p-2">
                <button onClick={() => openEdit(s)} className="mr-2 text-blue-600">Edit</button>
                <button onClick={() => remove(s.id)} className="text-red-600">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white p-6 rounded shadow max-w-md w-full">
            <ServiceForm categories={categories} initial={editing} onCancel={() => setIsOpen(false)} onSave={(p: any, method: string) => save(p, method)} />
          </div>
        </div>
      )}
    </div>
  );
}

function ServiceForm({ categories, initial, onCancel, onSave }: any) {
  const [title, setTitle] = React.useState(initial?.title ?? '');
  const [categoryId, setCategoryId] = React.useState(initial?.category_id ?? '');
  const [description, setDescription] = React.useState(initial?.description ?? '');
  const [basePrice, setBasePrice] = React.useState(initial?.base_price ?? '');
  const [priceUnit, setPriceUnit] = React.useState(initial?.price_unit ?? '');
  const [isActive, setIsActive] = React.useState(!!initial?.is_active);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = { title, category_id: categoryId || null, description, base_price: basePrice ? Number(basePrice) : null, price_unit: priceUnit, is_active: isActive };
    if (initial?.id) payload.id = initial.id;
    try {
      await onSave(payload, initial?.id ? 'PUT' : 'POST');
    } catch (err:any) {
      alert(err.message || 'Save failed');
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Title</label>
        <input required value={title} onChange={(e)=>setTitle(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
      </div>

      <div>
        <label className="block text-sm font-medium">Category</label>
        <select value={categoryId} onChange={(e)=>setCategoryId(e.target.value)} className="mt-1 block w-full p-2 border rounded">
          <option value="">Select category</option>
          {categories.map((c:any)=>(<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">Description</label>
        <textarea value={description} onChange={(e)=>setDescription(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium">Base price</label>
          <input value={basePrice} onChange={(e)=>setBasePrice(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-sm font-medium">Price unit</label>
          <input value={priceUnit} onChange={(e)=>setPriceUnit(e.target.value)} className="mt-1 block w-full p-2 border rounded" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2"><input type="checkbox" checked={isActive} onChange={(e)=>setIsActive(e.target.checked)} /> Active</label>
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-3 py-1 border rounded">Cancel</button>
        <button type="submit" className="px-3 py-1 bg-blue-600 text-white rounded">Save</button>
      </div>
    </form>
  );
}
