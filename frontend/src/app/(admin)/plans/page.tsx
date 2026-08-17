"use client";

import { useEffect, useState } from "react";
import { fetchPlans, fetchMyTenant, updateTenantPlan } from "@/services/tenant";
import { motion, AnimatePresence } from "framer-motion";
import Toast from "@/components/ui/toast/Toast";

export default function PlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [tenant, setTenant] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const [plansResult, tenantResult] = await Promise.all([fetchPlans(), fetchMyTenant()]);
      setPlans(plansResult);
      setTenant(tenantResult.data?.tenant || null);
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: "No se pudieron cargar los planes o el tenant." });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePlan = async (planName: string) => {
    setSubmitting(true);
    setMessage(null);
    try {
      const response = await updateTenantPlan(planName);
      if (response.success) {
        setTenant(response.data?.tenant || tenant);
        setMessage({ type: 'success', text: "Plan actualizado correctamente." });
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: "No se pudo actualizar el plan." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h1 className="text-2xl font-semibold">Planes</h1>
        <p className="text-sm text-slate-500">Revisa los planes disponibles y actualiza tu suscripción.</p>
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Tu plan actual</h2>
        {loading ? (
          <p>Cargando...</p>
        ) : tenant ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold">{tenant.name}</p>
            <p className="text-sm text-slate-500">Plan actual: {tenant.plan}</p>
            <p className="text-sm text-slate-500">Estado: {tenant.status}</p>
          </div>
        ) : (
          <p>No se encontró información del tenant.</p>
        )}
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-x-0 top-5 z-[99999] flex justify-center px-4 sm:px-0"
          >
            <Toast type={message.type} message={message.text} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Planes disponibles</h2>
        {loading ? (
          <p>Cargando planes...</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.name} className="rounded-3xl border border-gray-200 p-6">
                <p className="text-xl font-semibold">{plan.title}</p>
                <p className="text-sm text-slate-500 mb-3">{plan.description}</p>
                <p className="text-xl font-bold mb-2">{plan.price} {plan.currency}</p>
                <ul className="mb-4 space-y-1 text-sm text-slate-600">
                  <li>Tiendas: {plan.limits.maxStores}</li>
                  <li>Productos: {plan.limits.maxProducts}</li>
                  <li>Órdenes / mes: {plan.limits.maxOrdersPerMonth}</li>
                </ul>
                <button
                  type="button"
                  onClick={() => handleChangePlan(plan.name)}
                  disabled={submitting || tenant?.plan === plan.name}
                  className="inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {tenant?.plan === plan.name ? "Plan actual" : "Cambiar a este plan"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
