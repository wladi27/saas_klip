"use client";

import { useEffect, useState } from "react";
import { fetchPlans, updateTenantPlan } from "@/services/tenant";
import { DollarLineIcon } from "@/icons";

interface PlanCardProps {
  title: string;
  description: string;
  price: number;
  currency: string;
  selected: boolean;
  onSelect: () => Promise<void>;
}

function PlanCard({ title, description, price, currency, selected, onSelect }: PlanCardProps) {
  return (
    <div className={`rounded-3xl border p-6 shadow-sm transition hover:-translate-y-1 ${selected ? "border-orange-500 bg-orange-50" : "border-gray-200 bg-white"}`}>
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
        <DollarLineIcon className="h-6 w-6 text-orange-500" />
      </div>
      <div className="mb-6">
        <span className="text-4xl font-bold">{currency}{price}</span>
        <span className="text-sm text-slate-500"> / mes</span>
      </div>
      <button
        type="button"
        onClick={onSelect}
        className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition ${selected ? "bg-orange-600 text-white" : "bg-slate-900 text-white hover:bg-slate-800"}`}
      >
        {selected ? "Plan activo" : "Seleccionar plan"}
      </button>
    </div>
  );
}

export default function PlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePlan, setActivePlan] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const plansResult = await fetchPlans();
        setPlans(plansResult);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSelectPlan = async (planName: string) => {
    try {
      await updateTenantPlan(planName);
      setActivePlan(planName);
    } catch (error) {
      console.error("Error al actualizar el plan", error);
    }
  };

  if (loading) {
    return <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center">Cargando planes...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h1 className="text-2xl font-semibold">Planes disponibles</h1>
        <p className="text-sm text-slate-500">Elige el plan que mejor se adapte a tu negocio.</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        {plans.map((plan) => (
          <PlanCard
            key={plan.name}
            title={plan.title}
            description={plan.description}
            price={plan.price}
            currency={plan.currency}
            selected={activePlan === plan.name}
            onSelect={() => handleSelectPlan(plan.name)}
          />
        ))}
      </div>
    </div>
  );
}
