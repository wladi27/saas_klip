"use client";

import { useEffect, useState, useMemo, useCallback, useRef, Fragment } from "react";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  fetchStores,
  updateCategory,
  updateProduct,
  updateProductStock
} from "@/services/tenant";
import { motion, AnimatePresence } from "framer-motion";
import { Inter } from "next/font/google";
import { useRouter } from "next/navigation";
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
  Package: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  ),
  Eye: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  Tag: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
      <line x1="7" y1="7" x2="7.01" y2="7"/>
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
  Loader: ({ className = "w-5 h-5" }) => (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
  )
};

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"products" | "categories">("products");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [storeId, setStoreId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [barcode, setBarcode] = useState("");
  const [currency, setCurrency] = useState<'USD' | 'VES'>('USD');
  const [sizeOptions, setSizeOptions] = useState("");
  const [colorOptions, setColorOptions] = useState("");
  const [productStatus, setProductStatus] = useState<'draft' | 'active' | 'inactive'>('active');
  const [categoryIsActive, setCategoryIsActive] = useState(true);
  const [isViewMode, setIsViewMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categorySearchTerm, setCategorySearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryCurrentPage, setCategoryCurrentPage] = useState(1);
  const [isDark, setIsDark] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isPageLoading, setIsPageLoading] = useState(false);
  
  const itemsPerPageOptions = [5, 10, 20, 50, 100];

  // ============ MEMOIZACIÓN - DEFINIR ANTES DE USAR ============
  
  // Filtro productos con memoización
  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.slug?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  // Filtro categorías con memoización
  const filteredCategories = useMemo(() => {
    return categories.filter(c => 
      c.name?.toLowerCase().includes(categorySearchTerm.toLowerCase()) ||
      c.slug?.toLowerCase().includes(categorySearchTerm.toLowerCase())
    );
  }, [categories, categorySearchTerm]);

  // Paginación productos con memoización
  const totalPages = useMemo(() => Math.ceil(filteredProducts.length / itemsPerPage), [filteredProducts, itemsPerPage]);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage, itemsPerPage]);

  // Paginación categorías con memoización
  const categoryTotalPages = useMemo(() => Math.ceil(filteredCategories.length / itemsPerPage), [filteredCategories, itemsPerPage]);
  const paginatedCategories = useMemo(() => {
    const start = (categoryCurrentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredCategories.slice(start, end);
  }, [filteredCategories, categoryCurrentPage, itemsPerPage]);

  // ============ EFECTOS ============

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);
    void loadData();
  }, []);

  // Teclas de navegación para paginación - AHORA filteredProducts y filteredCategories YA ESTÁN DEFINIDAS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen) return;
      
      if (activeTab === "products") {
        if (e.key === 'ArrowLeft' && currentPage > 1) {
          handlePageChange(currentPage - 1, setCurrentPage);
        } else if (e.key === 'ArrowRight' && currentPage < totalPages) {
          handlePageChange(currentPage + 1, setCurrentPage);
        }
      } else {
        if (e.key === 'ArrowLeft' && categoryCurrentPage > 1) {
          handlePageChange(categoryCurrentPage - 1, setCategoryCurrentPage);
        } else if (e.key === 'ArrowRight' && categoryCurrentPage < categoryTotalPages) {
          handlePageChange(categoryCurrentPage + 1, setCategoryCurrentPage);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, categoryCurrentPage, activeTab, totalPages, categoryTotalPages, drawerOpen]);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', newDark);
  };

  const handleAuthError = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/signin');
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [storeResult, productResult, categoryResult] = await Promise.all([
        fetchStores(),
        fetchProducts(),
        fetchCategories()
      ]);

      const errorResponse = [storeResult, productResult, categoryResult].find(
        (result) => result?.status === 401 || result?.error?.status === 401
      );

      if (errorResponse) {
        handleAuthError();
        return;
      }

      setStores(storeResult.data?.stores || []);
      setProducts(productResult.data?.products || []);
      setCategories(categoryResult.data?.categories || []);
    } catch (error: any) {
      console.error('Error loading data:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ 
        type: 'error', 
        text: "No se pudieron cargar los datos. Por favor, intenta nuevamente." 
      });
    } finally {
      setLoading(false);
    }
  };

  const resetProductForm = () => {
    setName("");
    setSlug("");
    setPrice("");
    setStockQuantity("");
    setStoreId("");
    setCategoryId("");
    setBarcode("");
    setCurrency('USD');
    setSizeOptions("");
    setColorOptions("");
    setProductStatus('active');
    setSelectedProductId(null);
    setIsViewMode(false);
  };

  const resetCategoryForm = () => {
    setCategoryName("");
    setCategorySlug("");
    setCategoryIsActive(true);
    setSelectedCategoryId(null);
  };

  const openDrawer = (tab: "products" | "categories", product?: any, category?: any, viewMode = false) => {
    setActiveTab(tab);
    setDrawerOpen(true);
    setMessage(null);
    resetProductForm();
    setIsViewMode(viewMode);

    if (tab === "products") {
      resetCategoryForm();
      if (product) {
        setSelectedProductId(product.id);
        setName(product.name || "");
        setSlug(product.slug || "");
        setPrice(product.price?.toString() || "");
        setStockQuantity((product.stockQuantity ?? product.stock_quantity ?? "").toString());
        setStoreId(product.store_id || "");
        setCategoryId(product.category_id || product.category?.id || "");
        setProductStatus(product.status || 'active');
        setBarcode(product.barcode || "");
        setCurrency(product.currency === 'VES' ? 'VES' : 'USD');
        const metadata = product.metadata || product.meta || {};
        if (metadata && typeof metadata === 'object') {
          setSizeOptions(Array.isArray(metadata.sizes) ? metadata.sizes.join(', ') : "");
          setColorOptions(Array.isArray(metadata.colors) ? metadata.colors.join(', ') : "");
          if (!Array.isArray(metadata.sizes) && !Array.isArray(metadata.colors) && Array.isArray(metadata.variants)) {
            setSizeOptions(metadata.variants.join(', '));
            setColorOptions("");
          }
        } else {
          setSizeOptions("");
          setColorOptions("");
        }
      }
    } else {
      resetProductForm();
      if (category) {
        setSelectedCategoryId(category.id);
        setCategoryName(category.name || "");
        setCategorySlug(category.slug || "");
        setCategoryIsActive(category.is_active !== false);
      }
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    resetProductForm();
    resetCategoryForm();
    setMessage(null);
  };

  const handleProductSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isViewMode) {
      setMessage({ type: 'error', text: 'No se puede guardar en modo solo lectura.' });
      return;
    }
    setSubmitting(true);
    setMessage(null);

    if (!storeId) {
      setMessage({ type: 'error', text: "Selecciona una tienda antes de guardar." });
      setSubmitting(false);
      return;
    }

    try {
      const sizeList = sizeOptions
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      const colorList = colorOptions
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      const variantList = [...sizeList, ...colorList];

      const payload = {
        name,
        slug,
        price: price ? parseFloat(price) : 0,
        stockQuantity: stockQuantity ? parseInt(stockQuantity, 10) : 0,
        storeId,
        categoryId: categoryId || undefined,
        status: productStatus,
        currency,
        barcode: barcode || undefined,
        metadata: {
          sizes: sizeList,
          colors: colorList,
          variants: variantList
        }
      };

      let response;
      if (selectedProductId) {
        response = await updateProduct(selectedProductId, payload);
        if (response?.success) {
          setMessage({ type: 'success', text: "Producto actualizado correctamente." });
          await loadData();
          setTimeout(closeDrawer, 1000);
        }
      } else {
        response = await createProduct(payload);
        if (response?.success) {
          setMessage({ type: 'success', text: "Producto creado correctamente." });
          await loadData();
          setTimeout(closeDrawer, 1000);
        }
      }

      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }

      if (!response?.success) {
        setMessage({ type: 'error', text: response?.message || "Error al guardar el producto." });
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || "Error al guardar el producto." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategorySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const payload = {
        name: categoryName,
        slug: categorySlug,
        isActive: categoryIsActive
      };

      let response;
      if (selectedCategoryId) {
        response = await updateCategory(selectedCategoryId, payload);
        if (response?.success) {
          setMessage({ type: 'success', text: "Categoría actualizada correctamente." });
          await loadData();
          setTimeout(closeDrawer, 1000);
        }
      } else {
        response = await createCategory(payload);
        if (response?.success) {
          setMessage({ type: 'success', text: "Categoría creada correctamente." });
          await loadData();
          setTimeout(closeDrawer, 1000);
        }
      }

      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }

      if (!response?.success) {
        setMessage({ type: 'error', text: response?.message || "Error al guardar la categoría." });
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || "Error al guardar la categoría." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = (product: any) => {
    openDrawer("products", product);
  };

  const handleViewProduct = (product: any) => {
    openDrawer("products", product, undefined, true);
  };

  const handleEditCategory = (category: any) => {
    openDrawer("categories", undefined, category);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("¿Eliminar este producto?")) return;

    try {
      const response = await deleteProduct(productId);
      
      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }

      if (response?.success) {
        setProducts((prev) => prev.filter((product) => product.id !== productId));
        setMessage({ type: 'success', text: "Producto eliminado correctamente." });
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || "Error al eliminar el producto." });
    }
  };

  const handleDeleteCategory = async (categoryIdValue: string) => {
    if (!confirm("¿Eliminar esta categoría?")) return;

    try {
      const response = await deleteCategory(categoryIdValue);
      
      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }

      if (response?.success) {
        setCategories((prev) => prev.filter((category) => category.id !== categoryIdValue));
        setMessage({ type: 'success', text: "Categoría eliminada correctamente." });
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || "Error al eliminar la categoría." });
    }
  };

  // Manejador de cambio de página con scroll y loading
  const handlePageChange = useCallback((page: number, setPage: (page: number) => void) => {
    setIsPageLoading(true);
    setPage(page);
    
    // Scroll al inicio de la tabla
    setTimeout(() => {
      const tableContainer = document.querySelector('.overflow-x-auto');
      if (tableContainer) {
        tableContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setIsPageLoading(false);
    }, 300);
  }, []);

  const getStatusBadge = (stock: number) => {
    if (stock === 0) {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Agotado</span>;
    } else if (stock < 10) {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">Stock bajo</span>;
    }
    return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Disponible</span>;
  };

  const getProductStateBadge = (status?: string) => {
    if (status === 'active') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Activo</span>;
    }
    if (status === 'inactive') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Inactivo</span>;
    }
    return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">Borrador</span>;
  };

  const handleToggleCategoryActive = async (categoryId: string, current: boolean | undefined) => {
    try {
      const response = await updateCategory(categoryId, { isActive: !current });
      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }
      if (response?.success) {
        setCategories((prev) => prev.map((category) => category.id === categoryId ? { ...category, is_active: !current } : category));
        setMessage({ type: 'success', text: 'Estado de categoría actualizado' });
      } else {
        setMessage({ type: 'error', text: response?.message || 'No se pudo actualizar el estado de la categoría.' });
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || 'No se pudo actualizar el estado de la categoría.' });
    }
  };

  const handleBarcodeScan = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleBarcodeFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!('BarcodeDetector' in window)) {
      setMessage({ type: 'error', text: 'Escaneo no soportado en este navegador.' });
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const detector = new (window as any).BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'] });
      const barcodes = await detector.detect(bitmap);

      if (barcodes.length > 0) {
        setBarcode(barcodes[0].rawValue || '');
        setMessage({ type: 'success', text: 'Código de barras detectado correctamente.' });
      } else {
        setMessage({ type: 'error', text: 'No se detectó ningún código de barras en la imagen.' });
      }
    } catch (error: any) {
      console.error('Barcode scan error:', error);
      setMessage({ type: 'error', text: 'Ocurrió un error al escanear el código de barras.' });
    }
  };

  const handleToggleProductStatus = async (productId: string, currentStatus?: string) => {
    const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      const response = await updateProduct(productId, { status: nextStatus });
      if (response?.status === 401 || response?.error?.status === 401) {
        handleAuthError();
        return;
      }
      if (response?.success) {
        setProducts((prev) => prev.map((product) => product.id === productId ? { ...product, status: nextStatus } : product));
        setMessage({ type: 'success', text: 'Estado del producto actualizado' });
      } else {
        setMessage({ type: 'error', text: response?.message || 'No se pudo actualizar el estado del producto.' });
      }
    } catch (error: any) {
      console.error('Error:', error);
      if (error?.response?.status === 401 || error?.status === 401) {
        handleAuthError();
        return;
      }
      setMessage({ type: 'error', text: error?.message || 'No se pudo actualizar el estado del producto.' });
    }
  };

  // Renderizar paginación mejorada
  const renderPagination = useCallback((currentPage: number, totalPages: number, setPage: (page: number) => void) => {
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
        {/* Primera página */}
        <button
          onClick={() => handlePageChange(1, setPage)}
          disabled={currentPage === 1 || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Primera página"
        >
          <Icons.ChevronDoubleLeft className="w-4 h-4" />
        </button>

        {/* Anterior */}
        <button
          onClick={() => handlePageChange(Math.max(1, currentPage - 1), setPage)}
          disabled={currentPage === 1 || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Página anterior"
        >
          <Icons.ChevronLeft className="w-4 h-4" />
        </button>
        
        {/* Números de página */}
        <div className="flex gap-0.5 sm:gap-1">
          {getPageNumbers().map((page, index) => (
            <Fragment key={index}>
              {page === '...' ? (
                <span className="px-1 sm:px-2 text-gray-400 dark:text-gray-500 select-none">…</span>
              ) : (
                <button
                  onClick={() => handlePageChange(Number(page), setPage)}
                  disabled={isPageLoading}
                  className={`min-w-[32px] sm:min-w-[40px] px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-sm font-medium transition-all ${
                    currentPage === page
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                  aria-current={currentPage === page ? 'page' : undefined}
                >
                  {page}
                </button>
              )}
            </Fragment>
          ))}
        </div>

        {/* Siguiente */}
        <button
          onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1), setPage)}
          disabled={currentPage === totalPages || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Página siguiente"
        >
          <Icons.ChevronRight className="w-4 h-4" />
        </button>

        {/* Última página */}
        <button
          onClick={() => handlePageChange(totalPages, setPage)}
          disabled={currentPage === totalPages || isPageLoading}
          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Última página"
        >
          <Icons.ChevronDoubleRight className="w-4 h-4" />
        </button>
      </div>
    );
  }, [isPageLoading, handlePageChange]);

  // ============ RENDER ============
  return (
    <div className={`${inter.className} space-y-6 transition-colors duration-300`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500/10 via-white to-orange-500/5 dark:from-orange-500/20 dark:via-gray-800 dark:to-orange-500/10 rounded-2xl p-6 border border-orange-100/50 dark:border-gray-700 transition-colors duration-300">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400 font-semibold">
              <Icons.Package className="w-5 h-5" />
              <span>Gestión de productos</span>
            </div>
            <h1 className="mt-1 text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">Catálogo de productos</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Organiza tu inventario con categorías y control de stock.</p>
          </div>
          <div className="flex flex-wrap gap-3">
           
            <button
              onClick={() => openDrawer("categories")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-blue-500/30 dark:border-blue-400/30 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-500 dark:hover:border-blue-400 transition-all"
            >
              <Icons.Tag className="w-4 h-4" />
              Nueva categoría
            </button>
            <button
              onClick={() => openDrawer("products")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-semibold text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 dark:shadow-orange-500/10 transition-all"
            >
              <Icons.Plus className="w-4 h-4" />
              Nuevo producto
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-gray-800 rounded-xl p-1 border border-gray-200 dark:border-gray-700 w-fit shadow-sm transition-colors duration-300">
        <button
          onClick={() => {
            setActiveTab("products");
            setCurrentPage(1);
          }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "products"
              ? "bg-orange-500 text-white shadow-md"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          }`}
        >
          <span className="flex items-center gap-2">
            <Icons.Package className="w-4 h-4" />
            Productos ({products.length})
          </span>
        </button>
        <button
          onClick={() => {
            setActiveTab("categories");
            setCategoryCurrentPage(1);
          }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "categories"
              ? "bg-orange-500 text-white shadow-md"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          }`}
        >
          <span className="flex items-center gap-2">
            <Icons.Tag className="w-4 h-4" />
            Categorías ({categories.length})
          </span>
        </button>
      </div>

      {/* ==================== TABLA DE PRODUCTOS ==================== */}
      {activeTab === "products" && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm transition-colors duration-300 relative">
          {/* Buscador y controles de productos */}
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm w-full">
              <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Buscar productos (nombre, slug, categoría)..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                aria-label="Buscar productos"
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
                  aria-label="Items por página"
                >
                  {itemsPerPageOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {filteredProducts.length} productos
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <div className="animate-pulse">Cargando productos...</div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center">
              <Icons.Package className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No hay productos registrados</p>
              <button
                onClick={() => openDrawer("products")}
                className="mt-3 text-orange-500 dark:text-orange-400 font-semibold hover:text-orange-600 dark:hover:text-orange-300"
              >
                Crear tu primer producto
              </button>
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
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Producto</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden md:table-cell">Slug</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">Categoría</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden sm:table-cell">Precio</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">Código</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">Colores</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">Tallas</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Stock</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden lg:table-cell">Activo</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {paginatedProducts.map((product) => (
                      <motion.tr
                        key={product.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-orange-50/30 dark:hover:bg-orange-900/10 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{product.name}</p>
                            <div className="text-xs text-gray-500 dark:text-gray-400 md:hidden mt-0.5">
                              {product.slug}
                            </div>
                            <div className="flex items-center gap-2 mt-1 md:hidden flex-wrap">
                              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">${product.price ?? 0}</span>
                              {getProductStateBadge(product.status)}
                              {getStatusBadge(product.stockQuantity ?? product.stock_quantity ?? 0)}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 lg:hidden mt-1">
                              {product.category?.name || "Sin categoría"}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400 font-mono text-xs hidden md:table-cell">
                          {product.slug}
                        </td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs hidden lg:table-cell">
                          {product.category?.name || (
                            <span className="text-gray-400 dark:text-gray-500">Sin categoría</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white hidden sm:table-cell">
                          ${product.price ?? 0}
                        </td>
                        <td className="px-4 py-3 text-center hidden lg:table-cell">
                          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{product.barcode || <span className="text-gray-400">Sin código</span>}</span>
                        </td>
                        <td className="px-4 py-3 text-center hidden lg:table-cell">
                          <span className="text-xs text-gray-500 dark:text-gray-400">{(product.metadata?.colors || []).join(', ') || '—'}</span>
                        </td>
                        <td className="px-4 py-3 text-center hidden lg:table-cell">
                          <span className="text-xs text-gray-500 dark:text-gray-400">{(product.metadata?.sizes || []).join(', ') || '—'}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className={`font-semibold ${
                            (product.stockQuantity ?? product.stock_quantity ?? 0) === 0 
                              ? 'text-red-600 dark:text-red-400' 
                              : (product.stockQuantity ?? product.stock_quantity ?? 0) < 10 
                                ? 'text-orange-600 dark:text-orange-400' 
                                : 'text-gray-900 dark:text-white'
                          }`}>
                            {product.stockQuantity ?? product.stock_quantity ?? 0}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center hidden lg:table-cell">
                          <label className="inline-flex items-center gap-3 cursor-pointer select-none justify-center">
                            <input
                              type="checkbox"
                              checked={product.status === 'active'}
                              onChange={() => handleToggleProductStatus(product.id, product.status)}
                              className="sr-only"
                            />
                            <span className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 ${product.status === 'active' ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                              <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${product.status === 'active' ? 'translate-x-5' : 'translate-x-1'}`} />
                            </span>
                            <span className={`text-xs font-semibold ${product.status === 'active' ? 'text-green-700 dark:text-green-300' : 'text-gray-500 dark:text-gray-400'}`}>
                              {product.status === 'active' ? 'Activo' : 'Inactivo'}
                            </span>
                          </label>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleViewProduct(product)}
                              className="p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/20 text-gray-400 dark:text-gray-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                              title="Ver"
                            >
                              <Icons.Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleEditProduct(product)}
                              className="p-2 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 text-gray-400 dark:text-gray-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                              title="Editar"
                            >
                              <Icons.Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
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

              {/* Paginación productos */}
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400 order-2 sm:order-1">
                    Mostrando {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredProducts.length)} de {filteredProducts.length}
                    <span className="hidden sm:inline"> productos</span>
                  </p>
                  {renderPagination(currentPage, totalPages, setCurrentPage)}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ==================== TABLA DE CATEGORÍAS ==================== */}
      {activeTab === "categories" && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm transition-colors duration-300 relative">
          {/* Buscador y controles de categorías */}
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm w-full">
              <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Buscar categorías (nombre o slug)..."
                value={categorySearchTerm}
                onChange={(e) => {
                  setCategorySearchTerm(e.target.value);
                  setCategoryCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                aria-label="Buscar categorías"
              />
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <span>Mostrar:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCategoryCurrentPage(1);
                  }}
                  className="px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-sm bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                  aria-label="Items por página"
                >
                  {itemsPerPageOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {filteredCategories.length} categorías
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <div className="animate-pulse">Cargando categorías...</div>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="p-12 text-center">
              <Icons.Tag className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No hay categorías definidas</p>
              <button
                onClick={() => openDrawer("categories")}
                className="mt-3 text-orange-500 dark:text-orange-400 font-semibold hover:text-orange-600 dark:hover:text-orange-300"
              >
                Crear tu primera categoría
              </button>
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
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Nombre</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 hidden md:table-cell">Slug</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Activo</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Productos</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {paginatedCategories.map((category) => (
                      <motion.tr
                        key={category.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-orange-50/30 dark:hover:bg-orange-900/10 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                              <Icons.Tag className="w-4 h-4 text-orange-500 dark:text-orange-400" />
                            </div>
                            <span className="font-semibold text-gray-900 dark:text-white">{category.name}</span>
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 md:hidden mt-1">
                            /{category.slug}
                          </div>
                          <div className="text-xs font-semibold mt-1 text-green-700 dark:text-green-300 md:hidden">
                            {category.is_active !== false ? 'Activo' : 'Inactivo'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400 font-mono text-xs hidden md:table-cell">
                          /{category.slug}
                        </td>
                        <td className="px-4 py-3 text-center hidden sm:table-cell">
                          <label className="inline-flex items-center gap-3 cursor-pointer select-none justify-center">
                            <input
                              type="checkbox"
                              checked={category.is_active !== false}
                              onChange={() => handleToggleCategoryActive(category.id, category.is_active)}
                              className="sr-only"
                            />
                            <span className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 ${category.is_active ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                              <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${category.is_active ? 'translate-x-5' : 'translate-x-1'}`} />
                            </span>
                            <span className={`text-xs font-semibold ${category.is_active ? 'text-green-700 dark:text-green-300' : 'text-gray-500 dark:text-gray-400'}`}>
                              {category.is_active ? 'Activo' : 'Inactivo'}
                            </span>
                          </label>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                            {products.filter(p => p.category_id === category.id).length}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleEditCategory(category)}
                              className="p-2 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 text-gray-400 dark:text-gray-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                              title="Editar"
                            >
                              <Icons.Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(category.id)}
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

              {/* Paginación categorías */}
              {categoryTotalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400 order-2 sm:order-1">
                    Mostrando {(categoryCurrentPage - 1) * itemsPerPage + 1} - {Math.min(categoryCurrentPage * itemsPerPage, filteredCategories.length)} de {filteredCategories.length}
                    <span className="hidden sm:inline"> categorías</span>
                  </p>
                  {renderPagination(categoryCurrentPage, categoryTotalPages, setCategoryCurrentPage)}
                </div>
              )}
            </>
          )}
        </div>
      )}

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
                {activeTab === "products" ? (
                  <Icons.Package className="w-5 h-5 text-white" />
                ) : (
                  <Icons.Tag className="w-5 h-5 text-white" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-orange-500 dark:text-orange-400 uppercase tracking-wider">
                  {activeTab === "products" ? "Producto" : "Categoría"}
                </p>
                <h2 className="text-xl font-extrabold text-gray-900 dark:text-white leading-tight">
                  {activeTab === "products" 
                    ? isViewMode ? "Ver producto" : (selectedProductId ? "Editar producto" : "Crear producto")
                    : (selectedCategoryId ? "Editar categoría" : "Crear categoría")
                  }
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
            {activeTab === "products" ? (
              <form onSubmit={handleProductSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Nombre del producto <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isViewMode}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                    placeholder="Ej: Camiseta premium"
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
                    disabled={isViewMode}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                    placeholder="camiseta-premium"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Precio <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 font-semibold">$</span>
                      <input
                        type="number"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        disabled={isViewMode}
                        className="w-full rounded-xl border border-gray-200 dark:border-gray-600 pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Stock <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      disabled={isViewMode}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                      placeholder="0"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Tienda <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={storeId}
                    onChange={(e) => setStoreId(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                    disabled={isViewMode}
                    required
                  >
                    <option value="">Selecciona una tienda</option>
                    {stores.map((store) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Categoría
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      disabled={isViewMode}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                    >
                      <option value="">Sin categoría</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Moneda
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as 'USD' | 'VES')}
                      disabled={isViewMode}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                    >
                      <option value="USD">USD</option>
                      <option value="VES">VES</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Código de barras
                    </label>
                    <div className="relative">
                      <input
                        value={barcode}
                        onChange={(e) => setBarcode(e.target.value)}
                        disabled={isViewMode}
                        className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 pr-24 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                        placeholder="Ej: 1234567890123"
                      />
                      <button
                        type="button"
                        onClick={handleBarcodeScan}
                        disabled={isViewMode}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600 transition-colors disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600 disabled:hover:bg-gray-300"
                      >
                        Escanear
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleBarcodeFileChange}
                        className="hidden"
                      />
                    </div>
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Escanea una imagen o escribe el código manualmente.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Colores
                    </label>
                    <input
                      value={colorOptions}
                      onChange={(e) => setColorOptions(e.target.value)}
                      disabled={isViewMode}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                      placeholder="Ej: Rojo, Azul, Negro"
                    />
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Separe los colores con comas.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Tallas
                    </label>
                    <input
                      value={sizeOptions}
                      onChange={(e) => setSizeOptions(e.target.value)}
                      disabled={isViewMode}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                      placeholder="Ej: S, M, L"
                    />
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Separe las tallas con comas.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Estado
                    </label>
                    <select
                      value={productStatus}
                      onChange={(e) => setProductStatus(e.target.value as 'draft' | 'active' | 'inactive')}
                      disabled={isViewMode}
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 disabled:dark:bg-gray-700 disabled:dark:text-gray-400"
                    >
                      <option value="draft">Borrador</option>
                      <option value="active">Activo</option>
                      <option value="inactive">Inactivo</option>
                    </select>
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
                    ) : isViewMode ? "Modo solo lectura" : selectedProductId ? "Actualizar producto" : "Crear producto"}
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
            ) : (
              <form onSubmit={handleCategorySubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Nombre de la categoría <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    placeholder="Ej: Ropa"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Slug <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    placeholder="ropa"
                    required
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
                      selectedCategoryId ? "Actualizar categoría" : "Crear categoría"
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
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}