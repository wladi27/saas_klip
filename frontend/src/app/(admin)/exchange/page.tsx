"use client";

import { useEffect, useState } from "react";
import { convertCurrency, fetchExchangeRates } from "@/services/exchange";

export default function ExchangePage() {
  const [rates, setRates] = useState<Record<string, number>>({});
  const [amount, setAmount] = useState("1");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [result, setResult] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [converting, setConverting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const ratesResult = await fetchExchangeRates();
        setRates(ratesResult);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleConvert = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConverting(true);
    try {
      const converted = await convertCurrency(parseFloat(amount), fromCurrency, toCurrency);
      setResult(converted?.convertedAmount ?? null);
    } catch (error) {
      console.error(error);
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h1 className="text-2xl font-semibold">Convertidor de divisas</h1>
        <p className="text-sm text-slate-500">Consulta las tasas actuales y convierte montos entre divisas.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 xl:col-span-2">
          <form onSubmit={handleConvert} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Monto</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3"
                min="0"
                step="0.01"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Desde</label>
              <input
                type="text"
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value.toUpperCase())}
                className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3"
                placeholder="USD"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Hacia</label>
              <input
                type="text"
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value.toUpperCase())}
                className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3"
                placeholder="EUR"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={converting}
                className="inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {converting ? "Convirtiendo..." : "Convertir"}
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Tasas actuales</h2>
          {loading ? (
            <p>Cargando tasas...</p>
          ) : (
            <div className="grid gap-3">
              {Object.entries(rates).slice(0, 8).map(([currency, rate]) => (
                <div key={currency} className="rounded-2xl border border-gray-200 p-4">
                  <p className="font-semibold">{currency}</p>
                  <p className="text-sm text-slate-500">1 {fromCurrency} = {rate.toFixed(4)} {currency}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {result !== null && (
        <div className="rounded-3xl border border-gray-200 bg-white p-6">
          <p className="text-lg font-semibold">Resultado de conversión:</p>
          <p className="mt-2 text-2xl font-bold">{result.toFixed(2)} {toCurrency}</p>
        </div>
      )}
    </div>
  );
}
