"use client";

import React, { useEffect, useState } from "react";
import { createStore, deleteStore, fetchStoreTemplates, fetchStores, updateStore, type Store, type StoreTemplate } from "@/services/tenant";
import { motion, AnimatePresence } from "framer-motion";
import { Inter } from "next/font/google";
import Toast from "@/components/ui/toast/Toast";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"] });

// ==================== ICONOS SVG ====================
const Icons = {
  Plus: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  X: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Edit: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  ),
  Trash: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    </svg>
  ),
  Store: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  ExternalLink: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3h7v7" />
      <path d="M10 14 21 3" />
      <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
    </svg>
  ),
  Check: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  AlertCircle: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  Search: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  Loader: ({ className = "w-5 h-5" }) => (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
  ),
  ChevronLeft: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  ),
  ChevronRight: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  ),
  ChevronDoubleLeft: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="11 17 6 12 11 7"/>
      <polyline points="18 17 13 12 18 7"/>
    </svg>
  ),
  ChevronDoubleRight: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="13 17 18 12 13 7"/>
      <polyline points="6 17 11 12 6 7"/>
    </svg>
  ),
  Sun: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/>
      <line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  ),
  Moon: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  ),
};

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [templateKey, setTemplateKey] = useState("minimal");
  const [primaryColor, setPrimaryColor] = useState("#f97316");
  const [secondaryColor, setSecondaryColor] = useState("#fff7ed");
  const [backgroundColor, setBackgroundColor] = useState("#fffaf5");
  const [heroBackgroundColor, setHeroBackgroundColor] = useState("#0f766e");
  const [heroTextColor, setHeroTextColor] = useState("#ffffff");
  const [heroAccentColor, setHeroAccentColor] = useState("#fbbf24");
  const [templates, setTemplates] = useState<StoreTemplate[]>([]);
  const [plan, setPlan] = useState<string>();
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const itemsPerPageOptions = [5, 10, 20, 50, 100];

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);
    void Promise.all([loadStores(), loadTemplates()]);
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', newDark);
  };

  const loadStores = async () => {
    setLoading(true);
    try {
      const result = await fetchStores();
      setStores(result.data?.stores || []);
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: "No se pudieron cargar las tiendas." });
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const result = await fetchStoreTemplates();
      setTemplates(result.templates);
      setPlan(result.plan);
      if (result.templates.length && !result.templates.some((template) => template.key === templateKey)) {
        setTemplateKey(result.templates[0].key);
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: "No se pudieron cargar las plantillas." });
    }
  };

  const resetForm = () => {
    setName("");
    setSlug("");
    setTemplateKey("minimal");
    setPrimaryColor("#f97316");
    setSecondaryColor("#fff7ed");
    setBackgroundColor("#fffaf5");
    setHeroBackgroundColor("#0f766e");
    setHeroTextColor("#ffffff");
    setHeroAccentColor("#fbbf24");
    setSelectedStoreId(null);
    setMessage(null);
  };

  const openDrawer = (store?: Store) => {
    setDrawerOpen(true);
    setMessage(null);
    
    if (store) {
      setSelectedStoreId(store.id);
      setName(store.name || "");
      setSlug(store.slug || "");
      setTemplateKey(store.templateKey || store.template_key || "minimal");
      setPrimaryColor(String(store.theme?.primary || store.theme?.accent || "#f97316"));
      setSecondaryColor(String(store.theme?.secondary || "#fff7ed"));
      setBackgroundColor(String(store.theme?.background || "#fffaf5"));
      const hero = store.theme?.hero as { background?: string; text?: string; accent?: string } | undefined;
      setHeroBackgroundColor(hero?.background || "#0f766e");
      setHeroTextColor(hero?.text || "#ffffff");
      setHeroAccentColor(hero?.accent || "#fbbf24");
    } else {
      resetForm();
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    resetForm();
    setMessage(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      if (selectedStoreId) {
        const response = await updateStore(selectedStoreId, { name, slug, template_key: templateKey, theme: { primary: primaryColor, secondary: secondaryColor, background: backgroundColor, accent: primaryColor, hero: { background: heroBackgroundColor, text: heroTextColor, accent: heroAccentColor } } });
        const updatedStore = response.data?.store;
        if (response.success && updatedStore) {
          setStores((prev) => prev.map((store) => (store.id === selectedStoreId ? updatedStore : store)));
          setMessage({ type: 'success', text: "Tienda actualizada correctamente." });
          await loadStores();
          setTimeout(closeDrawer, 1000);
        }
      } else {
        const response = await createStore({ name, slug, templateKey, theme: { primary: primaryColor, secondary: secondaryColor, background: backgroundColor, accent: primaryColor, hero: { background: heroBackgroundColor, text: heroTextColor, accent: heroAccentColor } } });
        const createdStore = response.data?.store;
        if (response.success && createdStore) {
          setStores((prev) => [...prev, createdStore]);
          setMessage({ type: 'success', text: "Tienda creada correctamente." });
          await loadStores();
          setTimeout(closeDrawer, 1000);
        }
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: "Error al guardar la tienda." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (store: Store) => {
    openDrawer(store);
  };

  const handleToggleActive = async (store: Store) => {
    const nextActive = store.is_active === false;
    try {
      const response = await updateStore(store.id, { is_active: nextActive });
      if (!response.success) {
        throw new Error(response.message || "No se pudo actualizar el estado de la tienda.");
      }
      setStores((current) => current.map((item) => item.id === store.id ? { ...item, is_active: nextActive } : item));
      setMessage({ type: 'success', text: nextActive ? "Tienda habilitada correctamente." : "Tienda deshabilitada correctamente." });
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : "No se pudo actualizar el estado de la tienda." });
    }
  };

  const handleDelete = async (storeId: string) => {
    if (!confirm("¿Eliminar esta tienda? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      const response = await deleteStore(storeId);
      if (response.success) {
        setStores((prev) => prev.filter((store) => store.id !== storeId));
        setMessage({ type: 'success', text: "Tienda eliminada correctamente." });
        if (selectedStoreId === storeId) {
          resetForm();
        }
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: "Error al eliminar la tienda." });
    }
  };

  // Filtrar tiendas
  const filteredStores = stores.filter(store => 
    store.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.slug?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Paginación
  const totalPages = Math.ceil(filteredStores.length / itemsPerPage);
  const paginatedStores = filteredStores.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    setIsPageLoading(true);
    setCurrentPage(page);
    setTimeout(() => setIsPageLoading(false), 300);
  };

  // Renderizar paginación
  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pages: (number | string)[] = [];
      const maxVisible = 5;
      
      if (totalPages <= maxVisible) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        if (currentPage <= 3) {
          for (let i = 1; i <= 4; i++) pages.push(i);
          pages.push('...');
          pages.push(totalPages);
        } else if (currentPage >= totalPages - 2) {
          pages.push(1);
          pages.push('...');
          for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
        } else {
          pages.push(1);
          pages.push('...');
          for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
          pages.push('...');
          pages.push(totalPages);
        }
      }
      return pages;
    };

    return (
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={() => handlePageChange(1)}
          disabled={currentPage === 1 || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Icons.ChevronDoubleLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1 || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Icons.ChevronLeft className="w-4 h-4" />
        </button>
        
        <div className="flex gap-0.5 sm:gap-1">
          {getPageNumbers().map((page, index) => (
            <React.Fragment key={index}>
              {page === '...' ? (
                <span className="px-1 sm:px-2 text-gray-400 dark:text-gray-500 select-none">…</span>
              ) : (
                <button
                  onClick={() => handlePageChange(Number(page))}
                  disabled={isPageLoading}
                  className={`min-w-[32px] sm:min-w-[40px] px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-sm font-medium transition-all ${
                    currentPage === page
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {page}
                </button>
              )}
            </React.Fragment>
          ))}
        </div>

        <button
          onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Icons.ChevronRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => handlePageChange(totalPages)}
          disabled={currentPage === totalPages || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Icons.ChevronDoubleRight className="w-4 h-4" />
        </button>
      </div>
    );
  };

  return (
    <div className={`${inter.className} space-y-6 transition-colors duration-300`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500/10 via-white to-orange-500/5 dark:from-orange-500/20 dark:via-gray-800 dark:to-orange-500/10 rounded-2xl p-6 border border-orange-100/50 dark:border-gray-700 transition-colors duration-300">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400 font-semibold">
              <Icons.Store className="w-5 h-5" />
              <span>Gestión de tiendas</span>
            </div>
            <h1 className="mt-1 text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">Tiendas</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Crea, actualiza y elimina tiendas de tu tenant.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            
            <button
              onClick={() => openDrawer()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-semibold text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 dark:shadow-orange-500/10 transition-all"
            >
              <Icons.Plus className="w-4 h-4" />
              Nueva tienda
            </button>
          </div>
        </div>
      </div>

      {/* Mensajes */}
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

      {/* Listado de tiendas */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm transition-colors duration-300">
        {/* Buscador y controles */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm w-full">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Buscar tiendas (nombre o slug)..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Mostrar:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-sm bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
              >
                {itemsPerPageOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
              {filteredStores.length} tiendas
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            <div className="animate-pulse">Cargando tiendas...</div>
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="p-12 text-center">
            <Icons.Store className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm ? "No se encontraron tiendas" : "No hay tiendas registradas"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => openDrawer()}
                className="mt-3 text-orange-500 dark:text-orange-400 font-semibold hover:text-orange-600 dark:hover:text-orange-300"
              >
                Crear tu primera tienda
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto relative">
              {isPageLoading && (
                <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex items-center justify-center backdrop-blur-sm z-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent"></div>
                </div>
              )}
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left dark:border-gray-700 dark:bg-gray-700/30">
                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Tienda</th>
                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">URL personalizada</th>
                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Plantilla</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-600 dark:text-gray-300">Estado</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {paginatedStores.map((store) => {
                    const isActive = store.is_active !== false;
                    const templateTitle = templates.find((template) => template.key === (store.templateKey || store.template_key))?.title || store.templateKey || store.template_key || 'Minimal';
                    return (
                      <motion.tr key={store.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="transition-colors hover:bg-orange-50/30 dark:hover:bg-orange-900/10">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30"><Icons.Store className="h-5 w-5 text-orange-600 dark:text-orange-400" /></div>
                            <div><p className="font-semibold text-gray-900 dark:text-white">{store.name}</p><p className="mt-1 text-xs text-gray-400">ID: {store.id}</p></div>
                          </div>
                        </td>
                        <td className="px-4 py-4"><a href={`/tienda/${store.slug}`} target="_blank" rel="noreferrer" className="font-mono text-sm text-orange-600 hover:underline dark:text-orange-400">/tienda/{store.slug}</a></td>
                        <td className="px-4 py-4"><span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">{templateTitle}</span></td>
                        <td className="px-4 py-4 text-center">
                          <label className="inline-flex cursor-pointer items-center gap-2" title={isActive ? 'Desactivar tienda' : 'Activar tienda'}>
                            <input type="checkbox" className="sr-only" checked={isActive} onChange={() => handleToggleActive(store)} />
                            <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isActive ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}><span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${isActive ? 'translate-x-5' : 'translate-x-1'}`} /></span>
                            <span className={`text-xs font-semibold ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>{isActive ? 'Activa' : 'Inactiva'}</span>
                          </label>
                        </td>
                        <td className="px-4 py-4"><div className="flex justify-end gap-1.5">
                          <a href={`/tienda/${store.slug}`} target="_blank" rel="noreferrer" title="Abrir tienda online" aria-label={`Abrir ${store.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-200 text-orange-600 hover:bg-orange-50 dark:border-orange-800/50 dark:text-orange-400 dark:hover:bg-orange-900/20"><Icons.ExternalLink className="h-4 w-4" /></a>
                          <button type="button" onClick={() => handleEdit(store)} title="Editar tienda" aria-label={`Editar ${store.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"><Icons.Edit className="h-4 w-4" /></button>
                          <button type="button" onClick={() => handleDelete(store.id)} title="Eliminar tienda" aria-label={`Eliminar ${store.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800/50 dark:text-red-400 dark:hover:bg-red-900/20"><Icons.Trash className="h-4 w-4" /></button>
                        </div></td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-sm text-gray-500 dark:text-gray-400 order-2 sm:order-1">
                  Mostrando {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredStores.length)} de {filteredStores.length}
                  <span className="hidden sm:inline"> tiendas</span>
                </p>
                {renderPagination()}
              </div>
            )}
          </>
        )}
      </div>

      {/* ==================== DRAWER ==================== */}
      <div className={`fixed inset-0 z-50 transition-all ${drawerOpen ? "block" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
        <div 
          className={`absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm transition-opacity ${drawerOpen ? "opacity-100" : "opacity-0"}`} 
          onClick={closeDrawer}
        />
        <aside className={`absolute right-0 top-0 h-full w-full max-w-md transform bg-white dark:bg-gray-800 shadow-2xl transition-transform overflow-hidden flex flex-col ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}>
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-orange-50/50 to-white dark:from-orange-900/10 dark:to-gray-800 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Icons.Store className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-orange-500 dark:text-orange-400 uppercase tracking-wider">
                  Tienda
                </p>
                <h2 className="text-xl font-extrabold text-gray-900 dark:text-white leading-tight">
                  {selectedStoreId ? "Editar tienda" : "Crear tienda"}
                </h2>
              </div>
            </div>
            <button
              onClick={closeDrawer}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <Icons.X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Nombre <span className="text-red-500">*</span>
                </label>
                <input 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  placeholder="Mi Tienda"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Slug <span className="text-red-500">*</span>
                </label>
                <input 
                  value={slug} 
                  onChange={(e) => setSlug(e.target.value)} 
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  placeholder="mi-tienda"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Plantilla de tienda</label>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Plan: {plan || 'actual'}</span>
                </div>
                <div className="grid gap-2">
                  {templates.map((template) => (
                    <button
                      key={template.key}
                      type="button"
                      onClick={() => setTemplateKey(template.key)}
                      className={`text-left rounded-xl border p-3 transition-colors ${templateKey === template.key ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-gray-200 dark:border-gray-600 hover:border-orange-300'}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-semibold text-gray-900 dark:text-white">{template.title}</span>
                        {template.premium && <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">Premium</span>}
                      </div>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{template.description}</p>
                    </button>
                  ))}
                </div>
                {!templates.some((template) => template.premium) && (
                  <p className="mt-2 text-xs text-violet-600 dark:text-violet-400">Actualiza al plan Avanzado para desbloquear plantillas premium.</p>
                )}
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-700/30">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Identidad visual</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Personaliza botones, detalles y fondo de tu tienda.</p>
                  </div>
                  <div className="flex -space-x-2">
                    <span className="h-7 w-7 rounded-full border-2 border-white dark:border-gray-800" style={{ backgroundColor: primaryColor }} />
                    <span className="h-7 w-7 rounded-full border-2 border-white dark:border-gray-800" style={{ backgroundColor: secondaryColor }} />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-800">
                    <input type="color" value={primaryColor} onChange={(event) => setPrimaryColor(event.target.value)} className="h-9 w-9 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
                    <span><span className="block text-xs font-bold text-gray-700 dark:text-gray-200">Primario</span><span className="text-[11px] uppercase text-gray-400">{primaryColor}</span></span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-800">
                    <input type="color" value={secondaryColor} onChange={(event) => setSecondaryColor(event.target.value)} className="h-9 w-9 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
                    <span><span className="block text-xs font-bold text-gray-700 dark:text-gray-200">Secundario</span><span className="text-[11px] uppercase text-gray-400">{secondaryColor}</span></span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-800">
                    <input type="color" value={backgroundColor} onChange={(event) => setBackgroundColor(event.target.value)} className="h-9 w-9 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
                    <span><span className="block text-xs font-bold text-gray-700 dark:text-gray-200">Fondo</span><span className="text-[11px] uppercase text-gray-400">{backgroundColor}</span></span>
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-700/30">
                <div className="mb-3">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Contraste del hero</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Configura el fondo, texto y acento de la portada principal.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-800">
                    <input type="color" value={heroBackgroundColor} onChange={(event) => setHeroBackgroundColor(event.target.value)} className="h-9 w-9 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
                    <span><span className="block text-xs font-bold text-gray-700 dark:text-gray-200">Fondo hero</span><span className="text-[11px] uppercase text-gray-400">{heroBackgroundColor}</span></span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-800">
                    <input type="color" value={heroTextColor} onChange={(event) => setHeroTextColor(event.target.value)} className="h-9 w-9 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
                    <span><span className="block text-xs font-bold text-gray-700 dark:text-gray-200">Texto hero</span><span className="text-[11px] uppercase text-gray-400">{heroTextColor}</span></span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-800">
                    <input type="color" value={heroAccentColor} onChange={(event) => setHeroAccentColor(event.target.value)} className="h-9 w-9 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
                    <span><span className="block text-xs font-bold text-gray-700 dark:text-gray-200">Acento hero</span><span className="text-[11px] uppercase text-gray-400">{heroAccentColor}</span></span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-semibold text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 dark:shadow-orange-500/10 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <Icons.Loader className="w-4 h-4" />
                      Guardando...
                    </span>
                  ) : (
                    selectedStoreId ? "Actualizar tienda" : "Crear tienda"
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="px-6 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}