"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Inter } from "next/font/google";
import { useRouter } from "next/navigation";
import { fetchProviders, createProvider, updateProvider, deleteProvider } from '@/services/providers';
import Toast from "@/components/ui/toast/Toast";
import ConfirmDialog from "@/components/ui/confirm-dialog/ConfirmDialog";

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
  Truck: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13"/>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
      <circle cx="5.5" cy="18" r="2.5"/>
      <circle cx="18.5" cy="18" r="2.5"/>
    </svg>
  ),
  User: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Mail: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
  AtSign: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M15 12a3 3 0 1 0-3 3" />
      <path d="M15 9v1" />
    </svg>
  ),
  Phone: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  ),
  Check: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  CheckCircle: ({ className = "w-6 h-6" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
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
  Building: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2"/>
      <line x1="9" y1="22" x2="9" y2="18"/>
      <line x1="15" y1="22" x2="15" y2="18"/>
      <line x1="8" y1="6" x2="16" y2="6"/>
      <line x1="8" y1="10" x2="16" y2="10"/>
      <line x1="8" y1="14" x2="12" y2="14"/>
    </svg>
  ),
  Calendar: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  Package: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  ),
  UserPlus: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="8.5" cy="7" r="4"/>
      <line x1="20" y1="8" x2="20" y2="14"/>
      <line x1="23" y1="11" x2="17" y2="11"/>
    </svg>
  ),
  UserCheck: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="8.5" cy="7" r="4"/>
      <polyline points="17 11 19 13 23 9"/>
    </svg>
  ),
  UserMinus: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="8.5" cy="7" r="4"/>
      <line x1="23" y1="11" x2="17" y2="11"/>
    </svg>
  ),
  Globe: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  ),
};

export default function ProvidersPage() {
  const router = useRouter();
  const [providers, setProviders] = useState<any[]>([]);
  const [meta, setMeta] = useState<{ total: number; page: number; limit: number; pages: number }>({ total: 0, page: 1, limit: 10, pages: 1 });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [rif, setRif] = useState('');
  const [address, setAddress] = useState('');
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });

  const itemsPerPageOptions = [5, 10, 20, 50, 100];

  // Función para manejar errores de autenticación
  const handleAuthError = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setMessage({ 
      type: 'error', 
      text: "Tu sesión ha expirado. Por favor, inicia sesión nuevamente." 
    });
    setTimeout(() => {
      router.push('/signin');
    }, 2000);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);
    void loadProviders(currentPage, itemsPerPage, searchTerm);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', newDark);
  };

  const loadProviders = async (page = 1, limit = itemsPerPage, q = '') => {
    setLoading(true);
    try {
      const res = await fetchProviders({ page, limit, q });

      if (res?.status === 401 || res?.error?.status === 401) {
        handleAuthError();
        return;
      }

      if (res.success) {
        const data = res.data || [];
        setProviders(data);
        setMeta(res.meta || { total: data.length, page, limit, pages: 1 });
        updateStatsFromMeta(res.meta, data);
      } else {
        setMessage({ type: 'error', text: res.message || 'No se pudieron cargar los proveedores.' });
      }
    } catch (error: any) {
      console.error('Error loading providers:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: "No se pudieron cargar los proveedores." });
    } finally {
      setLoading(false);
    }
  };

  const updateStatsFromMeta = (metaData: any, data: any[]) => {
    const total = metaData?.total ?? data.length;
    const active = data.filter(p => p.is_active !== false).length;
    const inactive = data.filter(p => p.is_active === false).length;
    setStats({ total, active, inactive });
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setRif('');
    setAddress('');
    setSelectedProviderId(null);
  };

  const openDrawer = (provider?: any) => {
    setDrawerOpen(true);
    setMessage(null);
    
    if (provider) {
      setSelectedProviderId(provider.id);
      setName(provider.name || '');
      setEmail(provider.email || '');
      setPhone(provider.phone || '');
      setRif(provider.rif || '');
      setAddress(provider.address || '');
    } else {
      resetForm();
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    resetForm();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      if (!name.trim()) {
        setMessage({ type: 'error', text: "El nombre es requerido." });
        setSubmitting(false);
        return;
      }

      const payload = { name, email, phone, rif, address };

      let response;
      if (selectedProviderId) {
        response = await updateProvider(selectedProviderId, payload);
        if (response?.status === 401 || response?.error?.status === 401) {
          handleAuthError();
          setSubmitting(false);
          return;
        }
        if (response.success) {
          setMessage({ type: 'success', text: "✅ Proveedor actualizado correctamente." });
          await loadProviders();
          setTimeout(closeDrawer, 1000);
        }
      } else {
        response = await createProvider(payload);
        if (response?.status === 401 || response?.error?.status === 401) {
          handleAuthError();
          setSubmitting(false);
          return;
        }
        if (response.success) {
          setMessage({ type: 'success', text: "Proveedor creado correctamente." });
          await loadProviders();
          setTimeout(closeDrawer, 1000);
        }
      }

      if (!response?.success) {
        setMessage({ type: 'error', text: response?.message || "Error al guardar el proveedor." });
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || "Error al guardar el proveedor." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (provider: any) => {
    openDrawer(provider);
  };

  const openDeleteConfirm = (provider: any) => {
    setDeleteTarget({ id: provider.id, name: provider.name || "Proveedor" });
    setConfirmDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setConfirmDeleteOpen(false);

    try {
      const response = await deleteProvider(deleteTarget.id);
      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }

      if (response.success) {
        const updatedProviders = providers.filter((p) => p.id !== deleteTarget.id);
        setProviders(updatedProviders);
        updateStatsFromMeta(meta, updatedProviders);
        setMessage({ type: 'success', text: "Proveedor eliminado correctamente." });
        if (selectedProviderId === deleteTarget.id) {
          resetForm();
        }
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || "Error al eliminar el proveedor." });
    }
  };

  const handleToggleActive = async (providerId: string, current: boolean | undefined) => {
    try {
      const response = await updateProvider(providerId, { is_active: !current });
      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }
      if (response.success) {
        // update locally
        const updated = providers.map(p => p.id === providerId ? { ...p, is_active: !current } : p);
        setProviders(updated);
        updateStatsFromMeta(meta, updated);
        setMessage({ type: 'success', text: response.message || 'Estado actualizado' });
      }
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: 'No se pudo actualizar el estado' });
    }
  };

  // When search or page or itemsPerPage changes, reload from server
  useEffect(() => {
    const t = setTimeout(() => {
      void loadProviders(currentPage, itemsPerPage, searchTerm);
    }, 300);
    return () => clearTimeout(t);
  }, [currentPage, itemsPerPage, searchTerm]);

  const totalPages = Math.max(1, meta.pages || Math.ceil((meta.total || 0) / itemsPerPage));
  const paginatedProviders = providers;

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

  const getStatusBadge = (isActive: boolean | undefined) => {
    if (isActive === false) {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Inactivo</span>;
    }
    return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Activo</span>;
  };

  return (
    <div className={`${inter.className} space-y-6 transition-colors duration-300 p-6`}>
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-orange-500/10 via-white to-orange-500/5 dark:from-orange-500/20 dark:via-gray-800 dark:to-orange-500/10 rounded-2xl p-6 border border-orange-100/50 dark:border-gray-700 transition-colors duration-300"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400 font-semibold">
              <Icons.Truck className="w-5 h-5" />
              <span>Gestión de proveedores</span>
            </div>
            <h1 className="mt-1 text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">Proveedores</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Administra tus proveedores y contactos comerciales.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            
            <button
              onClick={() => openDrawer()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-semibold text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 dark:shadow-orange-500/10 transition-all"
            >
              <Icons.UserPlus className="w-4 h-4" />
              Nuevo proveedor
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-4"
      >
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Proveedores</p>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Icons.Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Activos</p>
              <p className="text-2xl font-extrabold text-green-600 dark:text-green-400">{stats.active}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Icons.UserCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Inactivos</p>
              <p className="text-2xl font-extrabold text-red-600 dark:text-red-400">{stats.inactive}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Icons.UserMinus className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>
      </motion.div>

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

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title={`Eliminar proveedor`}
        description={`¿Estás seguro de que deseas eliminar ${deleteTarget?.name || 'este proveedor'}? Esta acción no se puede deshacer.`}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      {/* Listado de proveedores */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm transition-colors duration-300"
      >
        {/* Buscador y controles */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm w-full">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Buscar proveedores (nombre, email, teléfono)..."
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
              {meta.total} proveedores
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            <div className="animate-pulse">Cargando proveedores...</div>
          </div>
        ) : providers.length === 0 ? (
          <div className="p-12 text-center">
            <Icons.Truck className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm ? "No se encontraron proveedores" : "No hay proveedores registrados"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => openDrawer()}
                className="mt-3 text-orange-500 dark:text-orange-400 font-semibold hover:text-orange-600 dark:hover:text-orange-300"
              >
                Crear tu primer proveedor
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
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Proveedor</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden md:table-cell">Email</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">Teléfono</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden sm:table-cell">Estado</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">RIF</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden xl:table-cell">Dirección</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden xl:table-cell">Fecha</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {paginatedProviders.map((provider) => (
                    <motion.tr
                      key={provider.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-orange-50/30 dark:hover:bg-orange-900/10 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {provider.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{provider.name}</p>
                            <div className="flex flex-wrap gap-1 mt-1 md:hidden">
                              <span className="text-xs text-gray-500 dark:text-gray-400">{provider.email}</span>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1 md:hidden">
                              <span className="text-xs text-gray-500 dark:text-gray-400">{provider.phone}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden md:table-cell">
                        <div className="flex items-center gap-1.5">
                          <Icons.Mail className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                          {provider.email}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5">
                          <Icons.Phone className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                          {provider.phone || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center hidden sm:table-cell">
                        <label className="inline-flex items-center gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={provider.is_active !== false}
                            onChange={() => handleToggleActive(provider.id, provider.is_active)}
                            className="sr-only"
                          />
                          <span className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 ${provider.is_active ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${provider.is_active ? 'translate-x-5' : 'translate-x-1'}`} />
                          </span>
                          <span className={`text-xs font-semibold ${provider.is_active ? 'text-green-700 dark:text-green-300' : 'text-gray-500 dark:text-gray-400'}`}>
                            {provider.is_active ? 'Activo' : 'Inactivo'}
                          </span>
                        </label>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden lg:table-cell">
                        {provider.rif || '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden xl:table-cell">
                        {provider.address ? provider.address.substring(0,60) + (provider.address.length>60? '...':'') : '-'}
                      </td>
                      <td className="px-4 py-3 text-center hidden xl:table-cell">
                        <div className="flex items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                          <Icons.Calendar className="w-3 h-3" />
                          {(provider.created_at || provider.createdAt) ? new Date(provider.created_at || provider.createdAt).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                          }) : '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleEdit(provider)}
                            className="p-2 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 text-gray-400 dark:text-gray-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                            title="Editar"
                          >
                            <Icons.Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(provider)}
                            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            title="Eliminar"
                          >
                            <Icons.Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400 order-2 sm:order-1">
                    Mostrando {(meta.page - 1) * meta.limit + 1} - {Math.min(meta.page * meta.limit, meta.total)} de {meta.total}
                    <span className="hidden sm:inline"> proveedores</span>
                  </p>
                  {renderPagination()}
                </div>
            )}
          </>
        )}
      </motion.div>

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
                {selectedProviderId ? (
                  <Icons.UserCheck className="w-5 h-5 text-white" />
                ) : (
                  <Icons.UserPlus className="w-5 h-5 text-white" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-orange-500 dark:text-orange-400 uppercase tracking-wider">
                  Proveedor
                </p>
                <h2 className="text-xl font-extrabold text-gray-900 dark:text-white leading-tight">
                  {selectedProviderId ? "Editar proveedor" : "Crear proveedor"}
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
                  <span className="flex items-center gap-2">
                    <Icons.Building className="w-4 h-4" />
                    Nombre del proveedor <span className="text-red-500">*</span>
                  </span>
                </label>
                <input 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  placeholder="Proveedor Ejemplo S.A."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  <span className="flex items-center gap-2">
                    <Icons.Mail className="w-4 h-4" />
                    Email
                  </span>
                </label>
                <input 
                  type="email"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  placeholder="proveedor@correo.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  <span className="flex items-center gap-2">
                    <Icons.Phone className="w-4 h-4" />
                    Teléfono
                  </span>
                </label>
                <input 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  placeholder="+34 123 456 789"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  <span className="flex items-center gap-2">
                    <Icons.AtSign className="w-4 h-4" />
                    RIF / Identificación
                  </span>
                </label>
                <input
                  value={rif}
                  onChange={(e) => setRif(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  placeholder="J-12345678-9"
                />
              </div>


              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  <span className="flex items-center gap-2">
                    <Icons.Building className="w-4 h-4" />
                    Dirección
                  </span>
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  placeholder="Dirección completa"
                  rows={3}
                />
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
                    selectedProviderId ? "Actualizar proveedor" : "Crear proveedor"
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