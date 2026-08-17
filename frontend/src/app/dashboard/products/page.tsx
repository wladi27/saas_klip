"use client";

import { useEffect, useState } from "react";
import { createProduct, fetchProducts } from "@/services/tenant";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const result = await fetchProducts();
        setProducts(result.data?.products || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAddProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await createProduct({ name, slug, price: parseFloat(price), stockQuantity: parseInt(stockQuantity, 10) });
      if (result.success) {
        setProducts((prev) => [...prev, result.data?.products || []].flat());
        setName("");
        setSlug("");
        setPrice("");
        setStockQuantity("");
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
        <h1 className="text-2xl font-semibold">Productos</h1>
        <p className="text-sm text-slate-500">Administra los productos de tu tenant.</p>
      </div>

      <form onSubmit={handleAddProduct} className="grid gap-4 rounded-3xl border border-gray-200 bg-white p-6 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Nombre</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="Nombre del producto" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Slug</label>
          <input value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="mi-producto" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Precio</label>
          <input value={price} onChange={(e) => setPrice(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="0.00" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Stock</label>
          <input value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3" placeholder="10" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={submitting} className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800">
            {submitting ? "Guardando..." : "Crear producto"}
          </button>
        </div>
      </form>

      <div className="rounded-3xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Productos existentes</h2>
        {loading ? (
          <p>Cargando productos...</p>
        ) : (
          <div className="grid gap-4">
            {products.map((product) => (
              <div key={product.id} className="rounded-3xl border border-gray-200 p-4">
                <p className="font-semibold">{product.name}</p>
                <p className="text-sm text-slate-500">Slug: {product.slug}</p>
                <p className="text-sm text-slate-500">Precio: {product.price || 0}</p>
                <p className="text-sm text-slate-500">Stock: {product.stockQuantity ?? product.stock_quantity ?? 0}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
