"use client";

import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { createPublicOrder, type Product, type Store } from "@/services/tenant";

type CartLine = { product: Product; quantity: number };
type CustomerForm = { customerName: string; customerEmail: string; customerPhone: string; notes: string };

function formatPrice(value: number, currency = "USD") {
  return new Intl.NumberFormat("es-VE", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(value) || 0);
}

function Icon({ name, className = "h-5 w-5" }: { name: "cart" | "search" | "close" | "plus" | "minus" | "bag"; className?: string }) {
  const paths = {
    cart: <><circle cx="9" cy="20" r="1" /><circle cx="19" cy="20" r="1" /><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 8H6" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    bag: <><path d="M6 8h12l1 13H5L6 8Z" /><path d="M9 8a3 3 0 0 1 6 0" /></>,
  };
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function StorefrontShop({ store }: { store: Store }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerForm>({ customerName: "", customerEmail: "", customerPhone: "", notes: "" });

  const products = useMemo(() => store.products || [], [store.products]);
  const categories = useMemo(() => Array.from(new Map(products.filter((product) => product.category).map((product) => [product.category!.id, product.category!])).values()), [products]);
  const filteredProducts = useMemo(() => products.filter((product) => {
    const text = `${product.name} ${product.description || ""}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (category === "all" || product.category_id === category);
  }), [products, search, category]);
  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const cartTotal = cart.reduce((total, line) => total + Number(line.product.price) * line.quantity, 0);
  const templateKey = store.templateKey || store.template_key || "minimal";
  const isBoutique = templateKey === "boutique";
  const isStudio = templateKey === "studio";
  const isCommerce = templateKey === "commerce";
  const accent = String(store.theme?.primary || store.theme?.accent || (isBoutique ? "#0f766e" : isStudio ? "#7c3aed" : isCommerce ? "#0f172a" : "#f97316"));
  const secondary = String(store.theme?.secondary || (isBoutique ? "#ccfbf1" : isStudio ? "#ede9fe" : isCommerce ? "#334155" : "#fff7ed"));
  const background = String(store.theme?.background || (isCommerce ? "#0f172a" : "#fffaf5"));
  const heroTheme = store.theme?.hero as { background?: string; text?: string; accent?: string } | undefined;
  const heroBackground = heroTheme?.background || (isBoutique ? accent : isCommerce ? `${accent}22` : secondary);
  const heroText = heroTheme?.text || (isBoutique || isCommerce ? "#ffffff" : "#0f172a");
  const heroAccent = heroTheme?.accent || accent;
  const themeStyle = { "--store-primary": accent, "--store-secondary": secondary } as CSSProperties;
  const isDarkTemplate = isCommerce;
  const shellClass = isCommerce ? "min-h-screen bg-slate-950 text-white" : isStudio ? "min-h-screen bg-violet-50 text-slate-950" : "min-h-screen bg-stone-50 text-slate-950";
  const cardClass = isCommerce ? "border-white/10 bg-white/[0.06]" : "border-slate-900/10 bg-white";
  const templateLabel = isCommerce ? "Compra rápida" : isStudio ? "Edición premium" : isBoutique ? "Selección curada" : "Colección seleccionada";
  const templateTitle = isCommerce ? "Todo lo que necesitas, en un solo lugar." : isStudio ? "Una colección diseñada para destacar." : isBoutique ? "Piezas elegidas con intención." : "Compra lo que encaja contigo.";
  const heroClass = isCommerce
    ? "rounded-[1.5rem] border-white/10 lg:flex lg:items-end lg:justify-between"
    : isStudio
      ? "rounded-[2rem] shadow-xl lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center"
      : isBoutique
        ? "rounded-[2rem] text-white lg:grid lg:grid-cols-[1fr_auto] lg:items-end"
        : "rounded-2xl";
  const productGridClass = isCommerce ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  const addToCart = (product: Product) => {
    setSuccess(null);
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) return current.map((line) => line.product.id === product.id ? { ...line, quantity: Math.min(line.quantity + 1, product.stock_quantity) } : line);
      return [...current, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCart((current) => quantity < 1 ? current.filter((line) => line.product.id !== productId) : current.map((line) => line.product.id === productId ? { ...line, quantity: Math.min(quantity, line.product.stock_quantity) } : line));
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await createPublicOrder(store.slug, { ...customer, items: cart.map((line) => ({ productId: line.product.id, quantity: line.quantity })) });
      if (!result.success) throw new Error(result.message || "No se pudo crear el pedido.");
      setCart([]);
      setCheckoutOpen(false);
      setCartOpen(false);
      setCustomer({ customerName: "", customerEmail: "", customerPhone: "", notes: "" });
      setSuccess(`Pedido recibido. Número: ${result.data?.order?.id || "pendiente"}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "No se pudo crear el pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={shellClass} style={{ ...themeStyle, backgroundColor: background, backgroundImage: isDarkTemplate ? undefined : `linear-gradient(180deg, ${secondary}66 0%, transparent 28rem)` }}>
      <header className="sticky top-0 z-30 border-b bg-inherit/90 backdrop-blur-xl" style={{ borderColor: `${accent}26` }}>
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#catalogo" className="min-w-0">
            <span className="block truncate text-[10px] font-black uppercase tracking-[0.28em]" style={{ color: accent }}>Online store</span>
            <h1 className="truncate text-lg font-black tracking-tight sm:text-xl">{store.name}</h1>
          </a>
          <button type="button" onClick={() => setCartOpen(true)} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 focus:outline-none focus:ring-4" style={{ backgroundColor: accent, boxShadow: `0 8px 24px ${accent}40` }} aria-label={`Abrir carrito${cartCount ? `, ${cartCount} productos` : ""}`} title="Abrir carrito">
            <Icon name="cart" />
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white px-1 text-[10px] font-black text-slate-950" style={{ backgroundColor: secondary }}>{cartCount}</span>
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className={`relative isolate mb-8 overflow-hidden border p-6 sm:p-10 lg:p-14 ${heroClass}`} style={{ borderColor: `${heroAccent}88`, backgroundColor: heroBackground, color: heroText }}>
          <div className="relative z-10 max-w-2xl">
            <p className="text-[11px] font-black uppercase tracking-[0.28em]" style={{ color: heroAccent }}>{templateLabel}</p>
            <h2 className={`mt-3 max-w-2xl font-black leading-[1.02] tracking-tight ${isCommerce ? "text-3xl sm:text-4xl lg:text-5xl" : isBoutique ? "text-4xl sm:text-5xl lg:text-6xl" : "text-4xl sm:text-5xl lg:text-6xl"}`}>{templateTitle}</h2>
            {store.description && <p className="mt-5 max-w-xl text-sm leading-6 opacity-70 sm:text-base">{store.description}</p>}
            <div className="mt-7 flex flex-wrap gap-2 text-xs font-bold opacity-90"><span className="rounded-full border px-3 py-2" style={{ borderColor: `${heroAccent}88` }}>{products.length} productos</span><span className="rounded-full border px-3 py-2" style={{ borderColor: `${heroAccent}88` }}>Compra segura</span></div>
          </div>
          {isStudio && <div className="relative mt-8 hidden h-44 overflow-hidden rounded-3xl border p-6 lg:mt-0 lg:block" style={{ borderColor: `${heroAccent}66`, backgroundColor: secondary }}><p className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: heroAccent }}>Studio edit</p><div className="mt-8 flex items-end justify-between"><span className="text-7xl font-black tracking-[-0.1em] opacity-10">{store.name.slice(0, 1).toUpperCase()}</span><span className="rounded-full px-3 py-2 text-xs font-bold text-white" style={{ backgroundColor: heroAccent }}>Explorar</span></div></div>}
          {isCommerce && <div className="mt-8 flex gap-2 lg:ml-10 lg:mt-0"><span className="rounded-xl px-4 py-3 text-center" style={{ backgroundColor: `${secondary}22` }}><strong className="block text-lg">24h</strong><small className="text-[10px] uppercase opacity-60">Entrega</small></span><span className="rounded-xl px-4 py-3 text-center" style={{ backgroundColor: `${secondary}22` }}><strong className="block text-lg">100%</strong><small className="text-[10px] uppercase opacity-60">Seguro</small></span></div>}
          <div className="pointer-events-none absolute -bottom-16 -right-10 hidden h-64 w-64 rounded-full border-[24px] opacity-20 sm:block" style={{ borderColor: accent }} />
        </div>

        {isBoutique && (
          <div className="mb-8 grid gap-4 border-y py-5 sm:grid-cols-3" style={{ borderColor: `${accent}35` }}>
            <div><p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">Curaduría</p><p className="mt-1 text-sm font-bold">Piezas seleccionadas</p></div>
            <div><p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">Ritmo</p><p className="mt-1 text-sm font-bold">Compra sin prisa</p></div>
            <div><p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">Atención</p><p className="mt-1 text-sm font-bold">Cuidado en cada detalle</p></div>
          </div>
        )}
        {isStudio && (
          <div className="mb-8 grid gap-4 rounded-3xl border p-5 sm:grid-cols-[1fr_auto] sm:items-center" style={{ borderColor: `${accent}35`, backgroundColor: secondary }}>
            <div><p className="text-[10px] font-black uppercase tracking-[0.25em]" style={{ color: accent }}>Studio journal</p><p className="mt-2 text-lg font-black">Explora la historia detrás de nuestra selección.</p></div>
            <button type="button" className="rounded-full px-5 py-3 text-xs font-black text-white" style={{ backgroundColor: accent }}>Ver destacados</button>
          </div>
        )}
        {isCommerce && (
          <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] p-3 text-xs font-bold">
            <span className="mr-2 opacity-60">Compra rápida:</span><span className="rounded-lg px-3 py-2" style={{ backgroundColor: `${secondary}22` }}>Stock disponible</span><span className="rounded-lg px-3 py-2" style={{ backgroundColor: `${secondary}22` }}>Entrega express</span><span className="rounded-lg px-3 py-2" style={{ backgroundColor: `${secondary}22` }}>Pago protegido</span>
          </div>
        )}

        <div id="catalogo" className={`mb-7 flex flex-col gap-4 ${isBoutique ? "lg:grid lg:grid-cols-[0.7fr_1.3fr] lg:items-center" : "lg:flex-row lg:items-center lg:justify-between"}`}>
          <div className={`flex min-h-12 w-full min-w-0 items-center gap-3 rounded-2xl border px-4 ${cardClass} lg:flex-1`} style={{ borderColor: `${accent}33` }}>
            <Icon name="search" className="h-4 w-4 shrink-0 opacity-50" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:opacity-45" placeholder="Buscar productos..." />
            {search && <button type="button" onClick={() => setSearch("")} className="text-xs font-bold opacity-50 hover:opacity-100">Limpiar</button>}
          </div>
          <nav className="flex max-w-full gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:justify-end lg:overflow-visible" aria-label="Categorías de productos">
            <button type="button" onClick={() => setCategory("all")} className="whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-black transition-colors" style={category === "all" ? { backgroundColor: accent, color: "white" } : { backgroundColor: `${accent}12`, color: accent }}>Todos</button>
            {categories.map((item) => <button type="button" key={item.id} onClick={() => setCategory(item.id)} className="whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-black transition-colors" style={category === item.id ? { backgroundColor: accent, color: "white" } : { backgroundColor: `${accent}12`, color: accent }}>{item.name}</button>)}
          </nav>
        </div>

        {success && <div className="mb-6 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{success}</div>}
        <div className={`mb-5 flex items-end justify-between gap-4 ${isBoutique ? "border-b pb-4" : ""}`} style={isBoutique ? { borderColor: `${accent}35` } : undefined}>
          <div><p className="text-[10px] font-black uppercase tracking-[0.25em] opacity-50">{isCommerce ? "Inventario" : isStudio ? "The edit" : isBoutique ? "La colección" : "Catálogo"}</p><h3 className={`${isStudio ? "text-3xl" : "text-2xl"} font-black tracking-tight`}>{isCommerce ? "Compra por categoría" : isStudio ? "Objetos para destacar" : isBoutique ? "Elegidos para ti" : "Productos destacados"}</h3></div>
          <span className="text-xs font-bold opacity-50">{filteredProducts.length} resultados</span>
        </div>
        {filteredProducts.length === 0 ? <div className={`rounded-2xl border border-dashed p-12 text-center text-sm opacity-70 ${cardClass}`}>No encontramos productos con esos filtros.</div> : <div className={productGridClass}>{filteredProducts.map((product) => <article key={product.id} className={`group flex min-h-[24rem] flex-col overflow-hidden border shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${cardClass} ${isStudio ? "rounded-3xl" : isCommerce ? "rounded-xl" : "rounded-2xl"}`}><div className="relative flex aspect-[4/3] shrink-0 items-end overflow-hidden p-4" style={{ background: `linear-gradient(135deg, ${accent}2b, ${secondary})` }}><div className="absolute inset-0 flex items-center justify-center"><span className="select-none text-7xl font-black tracking-[-0.08em] opacity-10">{product.name.slice(0, 1).toUpperCase()}</span></div><div className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/75 text-slate-700 shadow-sm backdrop-blur"><Icon name="bag" /></div><span className="relative rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-700">{product.category?.name || "Producto"}</span></div><div className="flex flex-1 flex-col p-5"><h3 className="line-clamp-2 min-h-12 font-bold leading-6">{product.name}</h3>{product.description && <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 opacity-60">{product.description}</p>}<div className="mt-auto flex items-center justify-between gap-3 pt-5"><span className="text-lg font-black" style={{ color: accent }}>{formatPrice(product.price, product.currency)}</span><button type="button" onClick={() => addToCart(product)} disabled={product.stock_quantity < 1} className="rounded-full px-4 py-2.5 text-xs font-black text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40" style={{ backgroundColor: accent }}>{product.stock_quantity > 0 ? "Agregar" : "Agotado"}</button></div></div></article>)}</div>}
      </section>

      {cartOpen && <div className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm" onClick={() => setCartOpen(false)}><aside onClick={(event) => event.stopPropagation()} className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white p-5 text-slate-950 shadow-2xl sm:p-7"><div className="flex items-center justify-between border-b pb-5"><div><p className="text-[10px] font-black uppercase tracking-[0.25em]" style={{ color: accent }}>Resumen</p><h2 className="mt-1 text-2xl font-black">Tu carrito</h2></div><button type="button" onClick={() => setCartOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100" aria-label="Cerrar carrito"><Icon name="close" /></button></div>{cart.length === 0 ? <p className="mt-12 text-center text-sm opacity-60">Tu carrito está vacío.</p> : <><div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-6">{cart.map((line) => <div key={line.product.id} className="flex items-center gap-3 border-b pb-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: secondary, color: accent }}><Icon name="bag" /></div><div className="min-w-0 flex-1"><p className="truncate font-bold">{line.product.name}</p><p className="mt-1 text-sm opacity-60">{formatPrice(line.product.price, line.product.currency)}</p></div><div className="flex items-center gap-1"><button type="button" onClick={() => updateQuantity(line.product.id, line.quantity - 1)} className="flex h-8 w-8 items-center justify-center rounded-full border" aria-label="Disminuir cantidad"><Icon name="minus" className="h-3.5 w-3.5" /></button><span className="w-6 text-center text-sm font-bold">{line.quantity}</span><button type="button" onClick={() => updateQuantity(line.product.id, line.quantity + 1)} className="flex h-8 w-8 items-center justify-center rounded-full border" aria-label="Aumentar cantidad"><Icon name="plus" className="h-3.5 w-3.5" /></button></div></div>)}</div><div className="border-t pt-5"><div className="flex items-center justify-between"><span className="font-bold">Total</span><strong className="text-xl" style={{ color: accent }}>{formatPrice(cartTotal, cart[0].product.currency)}</strong></div><button type="button" onClick={() => setCheckoutOpen(true)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-black text-white" style={{ backgroundColor: accent }}><Icon name="cart" className="h-4 w-4" />Finalizar pedido</button></div></>}</aside></div>}

      {checkoutOpen && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"><form onSubmit={submitOrder} className="my-4 w-full max-w-lg rounded-3xl bg-white p-5 text-slate-950 shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.25em]" style={{ color: accent }}>Último paso</p><h2 className="mt-1 text-2xl font-black">Datos de entrega</h2></div><button type="button" onClick={() => setCheckoutOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100" aria-label="Cerrar formulario"><Icon name="close" /></button></div>{error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}<div className="mt-6 grid gap-3"><input required value={customer.customerName} onChange={(event) => setCustomer({ ...customer, customerName: event.target.value })} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500" placeholder="Nombre completo" /><input type="email" value={customer.customerEmail} onChange={(event) => setCustomer({ ...customer, customerEmail: event.target.value })} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500" placeholder="Correo electrónico" /><input value={customer.customerPhone} onChange={(event) => setCustomer({ ...customer, customerPhone: event.target.value })} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500" placeholder="Teléfono" /><textarea value={customer.notes} onChange={(event) => setCustomer({ ...customer, notes: event.target.value })} className="min-h-24 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-500" placeholder="Notas del pedido" /></div><button disabled={submitting} type="submit" className="mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-black text-white disabled:opacity-50" style={{ backgroundColor: accent }}><Icon name="cart" className="h-4 w-4" />{submitting ? "Enviando..." : `Confirmar pedido · ${formatPrice(cartTotal, cart[0]?.product.currency)}`}</button></form></div>}
    </main>
  );
}
