"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Inter } from "next/font/google";
import { useRouter } from "next/navigation";
import {
  createPayable,
  createReceivable,
  deletePayable,
  deleteReceivable,
  fetchPayables,
  fetchReceivables,
  fetchReconciliation,
  updatePayable,
  updateReceivable,
} from "@/services/accounting";
import { fetchCustomers } from "@/services/customers";
import { fetchProviders } from "@/services/providers";
import { fetchMyTenant } from "@/services/tenant";
import { fetchExchangeRates } from "@/services/exchange";
import Toast from "@/components/ui/toast/Toast";
import ConfirmDialog from "@/components/ui/confirm-dialog/ConfirmDialog";
import { pdf } from '@react-pdf/renderer';
import { DocumentPDF } from "./components/pdf/DocumentPDF";
import dynamic from 'next/dynamic';

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"] });

// ==================== ICONOS SVG ====================
const Icons = {
  Plus: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  X: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Edit: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Eye: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Trash: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Receivable: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M12 22v-4M4 12H2M22 12h-2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Payable: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M12 22v-4M4 12H2M22 12h-2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2" />
      <path d="M8 12h8" />
    </svg>
  ),
  Balance: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Search: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Loader: ({ className = "w-5 h-5" }) => (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  ),
  ChevronLeft: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  ChevronRight: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  ChevronDoubleLeft: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="11 17 6 12 11 7" />
      <polyline points="18 17 13 12 18 7" />
    </svg>
  ),
  ChevronDoubleRight: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="13 17 18 12 13 7" />
      <polyline points="6 17 11 12 6 7" />
    </svg>
  ),
  Sun: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  ),
  Moon: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  ),
  Calendar: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Document: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  Money: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  ),
  CreditCard: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  ),
};

type TabKey = "receivables" | "payables" | "reconciliation";
type MessageState = { type: "success" | "error"; text: string } | null;

const emptyForm = {
  document_number: "",
  control_number: "",
  customer_id: "",
  provider_id: "",
  document_type: "invoice",
  currency: "USD",
  subtotal: "",
  tax_amount: "",
  total_amount: "",
  retention_islr: "",
  retention_iva: "",
  igtf_amount: "",
  total_retentions: "",
  paid_amount: "",
  balance_due: "",
  issue_date: new Date().toISOString().slice(0, 10),
  due_date: new Date().toISOString().slice(0, 10),
  credit_days: "30",
  status: "pending",
  priority: "high",
  purchase_order_number: "",
  approvals: "",
  notes: "",
  items: [],
};

export default function FinanzasPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("receivables");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [receivables, setReceivables] = useState<any[]>([]);
  const [payables, setPayables] = useState<any[]>([]);
  const [reconciliation, setReconciliation] = useState<any>(null);
  const [displayCurrency, setDisplayCurrency] = useState<"USD" | "VES" | "EUR">("USD");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<MessageState>(null);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<any>(emptyForm);
  const [customers, setCustomers] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [tenant, setTenant] = useState<any>(null);
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});
  const [entitySearch, setEntitySearch] = useState("");
  const [entityDropdownOpen, setEntityDropdownOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [meta, setMeta] = useState<{ total: number; page: number; limit: number; pages: number }>({ 
    total: 0, 
    page: 1, 
    limit: 10, 
    pages: 1 
  });
  const [stats, setStats] = useState({ 
    totalReceivables: 0, 
    totalPayables: 0, 
    netWorkingCapital: 0 
  });

  // Estados para modal de pago
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);

  const itemsPerPageOptions = [5, 10, 20, 50, 100];

  // Datos para gráficos de conciliación
  const agingReceivablesLabels = useMemo(() => Object.keys(reconciliation?.agingReceivables || {}), [reconciliation]);
  const agingReceivablesValues = useMemo(() => agingReceivablesLabels.map(l => reconciliation?.agingReceivables?.[l] || 0), [reconciliation, agingReceivablesLabels]);
  const agingPayablesLabels = useMemo(() => Object.keys(reconciliation?.agingPayables || {}), [reconciliation]);
  const agingPayablesValues = useMemo(() => agingPayablesLabels.map(l => reconciliation?.agingPayables?.[l] || 0), [reconciliation, agingPayablesLabels]);
  
  const totalReceivables = useMemo(() => agingReceivablesValues.reduce((a, b) => a + b, 0), [agingReceivablesValues]);
  const totalPayables = useMemo(() => agingPayablesValues.reduce((a, b) => a + b, 0), [agingPayablesValues]);
  
  const collectionProgress = useMemo(() => {
    const total = Number(reconciliation?.receivablesTotal || 0);
    const inflow = Number(reconciliation?.expectedCashInflow || 0);
    return total > 0 ? Math.min(100, Math.round((inflow / total) * 100)) : 0;
  }, [reconciliation]);

  const paymentProgress = useMemo(() => {
    const total = Number(reconciliation?.payablesTotal || 0);
    const outflow = Number(reconciliation?.scheduledCashOutflow || 0);
    return total > 0 ? Math.min(100, Math.round((outflow / total) * 100)) : 0;
  }, [reconciliation]);

  // ==================== OBTENER MONEDA PREDOMINANTE ====================
  const getMainCurrency = () => {
    if (displayCurrency) {
      return displayCurrency;
    }

    // Si hay datos de conciliación con moneda definida
    if (reconciliation?.currency) {
      return normalizeCurrencyCode(reconciliation.currency);
    }
    
    // Si no, buscar en los registros de CxC y CxP
    const allItems = [...(receivables || []), ...(payables || [])];
    if (allItems.length > 0) {
      // Contar ocurrencias de cada moneda
      const currencyCount: Record<string, number> = {};
      allItems.forEach((item: any) => {
        const curr = normalizeCurrencyCode(item?.currency || 'VES');
        currencyCount[curr] = (currencyCount[curr] || 0) + 1;
      });
      
      // Encontrar la moneda más común
      let maxCount = 0;
      let mainCurrency = 'VES';
      Object.entries(currencyCount).forEach(([curr, count]) => {
        if (count > maxCount) {
          maxCount = count;
          mainCurrency = curr;
        }
      });
      return mainCurrency;
    }
    
    // Fallback a VES
    return 'VES';
  };

  // ==================== FUNCIONES DE FORMATO ====================
  const getCurrencySymbol = (currency: string) => {
    const symbols: Record<string, string> = {
      'USD': '$', 'EUR': '€', 'VES': 'Bs.', 'VEF': 'Bs.',
      'COP': 'COP$', 'MXN': 'MX$', 'ARS': 'AR$', 'CLP': 'CLP$',
      'PEN': 'S/', 'BRL': 'R$', 'GBP': '£', 'JPY': '¥',
    };
    return symbols[currency] || currency;
  };

  const formatCurrency = (value: number, currencyCode: string = 'VES', exchangeRate: number = 1) => {
    const numValue = Number(value) || 0;
    
    // Si es VES o VEF, mostrar con formato custom para evitar símbolos incorrectos de Intl
    if (currencyCode === 'VES' || currencyCode === 'VEF') {
      return `Bs. ${new Intl.NumberFormat("es-VE", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(numValue)}`;
    }

    const symbol = getCurrencySymbol(currencyCode);
    const formatted = new Intl.NumberFormat("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numValue);

    return `${symbol}${formatted}`;
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("es-VE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  const normalizeCurrencyCode = (currency?: string) => {
    if (!currency) return 'VES';
    const value = String(currency).trim().toUpperCase();
    if (value.includes('USD')) return 'USD';
    if (value.includes('EUR')) return 'EUR';
    if (value.includes('VES') || value.includes('VEF') || value.includes('BS') || value.includes('BOLIVAR')) return 'VES';
    if (value.includes('COP')) return 'COP';
    if (value.includes('MXN')) return 'MXN';
    if (value.includes('ARS')) return 'ARS';
    if (value.includes('CLP')) return 'CLP';
    if (value.includes('PEN')) return 'PEN';
    if (value.includes('BRL')) return 'BRL';
    if (value.includes('GBP')) return 'GBP';
    if (value.includes('JPY')) return 'JPY';
    return value;
  };

  const getRateToVes = (currency: string, itemExchangeRate?: number, rates: Record<string, number> = exchangeRates) => {
    const normalized = normalizeCurrencyCode(currency);
    if (normalized === 'VES' || normalized === 'VEF') return 1;
    if (itemExchangeRate && itemExchangeRate > 1) return itemExchangeRate;
    return Number(rates[normalized] || 1);
  };

  const convertAmount = (
    amount: number,
    fromCurrency: string,
    toCurrency: string,
    itemExchangeRate?: number,
    rates: Record<string, number> = exchangeRates
  ) => {
    const value = Number(amount) || 0;
    const from = normalizeCurrencyCode(fromCurrency);
    const to = normalizeCurrencyCode(toCurrency);

    if (from === to) return value;

    const amountInVes = from === 'VES' || from === 'VEF'
      ? value
      : value * getRateToVes(from, itemExchangeRate, rates);

    if (to === 'VES' || to === 'VEF') {
      return amountInVes;
    }

    const targetRate = Number(rates[to] || 1);
    if (!targetRate || targetRate === 0) {
      return amountInVes;
    }

    return amountInVes / targetRate;
  };

  const getMainCurrencyForLists = (receivablesList: any[], payablesList: any[]) => {
    const allItems = [...receivablesList, ...payablesList];
    if (allItems.length === 0) return 'VES';

    const currencyCount: Record<string, number> = {};
    allItems.forEach((item: any) => {
      const curr = normalizeCurrencyCode(item?.currency || 'VES');
      currencyCount[curr] = (currencyCount[curr] || 0) + 1;
    });

    let maxCount = 0;
    let mainCurrency = 'VES';
    Object.entries(currencyCount).forEach(([curr, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mainCurrency = curr;
      }
    });

    return mainCurrency;
  };

  const formatDate = (value?: string) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("es-VE", { 
      day: "2-digit", 
      month: "short", 
      year: "numeric" 
    });
  };

  // ==================== FUNCIONES DE AUTENTICACIÓN Y CARGA ====================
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

  const loadEntityLists = async () => {
    try {
      const [customersResult, providersResult] = await Promise.all([
        fetchCustomers({ page: 1, limit: 200 }),
        fetchProviders({ page: 1, limit: 200 }),
      ]);
      setCustomers(customersResult?.data || []);
      setProviders(providersResult?.data || []);
    } catch (error: any) {
      console.error(error);
    }
  };

  const loadTenant = async () => {
    try {
      const tenantResult = await fetchMyTenant();
      setTenant(tenantResult?.data?.tenant || null);
    } catch (error: any) {
      console.error(error);
    }
  };

  const loadExchangeRates = async (forceReload = false) => {
    try {
      if (!forceReload && Object.keys(exchangeRates).length > 0) {
        return exchangeRates;
      }
      const rates = await fetchExchangeRates();
      setExchangeRates(rates || {});
      return rates || {};
    } catch (error: any) {
      console.error('Error cargando tasas de cambio:', error);
      return exchangeRates || {};
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      await loadExchangeRates();
      const [receivablesResult, payablesResult] = await Promise.all([
        fetchReceivables({ page: currentPage, limit: itemsPerPage }),
        fetchPayables({ page: currentPage, limit: itemsPerPage }),
      ]);

      const receivablesData = receivablesResult?.data || [];
      const payablesData = payablesResult?.data || [];
      const reconciliationResult = await fetchReconciliation(undefined, displayCurrency);

      setReceivables(receivablesData);
      setPayables(payablesData);
      setReconciliation(reconciliationResult?.data || null);
      
      setMeta({
        total: receivablesResult?.meta?.total || receivablesData.length,
        page: receivablesResult?.meta?.page || currentPage,
        limit: receivablesResult?.meta?.limit || itemsPerPage,
        pages: receivablesResult?.meta?.pages || 1,
      });

      const report = reconciliationResult?.data;
      setStats({
        totalReceivables: Number(report?.receivablesTotal || 0),
        totalPayables: Number(report?.payablesTotal || 0),
        netWorkingCapital: Number(report?.netWorkingCapital || 0),
      });

    } catch (error: any) {
      console.error(error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: "error", text: "No fue posible cargar la información financiera." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolvedTheme = storedTheme === "dark" || (!storedTheme && prefersDark) ? "dark" : "light";
    setTheme(resolvedTheme);
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
    void Promise.all([loadData(), loadEntityLists(), loadTenant(), loadExchangeRates()]);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadData();
    }, 300);
    return () => clearTimeout(t);
  }, [currentPage, itemsPerPage, search, displayCurrency]);

  // ==================== FUNCIONES DE FORMULARIO ====================
  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setEntitySearch("");
    setEntityDropdownOpen(false);
  };

  const handleChange = (field: string, value: string) => {
    const numericFields = [
      "subtotal", "tax_amount", "total_amount",
      "paid_amount", "balance_due", "retention_islr", "retention_iva",
      "igtf_amount", "total_retentions", "credit_days",
    ];

    if (numericFields.includes(field)) {
      let cleaned = value.replace(/,/g, ".");
      cleaned = cleaned.replace(/[^0-9.]/g, "");
      const parts = cleaned.split(".");
      const formatted = parts.length > 2 
        ? parts[0] + "." + parts.slice(1).join("")
        : cleaned;
      setForm((current: any) => ({ ...current, [field]: formatted }));
      return;
    }
    setForm((current: any) => ({ ...current, [field]: value }));
  };

  const populateFormFromItem = (item: any) => {
    setEditingId(item.id);
    setForm({
      document_number: item.document_number || "",
      control_number: item.control_number || "",
      customer_id: item.customer_id || "",
      provider_id: item.provider_id || "",
      document_type: item.document_type || "invoice",
      currency: item.currency || "USD",
      subtotal: String(item.subtotal || 0),
      tax_amount: String(item.tax_amount || 0),
      total_amount: String(item.total_amount || item.balance_due || 0),
      retention_islr: String(item.retention_islr || 0),
      retention_iva: String(item.retention_iva || 0),
      igtf_amount: String(item.igtf_amount || 0),
      total_retentions: String(item.total_retentions || 0),
      paid_amount: String(item.paid_amount || 0),
      balance_due: String(item.balance_due || item.total_amount || 0),
      issue_date: item.issue_date ? String(item.issue_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      due_date: item.due_date ? String(item.due_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      credit_days: String(item.credit_days || 30),
      status: item.status || "pending",
      priority: item.priority || "high",
      purchase_order_number: item.purchase_order_number || "",
      approvals: item.approvals || "",
      notes: item.notes || "",
      items: Array.isArray(item.items) ? item.items.map((it: any) => ({
        description: it.description || it.name || it.title || it.product || it.service || "",
        quantity: String(it.quantity ?? it.qty ?? 1),
        unit_price: String(it.unit_price ?? it.price ?? it.unitPrice ?? 0),
        total: String(it.total ?? it.total_price ?? (it.quantity ? (it.quantity * (it.unit_price ?? it.price ?? 0)) : 0)),
      })) : (Array.isArray(item.order_items) ? item.order_items.map((it: any) => ({
        description: it.description || it.name || it.title || it.product || it.service || "",
        quantity: String(it.quantity ?? it.qty ?? 1),
        unit_price: String(it.unit_price ?? it.price ?? it.unitPrice ?? 0),
        total: String(it.total ?? it.total_price ?? (it.quantity ? (it.quantity * (it.unit_price ?? it.price ?? 0)) : 0)),
      })) : []),
    });
  };

  const openDrawer = (item?: any) => {
    setDrawerOpen(true);
    setEntitySearch("");
    setEntityDropdownOpen(false);
    setMessage(null);
    if (item) {
      populateFormFromItem(item);
    } else {
      resetForm();
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    resetForm();
  };

  // ==================== FUNCIONES DE PAGO ====================
  const openPaymentModal = (item: any) => {
    setPaymentTarget(item);
    setPaymentAmount("");
    setPaymentNote("");
    setPaymentModalOpen(true);
  };

  const closePaymentModal = () => {
    setPaymentModalOpen(false);
    setPaymentTarget(null);
    setPaymentAmount("");
    setPaymentNote("");
  };

  const handlePaymentSubmit = async () => {
    if (!paymentTarget) return;
    const amount = Number(paymentAmount);
    if (!amount || amount <= 0) {
      setMessage({ type: 'error', text: "Ingresa un monto válido para el pago." });
      return;
    }
    const currentBalance = Number(paymentTarget.balance_due || paymentTarget.total_amount || 0);
    if (amount > currentBalance) {
      setMessage({ type: 'error', text: `El pago no puede exceder el saldo pendiente (${formatCurrency(currentBalance, paymentTarget.currency, paymentTarget.exchange_rate || 1)}).` });
      return;
    }
    setPaymentSubmitting(true);
    try {
      const currentPaidAmount = Number(paymentTarget.paid_amount || 0);
      const totalAmount = Number(paymentTarget.total_amount || 0);
      const newPaidAmount = currentPaidAmount + amount;
      const newBalance = totalAmount - newPaidAmount;
      const newStatus = newBalance === 0 ? "paid" : "partial";
      const paymentHistory = Array.isArray(paymentTarget.payment_history) 
        ? [...paymentTarget.payment_history] : [];
      paymentHistory.push({
        amount: amount,
        date: new Date().toISOString(),
        note: paymentNote.trim() || null,
        method: "manual",
      });
      const payload = {
        ...paymentTarget,
        paid_amount: newPaidAmount,
        balance_due: newBalance,
        status: newStatus,
        payment_history: paymentHistory,
      };
      delete payload.id;
      delete payload.created_at;
      delete payload.updated_at;
      delete payload.__v;
      if (activeTab === "receivables") {
        await updateReceivable(paymentTarget.id, payload);
      } else {
        await updatePayable(paymentTarget.id, payload);
      }
      setMessage({ 
        type: 'success', 
        text: `✅ Pago de ${formatCurrency(amount, paymentTarget.currency, paymentTarget.exchange_rate || 1)} registrado correctamente.` 
      });
      closePaymentModal();
      await loadData();
    } catch (error: any) {
      console.error(error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || "No fue posible registrar el pago." });
    } finally {
      setPaymentSubmitting(false);
    }
  };

  // ==================== FUNCIONES CRUD ====================
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    if (!form.document_number.trim()) {
      setMessage({ type: 'error', text: "El número de documento es requerido." });
      setSubmitting(false);
      return;
    }
    const totalAmount = Number(form.total_amount) || 0;
    const currentRates = await loadExchangeRates(true);
    const normalizedPayload = {
      document_number: form.document_number.trim(),
      control_number: form.control_number.trim() || null,
      document_type: form.document_type || "invoice",
      issue_date: form.issue_date || new Date().toISOString().slice(0, 10),
      due_date: form.due_date || new Date().toISOString().slice(0, 10),
      currency: form.currency || "USD",
      exchange_rate: getRateToVes(form.currency || "USD", undefined, currentRates),
      subtotal: Number(form.subtotal) || 0,
      tax_amount: Number(form.tax_amount) || 0,
      total_amount: totalAmount,
      retention_islr: Number(form.retention_islr) || 0,
      retention_iva: Number(form.retention_iva) || 0,
      igtf_amount: Number(form.igtf_amount) || 0,
      total_retentions: Number(form.total_retentions) || 0,
      balance_due: totalAmount,
      paid_amount: 0,
      status: form.status || "pending",
      priority: form.priority || "high",
      purchase_order_number: form.purchase_order_number.trim() || null,
      approvals: form.approvals.trim() || null,
      notes: form.notes.trim(),
      payment_history: [],
      ...(activeTab === "receivables"
        ? { customer_id: form.customer_id.trim() || null }
        : { provider_id: form.provider_id.trim() || null }),
      items: Array.isArray(form.items)
        ? form.items.map((it: any) => ({
            description: (it.description || "").trim(),
            quantity: Number(it.quantity) || 0,
            unit_price: Number(it.unit_price) || 0,
            total: Number(it.total) || (Number(it.quantity || 0) * Number(it.unit_price || 0)) || 0,
          }))
        : [],
    };
    try {
      if (activeTab === "receivables") {
        if (editingId) {
          await updateReceivable(editingId, normalizedPayload);
        } else {
          await createReceivable(normalizedPayload);
        }
      } else {
        if (editingId) {
          await updatePayable(editingId, normalizedPayload);
        } else {
          await createPayable(normalizedPayload);
        }
      }
      setMessage({
        type: "success",
        text: editingId ? "✅ Registro actualizado correctamente." : "Registro creado correctamente.",
      });
      resetForm();
      await loadData();
      setTimeout(closeDrawer, 1000);
    } catch (error: any) {
      console.error(error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: "error", text: error?.message || "No fue posible guardar el registro." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item: any) => {
    openDrawer(item);
  };

  const openDeleteConfirm = (item: any) => {
    setDeleteTarget({ 
      id: item.id, 
      name: item.document_number || "este registro" 
    });
    setConfirmDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setConfirmDeleteOpen(false);
    try {
      if (activeTab === "receivables") {
        await deleteReceivable(deleteTarget.id);
      } else {
        await deletePayable(deleteTarget.id);
      }
      setMessage({ type: "success", text: "Registro anulado correctamente." });
      await loadData();
    } catch (error: any) {
      console.error(error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: "error", text: error?.message || "No fue posible anular el registro." });
    }
  };

  // ==================== FUNCIONES DE ENTIDADES ====================
  const filteredItems = useMemo(() => {
    const items = activeTab === "receivables" ? receivables : payables;
    const query = search.toLowerCase();
    if (!query) return items;
    return items.filter((item) => {
      const haystack = [
        item.document_number, item.control_number, item.notes,
        item.status, item.customer_id, item.provider_id,
      ].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }, [activeTab, payables, receivables, search]);

  const entityList = useMemo(() => (activeTab === "receivables" ? customers : providers), [activeTab, customers, providers]);

  const entityOptions = useMemo(() => {
    const term = entitySearch.trim().toLowerCase();
    if (!term) return entityList;
    return entityList.filter((entity) => {
      const haystack = [
        entity.name, entity.id_number, entity.rif,
        entity.email, entity.business_name,
      ].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(term);
    });
  }, [entityList, entitySearch]);

  const selectedEntity = useMemo(() => {
    const selectedId = activeTab === "receivables" ? form.customer_id : form.provider_id;
    return entityList.find((entity) => String(entity.id) === String(selectedId));
  }, [activeTab, entityList, form.customer_id, form.provider_id]);

  const customersMap = useMemo(
    () => new Map(customers.map((customer) => [String(customer.id), customer])),
    [customers]
  );

  const providersMap = useMemo(
    () => new Map(providers.map((provider) => [String(provider.id), provider])),
    [providers]
  );

  const getEntityFromItem = (item: any) =>
    activeTab === "receivables"
      ? customersMap.get(String(item.customer_id))
      : providersMap.get(String(item.provider_id));

  const formatEntityName = (entity: any) => entity?.name || entity?.business_name || "Sin nombre";
  const formatEntityDocument = (entity: any) => entity?.id_number || entity?.rif || "";

  useEffect(() => {
    setEntitySearch("");
    setEntityDropdownOpen(false);
  }, [activeTab]);

  const getLineItems = (item: any) => {
    const candidates = item?.items || item?.order_items || item?.lines || item?.details || item?.orderItems || [];
    if (!Array.isArray(candidates)) return [];
    return candidates.map((it: any) => ({
      description: it.description || it.name || it.title || it.product || it.service || String(it),
      quantity: it.quantity ?? it.qty ?? 1,
      unit_price: Number(it.unit_price ?? it.price ?? it.unitPrice ?? it.unit_price_amount ?? 0) || 0,
      total: Number(it.total ?? it.total_price ?? it.amount ?? (it.quantity ? (it.quantity * (it.unit_price ?? it.price ?? 0)) : 0)) || 0,
    }));
  };

  const rates = React.useMemo(() => ({
    taxRate: tenant?.settings?.tax_rate ?? 0.16,
    islrRate: tenant?.settings?.retention_islr_rate ?? 0,
    retentionIvaRate: tenant?.settings?.retention_iva_rate ?? 0,
    igtfRate: tenant?.settings?.igtf_rate ?? 0,
  }), [tenant]);

  // ==================== FUNCIONES DE ITEMS ====================
  const addItem = () => {
    setForm((f: any) => ({ ...f, items: [...(f.items || []), { description: "", quantity: "1", unit_price: "0", total: "0" }] }));
  };

  const updateItemField = (index: number, field: string, value: string) => {
    setForm((f: any) => {
      const next = { ...(f || {}) } as any;
      next.items = Array.isArray(next.items) ? [...next.items] : [];
      next.items[index] = { ...(next.items[index] || {}) , [field]: value };
      const qty = Number(next.items[index].quantity || 0);
      const up = Number(next.items[index].unit_price || 0);
      next.items[index].total = String((qty * up) || 0);
      return next;
    });
  };

  const removeItem = (index: number) => {
    setForm((f: any) => {
      const next = { ...(f || {}) } as any;
      next.items = Array.isArray(next.items) ? [...next.items] : [];
      next.items.splice(index, 1);
      return next;
    });
  };

  useEffect(() => {
    const items = Array.isArray(form.items) ? form.items : [];
    const subtotal = items.reduce((s: number, it: any) => s + (Number(it.total) || 0), 0);
    const taxAmount = Math.round(subtotal * (rates.taxRate || 0));
    const retentionISLR = Math.round(subtotal * (rates.islrRate || 0));
    const retentionIVA = Math.round(subtotal * (rates.retentionIvaRate || 0));
    const igtfAmount = Math.round(subtotal * (rates.igtfRate || 0));
    const totalRetentions = retentionISLR + retentionIVA + igtfAmount;
    const total = subtotal + taxAmount - totalRetentions;
    const roundedSubtotal = Math.round(subtotal);
    setForm((f: any) => {
      const paidAmount = Number(f.paid_amount) || 0;
      const balanceDue = Math.max(Math.round(total) - paidAmount, 0);
      return {
        ...f,
        subtotal: String(roundedSubtotal),
        tax_amount: String(taxAmount),
        retention_islr: String(retentionISLR),
        retention_iva: String(retentionIVA),
        igtf_amount: String(igtfAmount),
        total_retentions: String(totalRetentions),
        total_amount: String(total),
        balance_due: String(balanceDue),
      };
    });
  }, [form.items, rates.taxRate, rates.islrRate, rates.retentionIvaRate, rates.igtfRate]);

  // ==================== FUNCIÓN PARA GENERAR PDF ====================
  const openDocumentWindow = async (item: any, autoDownload = false) => {
    if (!item) {
      setMessage({ type: 'error', text: 'No hay datos para generar el documento.' });
      return;
    }

    try {
      setMessage({ type: 'success', text: 'Generando documento PDF...' });

      const pdfDoc = (
        <DocumentPDF
          item={item}
          activeTab={activeTab}
          tenant={tenant}
          rates={rates}
          formatCurrency={formatCurrency}
          formatDate={formatDate}
          getEntityFromItem={getEntityFromItem}
          getLineItems={getLineItems}
        />
      );

      const blob = await pdf(pdfDoc).toBlob();

      if (!blob || blob.size === 0) {
        throw new Error('El PDF generado está vacío');
      }

      const url = URL.createObjectURL(blob);

      const w = window.open('', '_blank');
      if (!w) {
        setMessage({ type: 'error', text: 'No fue posible abrir una nueva pestaña. Revisa tu bloqueador de ventanas.' });
        return;
      }

      w.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Documento - ${item.document_number || 'Documento'}</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                margin: 0; 
                padding: 0; 
                height: 100vh; 
                display: flex; 
                flex-direction: column; 
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                background: #f1f5f9;
              }
              .toolbar { 
                background: #0f172a; 
                color: white; 
                padding: 12px 24px; 
                display: flex; 
                justify-content: space-between; 
                align-items: center;
                flex-shrink: 0;
                box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                z-index: 10;
                flex-wrap: wrap;
                gap: 10px;
              }
              .toolbar-title { 
                font-size: 16px; 
                font-weight: 600; 
                display: flex;
                align-items: center;
                gap: 10px;
              }
              .toolbar-title span { 
                color: #f97316; 
              }
              .toolbar-actions { 
                display: flex; 
                gap: 10px; 
                align-items: center;
                flex-wrap: wrap;
              }
              .toolbar-btn {
                background: #f97316;
                color: white;
                border: none;
                padding: 8px 18px;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                font-size: 13px;
                transition: background 0.2s, transform 0.1s;
                display: flex;
                align-items: center;
                gap: 6px;
              }
              .toolbar-btn:hover { 
                background: #ea580c; 
              }
              .toolbar-btn:active {
                transform: scale(0.97);
              }
              .toolbar-btn-secondary {
                background: transparent;
                color: white;
                border: 1px solid rgba(255,255,255,0.25);
                padding: 8px 18px;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 500;
                font-size: 13px;
                transition: background 0.2s;
                display: flex;
                align-items: center;
                gap: 6px;
              }
              .toolbar-btn-secondary:hover { 
                background: rgba(255,255,255,0.08); 
              }
              .pdf-container { 
                flex: 1; 
                overflow: auto; 
                background: #e2e8f0;
                padding: 16px;
              }
              .pdf-container object, 
              .pdf-container embed {
                width: 100%;
                height: 100%;
                border: none;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.08);
                background: white;
              }
              .pdf-fallback {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100%;
                gap: 16px;
                background: white;
                border-radius: 8px;
                padding: 40px;
              }
              .pdf-fallback a {
                color: #f97316;
                font-weight: 600;
                text-decoration: none;
                padding: 10px 24px;
                border: 2px solid #f97316;
                border-radius: 6px;
                transition: all 0.2s;
              }
              .pdf-fallback a:hover {
                background: #f97316;
                color: white;
              }
              @media print {
                .toolbar { 
                  display: none !important; 
                }
                .pdf-container { 
                  padding: 0 !important; 
                  background: white !important;
                }
                .pdf-container object {
                  border-radius: 0 !important;
                  box-shadow: none !important;
                }
              }
              @media (max-width: 640px) {
                .toolbar {
                  flex-direction: column;
                  align-items: stretch;
                  padding: 12px 16px;
                }
                .toolbar-title {
                  justify-content: center;
                  font-size: 14px;
                }
                .toolbar-actions {
                  justify-content: center;
                }
                .toolbar-btn,
                .toolbar-btn-secondary {
                  padding: 6px 14px;
                  font-size: 12px;
                }
              }
            </style>
          </head>
          <body>
            <div class="toolbar">
              <div class="toolbar-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
                <span>${item.document_number || 'Documento'}</span>
              </div>
              <div class="toolbar-actions">
                <button class="toolbar-btn" onclick="window.print()">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9"/>
                    <path d="M18 9H6"/>
                    <path d="M18 18v4H6v-4"/>
                    <path d="M22 9v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9"/>
                    <rect x="8" y="13" width="8" height="4" rx="1"/>
                  </svg>
                  Imprimir
                </button>
                <button class="toolbar-btn" id="downloadBtn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Descargar PDF
                </button>
                <button class="toolbar-btn-secondary" onclick="window.close()">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Cerrar
                </button>
              </div>
            </div>
            <div class="pdf-container">
              <object data="${url}" type="application/pdf" width="100%" height="100%">
                <div class="pdf-fallback">
                  <p style="font-size: 16px; color: #475569;">Tu navegador no soporta la visualización de PDFs.</p>
                  <a href="${url}" download>📥 Descargar PDF</a>
                </div>
              </object>
            </div>
            <script>
              document.getElementById('downloadBtn').addEventListener('click', function() {
                const link = document.createElement('a');
                link.href = '${url}';
                link.download = '${activeTab === 'receivables' ? 'CxC' : 'CxP'}_${item.document_number || 'documento'}.pdf';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              });

              document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                  window.close();
                }
              });

              ${autoDownload ? `
                setTimeout(function() {
                  const link = document.createElement('a');
                  link.href = '${url}';
                  link.download = '${activeTab === 'receivables' ? 'CxC' : 'CxP'}_${item.document_number || 'documento'}.pdf';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }, 1500);
              ` : ''}
            </script>
          </body>
        </html>
      `);
      w.document.close();

      setMessage(null);

    } catch (error: any) {
      console.error('Error generando PDF:', error);
      setMessage({ 
        type: 'error', 
        text: error?.message || 'Error generando el documento PDF. Verifica que los datos sean válidos.' 
      });
    }
  };

  // ==================== FUNCIONES UI ====================
  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; className: string }> = {
      pending: { label: "Pendiente", className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
      partial: { label: "Parcial", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
      paid: { label: "Pagado", className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
      overdue: { label: "Vencido", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
    };
    const config = statusMap[status] || statusMap.pending;
    return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.className}`}>{config.label}</span>;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityMap: Record<string, { label: string; className: string }> = {
      high: { label: "Alta", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
      medium: { label: "Media", className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
      low: { label: "Baja", className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
    };
    const config = priorityMap[priority] || priorityMap.medium;
    return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.className}`}>{config.label}</span>;
  };

  const summaryCards = [
    { label: "CxC por cobrar", value: stats.totalReceivables, tone: "emerald", icon: <Icons.Receivable className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> },
    { label: "CxP por pagar", value: stats.totalPayables, tone: "amber", icon: <Icons.Payable className="w-5 h-5 text-amber-600 dark:text-amber-400" /> },
    { label: "Capital de trabajo", value: stats.netWorkingCapital, tone: "sky", icon: <Icons.Balance className="w-5 h-5 text-sky-600 dark:text-sky-400" /> },
    { label: "Total registros", value: meta.total, tone: "violet", icon: <Icons.Document className="w-5 h-5 text-violet-600 dark:text-violet-400" />, isCount: true },
  ];

  const totalPages = Math.max(1, meta.pages || Math.ceil((meta.total || 0) / itemsPerPage));

  const handlePageChange = (page: number) => {
    setIsPageLoading(true);
    setCurrentPage(page);
    setTimeout(() => setIsPageLoading(false), 300);
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    const getPageNumbers = () => {
      const pages: (number | string)[] = [];
      const maxVisible = 5;
      if (totalPages <= maxVisible) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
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

  // ==================== OBTENER MONEDA PARA CONCILIACIÓN ====================
  const mainCurrency = useMemo(() => getMainCurrency(), [displayCurrency, receivables, payables, reconciliation]);
  const mainExchangeRate = useMemo(() => {
    // Buscar el tipo de cambio de la moneda principal
    if (reconciliation?.exchange_rate) return reconciliation.exchange_rate;
    if (exchangeRates[mainCurrency]) return exchangeRates[mainCurrency];
    return 1;
  }, [reconciliation, exchangeRates, mainCurrency]);

  // ==================== RENDER ====================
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
              <Icons.Money className="w-5 h-5" />
              <span>Gestión financiera</span>
            </div>
            <h1 className="mt-1 text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">Cuentas por cobrar y pagar</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Administra documentos, vigila la conciliación y mantén la liquidez del negocio.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="inline-flex items-center rounded-xl border border-gray-200 dark:border-gray-600 bg-white/80 dark:bg-gray-800/80 p-1" role="group" aria-label="Moneda de métricas">
              {(["USD", "VES", "EUR"] as const).map((currency) => (
                <button
                  key={currency}
                  type="button"
                  onClick={() => setDisplayCurrency(currency)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    displayCurrency === currency
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  {currency}
                </button>
              ))}
            </div>
            {activeTab !== "reconciliation" && (
              <button
                onClick={() => openDrawer()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-semibold text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 dark:shadow-orange-500/10 transition-all"
              >
                <Icons.Plus className="w-4 h-4" />
                {activeTab === "receivables" ? "Nuevo cobro" : "Nuevo pago"}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {summaryCards.map((card) => (
          <div key={card.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
                <p className={`text-2xl font-extrabold ${
                  card.tone === "emerald" ? "text-emerald-600 dark:text-emerald-400" : 
                  card.tone === "amber" ? "text-amber-600 dark:text-amber-400" : 
                  card.tone === "sky" ? "text-sky-600 dark:text-sky-400" : 
                  "text-violet-600 dark:text-violet-400"
                }`}>
                  {card.isCount
                    ? formatNumber(card.value)
                    : formatCurrency(card.value, mainCurrency, mainExchangeRate)
                  }
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Toast y Confirm Dialog */}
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
        title={`Anular ${activeTab === "receivables" ? "cobro" : "pago"}`}
        description={`¿Estás seguro de que deseas anular ${deleteTarget?.name || 'este registro'}? Se conservará el registro para auditoría.`}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      {/* Tabs y contenido */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm transition-colors duration-300"
      >
        {/* Tabs */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-wrap gap-2">
          {[
            { key: "receivables", label: "Cuentas por cobrar", icon: <Icons.Receivable className="w-4 h-4" /> },
            { key: "payables", label: "Cuentas por pagar", icon: <Icons.Payable className="w-4 h-4" /> },
            { key: "reconciliation", label: "Conciliación", icon: <Icons.Balance className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key as TabKey);
                setSearch("");
                setCurrentPage(1);
                resetForm();
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.key 
                  ? "bg-orange-500 text-white shadow-md shadow-orange-500/20" 
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {/* Buscador y controles */}
          {activeTab !== "reconciliation" && (
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-4">
              <div className="relative flex-1 max-w-sm w-full">
                <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder={`Buscar ${activeTab === "receivables" ? "cobros" : "pagos"} (documento, estado)...`}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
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
                  {meta.total} registros
                </span>
              </div>
            </div>
          )}

          {/* ==================== CONCILIACIÓN - CON MONEDA CORRECTA ==================== */}
          {activeTab === "reconciliation" ? (
            <div className="space-y-6">
              {/* Comparativa CxC vs CxP */}
              <div className="grid grid-cols-3 gap-5">
                <div className="col-span-2 bg-white dark:bg-gray-800/80 rounded-xl border border-gray-100/80 dark:border-gray-700/50 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white">Comparativa de Saldos</h3>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">CxC vs CxP</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Moneda: {mainCurrency} ({getCurrencySymbol(mainCurrency)})
                      </span>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Total: {formatCurrency((reconciliation?.receivablesTotal || 0) + (reconciliation?.payablesTotal || 0), mainCurrency, mainExchangeRate)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Barra CxC */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                          <span className="text-sm text-gray-700 dark:text-gray-300">Cuentas por Cobrar</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(reconciliation?.receivablesTotal || 0, mainCurrency, mainExchangeRate)}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-500 rounded-full transition-all duration-1000" 
                          style={{ 
                            width: `${Math.min((reconciliation?.receivablesTotal || 0) / ((reconciliation?.receivablesTotal || 0) + (reconciliation?.payablesTotal || 0) || 1) * 100, 100)}%` 
                          }} 
                        />
                      </div>
                    </div>

                    {/* Barra CxP */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                          <span className="text-sm text-gray-700 dark:text-gray-300">Cuentas por Pagar</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(reconciliation?.payablesTotal || 0, mainCurrency, mainExchangeRate)}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full transition-all duration-1000" 
                          style={{ 
                            width: `${Math.min((reconciliation?.payablesTotal || 0) / ((reconciliation?.receivablesTotal || 0) + (reconciliation?.payablesTotal || 0) || 1) * 100, 100)}%` 
                          }} 
                        />
                      </div>
                    </div>

                    {/* Diferencia */}
                    <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Capital de Trabajo</span>
                        <span className={`text-sm font-bold ${stats.netWorkingCapital >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {formatCurrency(stats.netWorkingCapital, mainCurrency, mainExchangeRate)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Resumen ejecutivo */}
                <div className="bg-white dark:bg-gray-800/80 rounded-xl border border-gray-100/80 dark:border-gray-700/50 p-6">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">Flujo de Efectivo</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-50/80 dark:border-gray-700/30">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Entradas</span>
                      <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(reconciliation?.expectedCashInflow || 0, mainCurrency, mainExchangeRate)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-50/80 dark:border-gray-700/30">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Salidas</span>
                      <span className="text-sm font-medium text-rose-600 dark:text-rose-400">
                        {formatCurrency(reconciliation?.scheduledCashOutflow || 0, mainCurrency, mainExchangeRate)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700">
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Neto</span>
                      <span className={`text-sm font-bold ${(reconciliation?.projectedNetCash || 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {formatCurrency(reconciliation?.projectedNetCash || 0, mainCurrency, mainExchangeRate)}
                      </span>
                    </div>
                  </div>

                  {/* Badge de salud */}
                  <div className="mt-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/30 border border-gray-100 dark:border-gray-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 dark:text-gray-400">Estado financiero</span>
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${stats.netWorkingCapital >= 0 && (reconciliation?.projectedNetCash || 0) >= 0 ? 'bg-emerald-500' : 'bg-yellow-500'}`} />
                        <span className={`text-xs font-medium ${stats.netWorkingCapital >= 0 && (reconciliation?.projectedNetCash || 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                          {stats.netWorkingCapital >= 0 && (reconciliation?.projectedNetCash || 0) >= 0 ? 'Estable' : 'Monitorear'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Antigüedad */}
              <div className="grid grid-cols-2 gap-5">
                <div className="bg-white dark:bg-gray-800/80 rounded-xl border border-gray-100/80 dark:border-gray-700/50 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">Antigüedad CxC</h4>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Distribución por días</p>
                    </div>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 px-2.5 py-1 rounded-full">
                      {formatCurrency(totalReceivables, mainCurrency, mainExchangeRate)}
                    </span>
                  </div>

                  {agingReceivablesValues.length === 0 ? (
                    <div className="flex items-center justify-center h-24 text-gray-400 dark:text-gray-500">
                      <p className="text-sm">Sin datos</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {agingReceivablesLabels.map((label, index) => {
                        const value = Number(agingReceivablesValues[index] || 0);
                        const maxValue = Math.max(...agingReceivablesValues.map(v => Number(v) || 0), 1);
                        const percentage = Math.max((value / maxValue) * 100, 2);
                        
                        return (
                          <div key={`rec-${label}`}>
                            <div className="flex justify-between items-center mb-0.5">
                              <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">
                                {formatCurrency(value, mainCurrency, mainExchangeRate)}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-1000 ${
                                  index === 0 ? 'bg-emerald-400' : 
                                  index === 1 ? 'bg-blue-400' : 
                                  index === 2 ? 'bg-yellow-400' : 
                                  'bg-red-400'
                                }`}
                                style={{ width: `${percentage}%` }} 
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="bg-white dark:bg-gray-800/80 rounded-xl border border-gray-100/80 dark:border-gray-700/50 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">Antigüedad CxP</h4>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Distribución por días</p>
                    </div>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 px-2.5 py-1 rounded-full">
                      {formatCurrency(totalPayables, mainCurrency, mainExchangeRate)}
                    </span>
                  </div>

                  {agingPayablesValues.length === 0 ? (
                    <div className="flex items-center justify-center h-24 text-gray-400 dark:text-gray-500">
                      <p className="text-sm">Sin datos</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {agingPayablesLabels.map((label, index) => {
                        const value = Number(agingPayablesValues[index] || 0);
                        const maxValue = Math.max(...agingPayablesValues.map(v => Number(v) || 0), 1);
                        const percentage = Math.max((value / maxValue) * 100, 2);
                        
                        return (
                          <div key={`pay-${label}`}>
                            <div className="flex justify-between items-center mb-0.5">
                              <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-white">
                                {formatCurrency(value, mainCurrency, mainExchangeRate)}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-1000 ${
                                  index === 0 ? 'bg-emerald-400' : 
                                  index === 1 ? 'bg-blue-400' : 
                                  index === 2 ? 'bg-yellow-400' : 
                                  'bg-red-400'
                                }`}
                                style={{ width: `${percentage}%` }} 
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // ==================== TABLA DE LISTADO ====================
            <>
              {loading ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <div className="animate-pulse">Cargando registros...</div>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="p-12 text-center">
                  <Icons.Document className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {search ? "No se encontraron registros" : `No hay ${activeTab === "receivables" ? "cobros" : "pagos"} registrados`}
                  </p>
                  {!search && (
                    <button
                      onClick={() => openDrawer()}
                      className="mt-3 text-orange-500 dark:text-orange-400 font-semibold hover:text-orange-600 dark:hover:text-orange-300"
                    >
                      Crear tu primer {activeTab === "receivables" ? "cobro" : "pago"}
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
                          <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Documento</th>
                          <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden md:table-cell">Cliente/Proveedor</th>
                          <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden md:table-cell">Cédula/RIF</th>
                          <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">Vencimiento</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden sm:table-cell">Estado</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden xl:table-cell">Prioridad</th>
                          <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Saldo</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {filteredItems.map((item) => {
                          const currency = normalizeCurrencyCode(item?.currency || 'VES');
                          const exchangeRate = Number(item?.exchange_rate || 1);
                          const isPaid = item.status === 'paid' || Number(item.balance_due || 0) === 0;
                          
                          return (
                            <motion.tr
                              key={item.id}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className={`hover:bg-orange-50/30 dark:hover:bg-orange-900/10 transition-colors ${isPaid ? 'opacity-60' : ''}`}
                            >
                              <td className="px-4 py-3">
                                <div>
                                  <p className="font-semibold text-gray-900 dark:text-white">{item.document_number || "Sin documento"}</p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      {getCurrencySymbol(currency)} {currency}
                                    </span>
                                    {isPaid && (
                                      <span className="text-xs text-green-600 dark:text-green-400 font-semibold">✓ Pagado</span>
                                    )}
                                  </div>
                                  <div className="flex flex-col gap-1 mt-1 md:hidden">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      {formatEntityName(getEntityFromItem(item))}
                                    </span>
                                    {formatEntityDocument(getEntityFromItem(item)) && (
                                      <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {formatEntityDocument(getEntityFromItem(item))}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-1 mt-1 lg:hidden">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(item.due_date)}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden md:table-cell">
                                <div className="flex items-center gap-1.5">
                                  <Icons.Document className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                                  <span>{formatEntityName(getEntityFromItem(item))}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden md:table-cell">
                                <div className="text-sm">
                                  {formatEntityDocument(getEntityFromItem(item)) || "—"}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden lg:table-cell">
                                <div className="flex items-center gap-1.5">
                                  <Icons.Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                                  {formatDate(item.due_date)}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-center hidden sm:table-cell">
                                {getStatusBadge(item.status || "pending")}
                              </td>
                              <td className="px-4 py-3 text-center hidden xl:table-cell">
                                {getPriorityBadge(item.priority || "medium")}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <p className="font-semibold text-gray-900 dark:text-white">
                                  {formatCurrency(item.balance_due || item.total_amount || 0, currency, exchangeRate)}
                                </p>
                                {currency !== 'VES' && currency !== 'VEF' && exchangeRate > 1 && (
                                  <p className="text-xs text-gray-400 dark:text-gray-500">
                                    ≈ {formatCurrency((item.balance_due || item.total_amount || 0) * exchangeRate, 'VES', 1)}
                                  </p>
                                )}
                                {Number(item.paid_amount || 0) > 0 && (
                                  <p className="text-xs text-green-600 dark:text-green-400">
                                    Pagado: {formatCurrency(item.paid_amount || 0, currency, exchangeRate)}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                  <button
                                    onClick={() => openDocumentWindow(item, false)}
                                    className="p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/20 text-gray-400 dark:text-gray-500 hover:text-slate-700 dark:hover:text-white transition-colors"
                                    title="Ver documento"
                                  >
                                    <Icons.Eye className="w-4 h-4" />
                                  </button>
                                  
                                  {!isPaid && (
                                    <button
                                      onClick={() => openPaymentModal(item)}
                                      className="p-2 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 text-gray-400 dark:text-gray-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                                      title="Registrar pago"
                                    >
                                      <Icons.CreditCard className="w-4 h-4" />
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleEdit(item)}
                                    className="p-2 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 text-gray-400 dark:text-gray-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                                    title="Editar"
                                  >
                                    <Icons.Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => openDeleteConfirm(item)}
                                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                    title="Anular"
                                  >
                                    <Icons.Trash className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <p className="text-sm text-gray-500 dark:text-gray-400 order-2 sm:order-1">
                        Mostrando {(meta.page - 1) * meta.limit + 1} - {Math.min(meta.page * meta.limit, meta.total)} de {meta.total}
                        <span className="hidden sm:inline"> registros</span>
                      </p>
                      {renderPagination()}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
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
                {editingId ? (
                  <Icons.Edit className="w-5 h-5 text-white" />
                ) : (
                  <Icons.Plus className="w-5 h-5 text-white" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-orange-500 dark:text-orange-400 uppercase tracking-wider">
                  {activeTab === "receivables" ? "Cobro" : "Pago"}
                </p>
                <h2 className="text-xl font-extrabold text-gray-900 dark:text-white leading-tight">
                  {editingId ? "Editar registro" : activeTab === "receivables" ? "Nuevo cobro" : "Nuevo pago"}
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

          {/* Drawer Body - Simplificado para el ejemplo */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Datos del documento */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 mb-3">
                  Datos del documento
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      N° Factura <span className="text-red-500">*</span>
                    </label>
                    <input 
                      value={form.document_number} 
                      onChange={(e) => handleChange("document_number", e.target.value)} 
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                      placeholder="FV-00123"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      N° Control SENIAT
                    </label>
                    <input 
                      value={form.control_number} 
                      onChange={(e) => handleChange("control_number", e.target.value)} 
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                      placeholder="A-2026-000123"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Fecha Emisión
                    </label>
                    <input 
                      type="date" 
                      value={form.issue_date} 
                      onChange={(e) => handleChange("issue_date", e.target.value)} 
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Fecha Vencimiento
                    </label>
                    <input 
                      type="date" 
                      value={form.due_date} 
                      onChange={(e) => handleChange("due_date", e.target.value)} 
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Tipo de operación
                    </label>
                    <select 
                      value={form.document_type} 
                      onChange={(e) => handleChange("document_type", e.target.value)} 
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white"
                    >
                      <option value="invoice">Venta</option>
                      <option value="purchase">Compra</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Días de crédito
                    </label>
                    <input 
                      type="number" 
                      min="0" 
                      value={form.credit_days} 
                      onChange={(e) => handleChange("credit_days", e.target.value)} 
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                      placeholder="30"
                    />
                  </div>
                </div>
              </div>

              {/* Datos del cliente/proveedor */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 mb-3">
                  {selectedEntity ? formatEntityName(selectedEntity) : (activeTab === "receivables" ? "Datos del cliente" : "Datos del proveedor")}
                </h3>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    {activeTab === "receivables" ? "Cliente" : "Proveedor"}
                  </label>
                  <button
                    type="button"
                    onClick={() => setEntityDropdownOpen((open) => !open)}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                  >
                    <span className="truncate">
                      {selectedEntity ? selectedEntity.name || selectedEntity.business_name || selectedEntity.id : activeTab === "receivables" ? "Selecciona un cliente" : "Selecciona un proveedor"}
                    </span>
                    <span className="text-gray-400 dark:text-gray-400">▾</span>
                  </button>
                  <div className="mt-2">
                    <input
                      type="text"
                      value={entitySearch}
                      onChange={(e) => setEntitySearch(e.target.value)}
                      placeholder={activeTab === "receivables" ? "Buscar cliente..." : "Buscar proveedor..."}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white"
                    />
                  </div>

                  {entityDropdownOpen && (
                    <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl">
                      {entityOptions.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">No se encontró ningún registro.</div>
                      ) : (
                        entityOptions.map((entity) => (
                          <button
                            key={entity.id}
                            type="button"
                            onClick={() => {
                              handleChange(activeTab === "receivables" ? "customer_id" : "provider_id", String(entity.id));
                              setEntityDropdownOpen(false);
                              setEntitySearch("");
                            }}
                            className="w-full px-4 py-3 text-left text-sm text-gray-800 dark:text-gray-100 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-semibold truncate">{entity.name || entity.business_name || entity.id}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{entity.id_number || entity.rif || entity.email || `ID: ${entity.id}`}</p>
                              </div>
                              {selectedEntity?.id === entity.id && (
                                <span className="text-orange-600 dark:text-orange-400 font-semibold">Seleccionado</span>
                              )}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 mb-3">Items (Bienes / Servicios)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-600 dark:text-gray-300 text-xs uppercase">
                        <th className="px-3 py-2">Descripción</th>
                        <th className="px-3 py-2 text-right">Cant.</th>
                        <th className="px-3 py-2 text-right">Precio</th>
                        <th className="px-3 py-2 text-right">Total</th>
                        <th className="px-3 py-2 text-center"> </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(form.items || []).map((it: any, idx: number) => (
                        <tr key={idx} className="border-t border-gray-200 bg-white">
                          <td className="px-3 py-2 align-top">
                            <input value={it.description} onChange={(e) => updateItemField(idx, 'description', e.target.value)} className="w-full rounded-xl border border-gray-200 px-2 py-1 text-sm bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white" placeholder="Descripción" />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <input type="number" min="0" value={it.quantity} onChange={(e) => updateItemField(idx, 'quantity', e.target.value)} className="w-20 rounded-xl border border-gray-200 px-2 py-1 text-sm text-right bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white" />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <input type="number" min="0" step="0.01" value={it.unit_price} onChange={(e) => updateItemField(idx, 'unit_price', e.target.value)} className="w-28 rounded-xl border border-gray-200 px-2 py-1 text-sm text-right bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white" />
                          </td>
                          <td className="px-3 py-2 text-right font-semibold">{formatCurrency(Number(it.total || 0), form.currency || 'VES')}</td>
                          <td className="px-3 py-2 text-center">
                            <button type="button" onClick={() => removeItem(idx)} className="px-2 py-1 rounded-lg text-red-600 hover:bg-red-50">✕</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <button type="button" onClick={addItem} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-white hover:bg-gray-50"> 
                    <Icons.Plus className="w-4 h-4" /> Agregar item
                  </button>
                  <div className="text-sm text-gray-500">Totales se actualizan automáticamente</div>
                </div>
              </div>

              {/* Información financiera */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 mb-3">
                  Información financiera
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Moneda</label>
                    <select value={form.currency} onChange={(e) => handleChange("currency", e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white">
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="VES">VES (Bs.)</option>
                      <option value="COP">COP (COP$)</option>
                      <option value="MXN">MXN (MX$)</option>
                      <option value="ARS">ARS (AR$)</option>
                      <option value="CLP">CLP (CLP$)</option>
                      <option value="PEN">PEN (S/)</option>
                      <option value="BRL">BRL (R$)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Subtotal</label>
                    <input type="number" min="0" value={form.subtotal} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200" placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">IVA ({Math.round((rates.taxRate || 0) * 100)}%)</label>
                    <input type="number" min="0" value={form.tax_amount} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200" placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Total</label>
                    <input type="number" min="0" value={form.total_amount} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200 font-bold" placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Saldo pendiente</label>
                    <input type="number" min="0" value={form.balance_due} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200 font-bold" placeholder="0" />
                  </div>
                </div>
              </div>

              {/* Retenciones */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 mb-3">Retenciones e impuestos</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">ISLR ({Math.round((rates.islrRate || 0) * 100)}%)</label>
                    <input type="number" min="0" value={form.retention_islr} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200" placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Ret. IVA ({Math.round((rates.retentionIvaRate || 0) * 100)}%)</label>
                    <input type="number" min="0" value={form.retention_iva} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200" placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">IGTF ({Math.round((rates.igtfRate || 0) * 100)}%)</label>
                    <input type="number" min="0" value={form.igtf_amount} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200" placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Total retenciones</label>
                    <input type="number" min="0" value={form.total_retentions} readOnly className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm bg-gray-100 dark:bg-gray-700/40 text-gray-700 dark:text-gray-200" placeholder="0" />
                  </div>
                </div>
              </div>

              {/* Estado */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 mb-3">Estado del {activeTab === "receivables" ? "cobro" : "pago"}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Estatus</label>
                    <select value={form.status} onChange={(e) => handleChange("status", e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white">
                      <option value="pending">Pendiente</option>
                      <option value="partial">Parcial</option>
                      <option value="paid">Pagado</option>
                      <option value="overdue">Vencido</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Prioridad</label>
                    <select value={form.priority} onChange={(e) => handleChange("priority", e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white">
                      <option value="high">Alta</option>
                      <option value="medium">Media</option>
                      <option value="low">Baja</option>
                    </select>
                  </div>
                  {activeTab === "payables" && (
                    <>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">N° Orden compra</label>
                        <input value={form.purchase_order_number} onChange={(e) => handleChange("purchase_order_number", e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white" placeholder="OC-2026-0789" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Aprobaciones</label>
                        <input value={form.approvals} onChange={(e) => handleChange("approvals", e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white" placeholder="Aprobado por" />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Observaciones */}
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 mb-3">Observaciones</h3>
                <textarea value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} className="w-full min-h-24 rounded-xl border border-gray-200 dark:border-gray-600 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white" placeholder="Información adicional" />
              </div>

              {/* Botones */}
              <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button type="submit" disabled={submitting} className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-semibold text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 dark:shadow-orange-500/10 transition-all disabled:opacity-70 disabled:cursor-not-allowed">
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <Icons.Loader className="w-4 h-4" /> Guardando...
                    </span>
                  ) : (
                    editingId ? "Actualizar registro" : "Guardar registro"
                  )}
                </button>
                <button type="button" onClick={closeDrawer} className="px-6 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </aside>
      </div>

      {/* ==================== MODAL DE PAGO ==================== */}
      <AnimatePresence>
        {paymentModalOpen && paymentTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm" onClick={closePaymentModal} />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-orange-50/50 to-white dark:from-orange-900/10 dark:to-gray-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
                      <Icons.CreditCard className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                        {activeTab === "receivables" ? "Registrar cobro" : "Registrar pago"}
                      </p>
                      <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
                        {paymentTarget.document_number || "Documento"}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={closePaymentModal}
                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <Icons.X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="px-6 py-6 space-y-4">
                {/* Resumen */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatCurrency(
                        Number(paymentTarget.total_amount || 0),
                        paymentTarget.currency || 'VES',
                        Number(paymentTarget.exchange_rate || 1)
                      )}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Saldo pendiente</p>
                    <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                      {formatCurrency(
                        Number(paymentTarget.balance_due || paymentTarget.total_amount || 0),
                        paymentTarget.currency || 'VES',
                        Number(paymentTarget.exchange_rate || 1)
                      )}
                    </p>
                  </div>
                </div>

                {Number(paymentTarget.paid_amount || 0) > 0 && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Ya abonado: {formatCurrency(
                      Number(paymentTarget.paid_amount || 0),
                      paymentTarget.currency || 'VES',
                      Number(paymentTarget.exchange_rate || 1)
                    )}
                  </div>
                )}

                {/* Formulario de pago */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Monto a {activeTab === "receivables" ? "cobrar" : "pagar"}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
                        {getCurrencySymbol(paymentTarget.currency || 'VES')}
                      </span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={paymentAmount}
                        onChange={(e) => {
                          const value = e.target.value.replace(/,/g, ".").replace(/[^0-9.]/g, "");
                          setPaymentAmount(value);
                        }}
                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                        placeholder="0.00"
                        autoFocus
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                      Máximo: {formatCurrency(
                        Number(paymentTarget.balance_due || paymentTarget.total_amount || 0),
                        paymentTarget.currency || 'VES',
                        Number(paymentTarget.exchange_rate || 1)
                      )}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Nota (opcional)
                    </label>
                    <input
                      type="text"
                      value={paymentNote}
                      onChange={(e) => setPaymentNote(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                      placeholder="Descripción del pago"
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30 flex gap-3">
                <button
                  onClick={handlePaymentSubmit}
                  disabled={paymentSubmitting}
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-semibold text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 dark:shadow-orange-500/10 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {paymentSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <Icons.Loader className="w-4 h-4" /> Procesando...
                    </span>
                  ) : (
                    `Confirmar ${activeTab === "receivables" ? "cobro" : "pago"}`
                  )}
                </button>
                <button
                  onClick={closePaymentModal}
                  className="px-6 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}