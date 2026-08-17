"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchPublicStore, type Store } from "@/services/tenant";
import StorefrontShop from "./StorefrontShop";

export default function StorePage() {
  const params = useParams<{ slug: string }>();
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const slug = params?.slug;
    if (!slug) return;

    let cancelled = false;
    setLoading(true);
    setError(false);

    fetchPublicStore(slug)
      .then((result) => {
        if (cancelled) return;
        const nextStore = result.data?.store;
        if (!nextStore) {
          setError(true);
          return;
        }
        setStore(nextStore);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [params?.slug]);

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-stone-50 p-6 text-sm text-slate-500">Cargando tienda...</main>;
  }

  if (error || !store) {
    return <main className="flex min-h-screen items-center justify-center bg-stone-50 p-6 text-center text-slate-700"><div><h1 className="text-2xl font-black">Tienda no disponible</h1><p className="mt-2 text-sm opacity-70">La tienda no existe o está desactivada.</p></div></main>;
  }

  return <StorefrontShop store={store} />;
}
