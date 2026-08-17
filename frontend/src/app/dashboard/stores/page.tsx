"use client";

import { useEffect, useState } from "react";
import { createStore, fetchStores } from "@/services/tenant";

export default function StoresPage() {
  const [stores, setStores] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const result = await fetchStores();
        setStores(result.data?.stores || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAddStore = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await createStore({ name, slug });
      if (result.success) {
        setStores((prev) => [...prev, result.data?.stores || []].flat());
        setName("");
        setSlug("");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h1 className="text-2xl font-semibold">Tiendas</h1>
        <p className="text-sm text-slate-500">Administra tus tiendas dentro del tenant.</p>
      </div>

      <form onSubmit={handleAddStore} className="grid gap-4 rounded-3xl border border-gray-200 bg-white p-6">
        <div>
          <label className="block text-sm font-medium text-slate-700">Nombre de la tienda</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="Mi Tienda" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Slug</label>
          <input value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="mi-tienda" />
        </div>
        <button type="submit" disabled={submitting} className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800">
          {submitting ? "Guardando..." : "Crear tienda"}
        </button>
      </form>

      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Tiendas existentes</h2>
        {loading ? (
          <p>Cargando tiendas...</p>
        ) : (
          <div className="grid gap-4">
            {stores.map((store) => (
              <div key={store.id} className="rounded-3xl border border-gray-200 p-4">
                <p className="font-semibold">{store.name}</p>
                <p className="text-sm text-slate-500">slug: {store.slug}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
