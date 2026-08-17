"use client";

import { useEffect, useState } from "react";
import { createOrder, fetchOrders } from "@/services/tenant";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [total, setTotal] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const result = await fetchOrders();
        setOrders(result.data?.orders || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAddOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await createOrder({ customerName, total: parseFloat(total), items: [] });
      if (result.success) {
        setOrders((prev) => [...prev, result.data?.orders || []].flat());
        setCustomerName("");
        setTotal("");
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
        <h1 className="text-2xl font-semibold">Órdenes</h1>
        <p className="text-sm text-slate-500">Gestiona las órdenes de tu negocio.</p>
      </div>

      <form onSubmit={handleAddOrder} className="grid gap-4 rounded-3xl border border-gray-200 bg-white p-6 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Cliente</label>
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="Nombre del cliente" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Total</label>
          <input value={total} onChange={(e) => setTotal(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="0.00" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={submitting} className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800">
            {submitting ? "Guardando..." : "Crear orden"}
          </button>
        </div>
      </form>

      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Órdenes registradas</h2>
        {loading ? (
          <p>Cargando órdenes...</p>
        ) : (
          <div className="grid gap-4">
            {orders.map((order) => (
              <div key={order.id} className="rounded-3xl border border-gray-200 p-4">
                <p className="font-semibold">Orden #{order.id}</p>
                <p className="text-sm text-slate-500">Cliente: {order.customerName || order.customer_name || "N/A"}</p>
                <p className="text-sm text-slate-500">Total: {order.total || 0}</p>
                <p className="text-sm text-slate-500">Estado: {order.status || "Pendiente"}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
