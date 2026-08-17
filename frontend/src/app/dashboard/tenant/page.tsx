"use client";

import { useEffect, useState } from "react";
import { fetchMyTenant } from "@/services/tenant";

export default function TenantPage() {
  const [tenant, setTenant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const result = await fetchMyTenant();
        setTenant(result.data?.tenant || null);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="rounded-3xl border border-gray-200 bg-white p-6">Cargando tenant...</div>;
  }

  if (!tenant) {
    return <div className="rounded-3xl border border-gray-200 bg-white p-6">No se encontró información del tenant.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h1 className="text-2xl font-semibold">Información del tenant</h1>
        <p className="text-sm text-slate-500">Detalles de tu empresa y configuración actual.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-3">Detalles</h2>
          <p className="text-sm text-slate-600">Nombre: {tenant.name}</p>
          <p className="text-sm text-slate-600">Slug: {tenant.slug}</p>
          <p className="text-sm text-slate-600">Plan: {tenant.plan}</p>
          <p className="text-sm text-slate-600">Estado: {tenant.status}</p>
        </div>
        <div className="rounded-3xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-3">Límites actuales</h2>
          <p className="text-sm text-slate-600">Tiendas: {tenant.store_count ?? "-"}</p>
          <p className="text-sm text-slate-600">Productos: {tenant.product_count ?? "-"}</p>
          <p className="text-sm text-slate-600">Órdenes por mes: {tenant.order_count ?? "-"}</p>
        </div>
      </div>
    </div>
  );
}
