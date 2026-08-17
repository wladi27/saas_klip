"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Inter } from "next/font/google";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
  useInView,
} from "framer-motion";

// ==================== TIPOGRAFÍA ====================
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"] });

// ==================== ICONOS SVG ====================
const Icons = {
  ChevronDown: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  ),
  ArrowRight: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
    </svg>
  ),
  Check: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  Star: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
  ),
  Menu: ({ className = "w-6 h-6" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
  ),
  X: ({ className = "w-6 h-6" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
  ),
  Play: ({ className = "w-6 h-6" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
  ),
  BarChart: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  Users: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Package: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  ),
  CreditCard: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
    </svg>
  ),
  TrendingUp: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
    </svg>
  ),
  TrendingDown: ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>
    </svg>
  ),
  Bell: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  ),
  Settings: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
  Home: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  DollarSign: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  ShoppingCart: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
  ),
  Search: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  AlertTriangle: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  Phone: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
    </svg>
  ),
  Mail: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
  Plus: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Filter: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
    </svg>
  ),
  Barcode: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 4v16"/><path d="M6 4v16"/><path d="M10 4v16"/><path d="M14 4v16"/><path d="M18 4v16"/><path d="M22 4v16"/>
    </svg>
  ),
  Box: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <path d="M3 9h18"/>
      <path d="M9 21V9"/>
    </svg>
  ),
  MedicineBox: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2"/>
      <path d="M3 9h18"/>
      <path d="M9 9V5"/>
      <path d="M15 9V5"/>
      <path d="M12 5v4"/>
      <path d="M12 9v8"/>
      <path d="M8 13h8"/>
    </svg>
  ),
  PillBox: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2"/>
      <path d="M8 12h8"/>
      <circle cx="12" cy="9" r="1.5"/>
      <circle cx="12" cy="15" r="1.5"/>
    </svg>
  ),
};

// ==================== DATOS ====================

const navigationLinks = [
  {
    label: "Funcionalidades",
    links: [
      { title: "Panel de Control", desc: "KPIs y métricas en tiempo real" },
      { title: "Inventario", desc: "Control de stock y almacenes" },
      { title: "Ventas y POS", desc: "Punto de venta integrado" },
      { title: "Finanzas", desc: "Contabilidad y reportes" },
      { title: "CRM", desc: "Gestión de clientes" },
    ]
  },
  {
    label: "Soluciones",
    links: [
      { title: "Farmacias", desc: "Control de lotes y vencimientos" },
      { title: "Restaurantes", desc: "Gestión de menú y delivery" },
      { title: "Retail", desc: "Tiendas físicas y online" },
      { title: "Distribuidoras", desc: "Logística y mayoristas" },
    ]
  },
  { label: "Planes", links: [] },
  { label: "Clientes", links: [] },
  { label: "Recursos", links: [] },
];

const partnerLogos = [
  "Farmacias Unidas", "Grupo Salud Total", "Distribuidora Nacional",
  "Red de Boticas", "Comercial del Este", "Almacenes Centrales",
  "Grupo Andino", "Farmacias del Pueblo", "Super Farmacia",
  "Botica Popular", "Droguería Central", "Tiendas del Sol",
];

const metrics = [
  { value: "85%", label: "de nuestros clientes reportan mejor control de inventario" },
  { value: "3.2x", label: "retorno de inversión promedio en el primer año" },
  { value: "99.99%", label: "de uptime garantizado con SLA empresarial" },
];

const testimonials = [
  { quote: "Klipp nos ayudó a reducir costos operativos en 45% en 6 meses. La visibilidad en tiempo real de 12 sucursales transformó nuestra toma de decisiones.", author: "Dr. Ricardo Mendoza", role: "CEO, Grupo Salud Total" },
  { quote: "Consolidar 5 empresas en una plataforma con control granular fue exactamente lo que necesitábamos para crecer de forma ordenada.", author: "Laura Castillo", role: "CFO, Distribuidora Nacional" },
  { quote: "Migrar tomó solo 3 semanas. Ahora decidimos con datos en tiempo real. El equipo de Klipp nos acompañó en cada paso.", author: "Andrés Palacios", role: "Director de Operaciones" },
];

const plans = [
  { 
    name: "Económico", 
    price: "20", 
    icon: "🚀",
    desc: "Para empezar a organizar tu negocio", 
    features: [
      "1 usuario (Owner)",
      "1 sucursal / tienda",
      "1,000 productos",
      "Categorías y subcategorías",
      "Carrito de compras y POS básico",
      "Dashboard en tiempo real",
      "Reportes básicos de ventas",
      "Soporte 24/7 por email"
    ], 
    cta: "Comenzar prueba", 
    highlight: false 
  },
  { 
    name: "Estándar", 
    price: "23", 
    icon: "⭐",
    desc: "Para negocios en crecimiento", 
    features: [
      "Usuarios ilimitados (Owner, Admin, Manager, Cashier)",
      "Sucursales y tiendas ilimitadas",
      "Productos ilimitados",
      "Control de stock, lotes y vencimientos",
      "Variantes de productos",
      "Código de barras",
      "Múltiples métodos de pago",
      "Integración Cashea",
      "CRM integrado",
      "WhatsApp Business y campañas SMS",
      "Cuentas por cobrar/pagar",
      "Control de caja",
      "Exportación a Excel",
      "Soporte prioritario 24/7"
    ], 
    cta: "Comenzar prueba", 
    highlight: true 
  },
  { 
    name: "Profesional", 
    price: "35", 
    icon: "👑",
    desc: "Máximo control y personalización", 
    features: [
      "Todo lo del plan Estándar",
      "Múltiples roles avanzados",
      "Plantillas de tienda personalizables",
      "Temas y personalización de diseño",
      "SEO por tienda",
      "Precios múltiples (USD, VES)",
      "Dominio personalizado",
      "Diferencial cambiario",
      "Múltiples cuentas bancarias",
      "Notas de entrega y seguimiento de pedidos",
      "Programa de fidelidad",
      "Reseñas y calificaciones",
      "Reportes avanzados con IA predictiva",
      "API completa",
      "White label",
      "Integración con sistemas externos",
      "Customer Success Manager dedicado",
      "Soporte dedicado 24/7"
    ], 
    cta: "Contactar ventas", 
    highlight: false 
  },
];

const faq = [
  { q: "¿Cuánto dura la prueba gratuita?", a: "14 días completos con acceso a todas las funcionalidades del plan Profesional. Sin tarjeta de crédito." },
  { q: "¿Puedo migrar mis datos de otro sistema?", a: "Sí, nuestro equipo te ayuda. El proceso típico toma de 2 a 4 semanas con acompañamiento personalizado." },
  { q: "¿Cómo funciona la seguridad?", a: "Encriptación AES-256, certificación SOC 2 Type II, backups cada 6 horas y disaster recovery." },
  { q: "¿Ofrecen soporte en español?", a: "Sí, soporte humano 24/7 en español. Planes superiores incluyen Customer Success Manager dedicado." },
];

// ==================== MOCKS ANIMADOS ====================

// ==================== DASHBOARD PRO MOCK (MODO OSCURO) ====================
function DashboardProMock() {
  const [hoveredMetric, setHoveredMetric] = useState<number | null>(null);
  
  const metrics = [
    { label: "Ingresos", value: "$48,250", change: "+23.5%", icon: <Icons.DollarSign className="w-4 h-4" />, color: "from-emerald-500 to-green-600" },
    { label: "Usuarios", value: "12,847", change: "+12.8%", icon: <Icons.Users className="w-4 h-4" />, color: "from-blue-500 to-indigo-600" },
    { label: "Ventas", value: "1,342", change: "+8.3%", icon: <Icons.ShoppingCart className="w-4 h-4" />, color: "from-orange-500 to-amber-600" },
    { label: "Conversión", value: "4.8%", change: "+2.1%", icon: <Icons.TrendingUp className="w-4 h-4" />, color: "from-purple-500 to-violet-600" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden w-full"
    >
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-700/50 flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs sm:text-sm">K</span>
          </div>
          <div>
            <p className="text-white font-semibold text-xs sm:text-sm">Panel de Control</p>
            <p className="text-gray-400 text-[8px] sm:text-[10px]">Última actualización: hace 2 min</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full"
          />
          <span className="text-green-400 text-[8px] sm:text-[10px] font-medium">En vivo</span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-5">
          {metrics.map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onMouseEnter={() => setHoveredMetric(i)}
              onMouseLeave={() => setHoveredMetric(null)}
              className="relative bg-white/5 backdrop-blur-sm rounded-xl p-2.5 sm:p-3 border border-white/10 hover:border-orange-500/50 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`p-1 rounded-lg bg-gradient-to-r ${metric.color} text-white`}>
                  {metric.icon}
                </span>
                <motion.span 
                  animate={{ scale: hoveredMetric === i ? 1.1 : 1 }}
                  className="text-[10px] sm:text-xs font-semibold text-emerald-400"
                >
                  {metric.change}
                </motion.span>
              </div>
              <p className="text-base sm:text-lg font-bold text-white">{metric.value}</p>
              <p className="text-[8px] sm:text-[10px] text-gray-400">{metric.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="bg-white/5 rounded-xl p-3 sm:p-4 border border-white/10 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs sm:text-sm font-semibold text-white">Actividad Reciente</p>
            <div className="flex gap-1">
              {["Hoy", "Semana", "Mes"].map((t) => (
                <button key={t} className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg text-[8px] sm:text-[10px] font-medium transition-all ${t === "Semana" ? "bg-orange-500 text-white" : "text-gray-400 hover:text-white hover:bg-white/10"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-0.5 sm:gap-1 h-16 sm:h-20">
            {[30, 45, 60, 35, 70, 55, 85, 40, 65, 50, 75, 45, 80, 60].map((h, i) => (
              <motion.div
                key={i}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                style={{ height: `${h * 0.7}%`, transformOrigin: "bottom" }}
                className="flex-1 rounded-t bg-gradient-to-t from-orange-500/40 to-orange-400/80 hover:from-orange-400 hover:to-orange-300 transition-all cursor-pointer min-w-[6px]"
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <p className="text-[10px] sm:text-xs font-semibold text-white mb-2">Top Productos</p>
            <div className="space-y-1.5 sm:space-y-2">
              {[
                { name: "Paracetamol 500mg", sales: 234, color: "bg-orange-500" },
                { name: "Ibuprofeno 400mg", sales: 189, color: "bg-blue-500" },
                { name: "Omeprazol 20mg", sales: 156, color: "bg-green-500" },
              ].map((prod) => (
                <div key={prod.name} className="flex items-center justify-between">
                  <span className="text-[8px] sm:text-[10px] text-gray-300 truncate max-w-[100px] sm:max-w-[150px]">{prod.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 sm:w-24 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div className={`h-full ${prod.color} rounded-full`} style={{ width: `${(prod.sales / 250) * 100}%` }} />
                    </div>
                    <span className="text-[8px] sm:text-[10px] text-gray-400">{prod.sales}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <p className="text-[10px] sm:text-xs font-semibold text-white mb-2">Alertas</p>
            <div className="space-y-1.5 sm:space-y-2">
              {[
                { label: "Stock bajo: Ibuprofeno", type: "warning", icon: "⚠️" },
                { label: "Vencimiento: Omeprazol", type: "danger", icon: "🔴" },
                { label: "Nuevo pedido #1245", type: "info", icon: "📦" },
              ].map((alert) => (
                <div key={alert.label} className="flex items-center gap-1.5 sm:gap-2 text-[8px] sm:text-[10px]">
                  <span>{alert.icon}</span>
                  <span className={`${alert.type === "warning" ? "text-yellow-400" : alert.type === "danger" ? "text-red-400" : "text-blue-400"}`}>
                    {alert.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ==================== HeroDashboardMock ====================
function HeroDashboardMock() {
  const [activePeriod, setActivePeriod] = useState("1A");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.8, delay: 0.4 }}
      className="relative max-w-5xl mx-auto px-2 sm:px-0"
    >
      <div className="bg-white rounded-2xl shadow-2xl shadow-orange-500/5 overflow-hidden border border-gray-200">
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <motion.div 
              className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0"
              whileHover={{ rotate: -5, scale: 1.1 }}
            >
              <span className="text-white font-bold text-xs sm:text-sm">K</span>
            </motion.div>
            <span className="text-white font-semibold text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">Dashboard</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <motion.button whileHover={{ scale: 1.15 }} className="text-gray-400 hover:text-white"><Icons.Search className="w-3 h-3 sm:w-4 sm:h-4" /></motion.button>
            <motion.button whileHover={{ scale: 1.15 }} className="text-gray-400 hover:text-white relative">
              <Icons.Bell className="w-3 h-3 sm:w-4 sm:h-4" />
              <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }} className="absolute -top-1 -right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full" />
            </motion.button>
            <div className="w-6 h-6 sm:w-7 sm:h-7 bg-orange-500 rounded-full flex items-center justify-center text-white text-[10px] sm:text-xs font-bold flex-shrink-0">GS</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row">
          <div className="flex sm:flex-col flex-row sm:w-14 bg-gray-50 border-r border-gray-100 py-2 sm:py-4 px-2 sm:px-0 gap-2 sm:gap-5 justify-around sm:justify-start overflow-x-auto">
            {[<Icons.Home key="h" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.BarChart key="b" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.Package key="p" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.ShoppingCart key="s" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.Users key="u" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.Settings key="st" className="w-4 h-4 sm:w-5 sm:h-5" />].map((icon, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className={`p-1.5 sm:p-2 rounded-lg cursor-pointer transition-colors flex-shrink-0 ${i === 1 ? "bg-orange-100 text-orange-600" : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"}`}
              >
                {icon}
              </motion.div>
            ))}
          </div>

          <div className="flex-1 p-3 sm:p-5 overflow-x-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-5">
              {[
                { label: "Ingresos Hoy", value: "$12,450", change: "+18.2%", icon: <Icons.DollarSign className="w-3 h-3 sm:w-4 sm:h-4" />, color: "from-orange-500 to-orange-600", trend: "up" },
                { label: "Órdenes", value: "142", change: "+12.5%", icon: <Icons.ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4" />, color: "from-blue-500 to-blue-600", trend: "up" },
                { label: "Clientes", value: "1,284", change: "-3.2%", icon: <Icons.Users className="w-3 h-3 sm:w-4 sm:h-4" />, color: "from-green-500 to-emerald-600", trend: "down" },
                { label: "Ticket Prom.", value: "$87.68", change: "+5.3%", icon: <Icons.CreditCard className="w-3 h-3 sm:w-4 sm:h-4" />, color: "from-purple-500 to-purple-600", trend: "up" },
              ].map((kpi, i) => (
                <motion.div
                  key={kpi.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.1 }}
                  whileHover={{ y: -2 }}
                  className="bg-gray-50 rounded-xl p-2 sm:p-3 cursor-pointer border border-gray-100 transition-all"
                >
                  <div className="flex items-center justify-between mb-1 sm:mb-2">
                    <span className={`p-1 sm:p-1.5 rounded-lg bg-gradient-to-r ${kpi.color} text-white`}>{kpi.icon}</span>
                    <motion.span 
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className={`flex items-center gap-0.5 text-[10px] sm:text-xs font-semibold ${kpi.trend === "up" ? "text-green-600" : "text-red-500"}`}
                    >
                      {kpi.trend === "up" ? <Icons.TrendingUp className="w-2 h-2 sm:w-3 sm:h-3" /> : <Icons.TrendingDown className="w-2 h-2 sm:w-3 sm:h-3" />}
                      {kpi.change}
                    </motion.span>
                  </div>
                  <motion.p 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.5 + i * 0.1, type: "spring" }}
                    className="text-base sm:text-lg font-bold text-gray-900"
                  >
                    {kpi.value}
                  </motion.p>
                  <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 truncate">{kpi.label}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4 sm:mb-5">
              <div className="lg:col-span-2 bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
                  <p className="text-xs font-semibold text-gray-700">Ventas Mensuales</p>
                  <div className="flex gap-0.5 sm:gap-1 bg-white rounded-lg p-0.5 shadow-sm">
                    {["1S", "1M", "3M", "1A"].map((p) => (
                      <motion.button
                        key={p}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActivePeriod(p)}
                        className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-md text-[10px] sm:text-xs font-medium transition-all ${activePeriod === p ? "bg-orange-500 text-white shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                      >
                        {p}
                      </motion.button>
                    ))}
                  </div>
                </div>
                <div className="flex items-end gap-1 h-24 sm:h-32">
                  {[42, 55, 38, 68, 45, 75, 52, 82, 58, 90, 65, 95].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: 1.5 + i * 0.04, duration: 0.6, type: "spring" }}
                      style={{ height: `${h}%`, transformOrigin: "bottom" }}
                      className="flex-1 rounded-t-md bg-gradient-to-t from-orange-500 to-orange-400 cursor-pointer transition-all relative min-w-[8px]"
                      onMouseEnter={() => setHoveredBar(i)}
                      onMouseLeave={() => setHoveredBar(null)}
                      whileHover={{ scaleY: 1.08, background: "linear-gradient(to top, #ea580c, #f97316)" }}
                    >
                      <AnimatePresence>
                        {hoveredBar === i && (
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded whitespace-nowrap"
                          >
                            ${(h * 1250).toLocaleString()}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
                <div className="flex justify-between mt-1 sm:mt-2 text-[8px] sm:text-xs text-gray-400">
                  <span>Ene</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100">
                <p className="text-xs font-semibold text-gray-700 mb-2 sm:mb-3">Top Productos</p>
                {[
                  { name: "Paracetamol", pct: 92 },
                  { name: "Ibuprofeno", pct: 78 },
                  { name: "Omeprazol", pct: 65 },
                  { name: "Loratadina", pct: 48 },
                ].map((prod, i) => (
                  <motion.div
                    key={prod.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 2 + i * 0.1 }}
                    className="mb-2 last:mb-0"
                  >
                    <div className="flex items-center justify-between mb-0.5 sm:mb-1">
                      <span className="text-[10px] sm:text-xs text-gray-600 truncate">{prod.name}</span>
                      <span className="text-[10px] sm:text-xs font-semibold text-gray-700 flex-shrink-0 ml-2">{prod.pct}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${prod.pct}%` }}
                        transition={{ delay: 2.3 + i * 0.1, duration: 0.8 }}
                        className={`h-full rounded-full ${i === 0 ? "bg-orange-500" : i === 1 ? "bg-blue-500" : i === 2 ? "bg-green-500" : "bg-purple-500"}`}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
              className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100 overflow-x-auto"
            >
              <div className="flex items-center justify-between mb-2 sm:mb-3 min-w-[400px]">
                <p className="text-xs font-semibold text-gray-700">Inventario Reciente</p>
                <span className="text-[10px] sm:text-xs text-orange-600 font-medium cursor-pointer hover:underline flex-shrink-0">Ver todo →</span>
              </div>
              <div className="min-w-[400px]">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-gray-500 border-b border-gray-200">
                      <th className="text-left pb-1 sm:pb-2 font-medium">Producto</th>
                      <th className="text-left pb-1 sm:pb-2 font-medium">SKU</th>
                      <th className="text-right pb-1 sm:pb-2 font-medium">Stock</th>
                      <th className="text-right pb-1 sm:pb-2 font-medium">Precio</th>
                      <th className="text-right pb-1 sm:pb-2 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: "Paracetamol 500mg", sku: "FAR-001", stock: 234, price: "$12.50", status: "ok" },
                      { name: "Ibuprofeno 400mg", sku: "FAR-002", stock: 18, price: "$15.00", status: "low" },
                      { name: "Omeprazol 20mg", sku: "FAR-003", stock: 0, price: "$22.00", status: "out" },
                    ].map((p, i) => (
                      <motion.tr
                        key={p.sku}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 2.7 + i * 0.1 }}
                        className="border-b border-gray-100 last:border-0"
                      >
                        <td className="py-1 sm:py-2 font-medium text-gray-900 text-[10px] sm:text-xs truncate max-w-[80px] sm:max-w-none">{p.name}</td>
                        <td className="py-1 sm:py-2 text-gray-500 text-[10px] sm:text-xs">{p.sku}</td>
                        <td className={`py-1 sm:py-2 text-right font-semibold text-[10px] sm:text-xs ${p.stock === 0 ? "text-red-500" : p.stock < 20 ? "text-orange-500 animate-pulse" : "text-gray-900"}`}>{p.stock}</td>
                        <td className="py-1 sm:py-2 text-right text-gray-700 text-[10px] sm:text-xs">{p.price}</td>
                        <td className="py-1 sm:py-2 text-right">
                          <span className={`px-1 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-xs font-medium ${
                            p.status === "ok" ? "bg-green-100 text-green-700" : p.status === "low" ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"
                          }`}>
                            {p.status === "ok" ? "En stock" : p.status === "low" ? "Stock bajo" : "Agotado"}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <motion.div
        animate={{ y: [-5, 5, -5], rotate: [-3, 3, -3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="hidden sm:block absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-br from-orange-400 to-orange-300 rounded-3xl -z-10 shadow-lg"
      />
      <motion.div
        animate={{ y: [5, -5, 5], rotate: [3, -3, 3] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="hidden sm:block absolute -top-6 -left-6 w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-300 rounded-full -z-10 shadow-lg"
      />
    </motion.div>
  );
}

// ==================== POS MOCK (MODO OSCURO - CORREGIDO) ====================
// ==================== POS MOCK (MODO OSCURO - CARDS CUADRADAS) ====================
function POSMock() {
  const [activePayment, setActivePayment] = useState("Efectivo");
  const [showSuccess, setShowSuccess] = useState(false);
  const [cartItems, setCartItems] = useState([
    { name: "Paracetamol 500mg", qty: 2, price: 12.50 }
  ]);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = subtotal * 0.16;
  const total = subtotal + tax;

  const handlePay = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const updateQty = (index: number, delta: number) => {
    setCartItems(prev => {
      const newItems = [...prev];
      const newQty = newItems[index].qty + delta;
      if (newQty <= 0) {
        newItems.splice(index, 1);
        return newItems;
      }
      newItems[index].qty = newQty;
      return newItems;
    });
  };

  const addToCart = (name: string, price: number) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.name === name);
      if (existing) {
        existing.qty += 1;
        return [...prev];
      }
      return [...prev, { name, qty: 1, price }];
    });
  };

  const products = [
    { name: "Paracetamol", price: 12.50, stock: 234 },
    { name: "Ibuprofeno", price: 15.00, stock: 18 },
    { name: "Omeprazol", price: 22.00, stock: 0 },
    { name: "Loratadina", price: 18.50, stock: 156 },
    { name: "Vitamina C", price: 8.00, stock: 89 },
    { name: "Alcohol 70%", price: 5.50, stock: 120 },
  ];

  // Colores para cada producto (solo borde)
  const productBorderColors: Record<string, string> = {
    "Paracetamol": "border-orange-500/40 hover:border-orange-400",
    "Ibuprofeno": "border-blue-500/40 hover:border-blue-400",
    "Omeprazol": "border-green-500/40 hover:border-green-400",
    "Loratadina": "border-purple-500/40 hover:border-purple-400",
    "Vitamina C": "border-yellow-500/40 hover:border-yellow-400",
    "Alcohol 70%": "border-red-500/40 hover:border-red-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden relative w-full"
    >
      {/* Header */}
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-700/50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs sm:text-sm">K</span>
          </div>
          <div>
            <p className="text-white font-semibold text-xs sm:text-sm">Punto de Venta</p>
            <p className="text-gray-400 text-[8px] sm:text-[10px]">Caja #1 • 10:45 AM</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full"
          />
          <span className="text-green-400 text-[8px] sm:text-[10px] font-medium">En línea</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* Productos - Cards cuadradas */}
        <div className="w-full md:w-7/12 p-3 sm:p-5 border-r border-gray-700/50">
          <div className="relative mb-3 sm:mb-4">
            <Icons.Search className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Buscar producto..." 
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-1.5 sm:py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500/50"
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 gap-2 sm:gap-3">
            {products.map((prod, i) => {
              const borderColor = productBorderColors[prod.name] || "border-gray-600 hover:border-gray-500";
              const isOutOfStock = prod.stock === 0;
              
              return (
                <motion.button
                  key={prod.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: isOutOfStock ? 1 : 1.04 }}
                  whileTap={{ scale: isOutOfStock ? 1 : 0.96 }}
                  disabled={isOutOfStock}
                  onClick={() => !isOutOfStock && addToCart(prod.name, prod.price)}
                  className={`
                    aspect-square rounded-xl text-center transition-all border-2
                    flex flex-col items-center justify-center p-2
                    ${isOutOfStock 
                      ? "bg-gray-800/30 opacity-40 cursor-not-allowed border-gray-700" 
                      : `bg-gray-800/30 ${borderColor} cursor-pointer hover:bg-gray-700/30`
                    }
                  `}
                >
                  {/* Icono de caja - mismo para todos */}
                  <div className={`p-2 sm:p-3 rounded-lg mb-1 sm:mb-2 ${isOutOfStock ? "bg-gray-700/30" : "bg-gray-700/50"}`}>
                    <Icons.MedicineBox className={`w-6 h-6 sm:w-8 sm:h-8 ${isOutOfStock ? "text-gray-500" : "text-orange-400"}`} />
                  </div>
                  
                  {/* Nombre del producto */}
                  <p className="text-[10px] sm:text-xs font-semibold text-white truncate w-full px-1">
                    {prod.name}
                  </p>
                  
                  {/* Precio y stock */}
                  <div className="flex items-center justify-center gap-2 mt-0.5 sm:mt-1 w-full">
                    <span className="text-xs sm:text-sm font-bold text-orange-400">
                      ${prod.price.toFixed(2)}
                    </span>
                    <span className={`text-[7px] sm:text-[9px] font-medium ${
                      isOutOfStock ? "text-red-400" : prod.stock < 20 ? "text-orange-400" : "text-green-400"
                    }`}>
                      {isOutOfStock ? "Agotado" : `${prod.stock}`}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Carrito */}
        <div className="w-full md:w-5/12 p-3 sm:p-5 bg-gray-800/20">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <p className="text-xs sm:text-sm font-semibold text-white">Carrito</p>
            <span className="text-[10px] sm:text-xs text-gray-400">{cartItems.length} items</span>
          </div>

          <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4 max-h-[200px] sm:max-h-[250px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
            {cartItems.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-xs sm:text-sm">
                <Icons.ShoppingCart className="w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-2 opacity-30" />
                <p>Carrito vacío</p>
                <p className="text-[10px] sm:text-xs">Agrega productos</p>
              </div>
            ) : (
              cartItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center justify-between bg-gray-700/30 p-2 sm:p-3 rounded-lg border border-gray-700/50"
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="p-1.5 bg-orange-500/20 rounded-lg flex-shrink-0">
                      <Icons.MedicineBox className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-semibold text-white truncate">{item.name}</p>
                      <div className="flex items-center gap-1 sm:gap-2 mt-0.5">
                        <motion.button 
                          whileTap={{ scale: 0.9 }}
                          onClick={() => updateQty(i, -1)}
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-gray-600/50 flex items-center justify-center text-xs font-bold text-white hover:bg-gray-500/50 transition-colors"
                        >
                          -
                        </motion.button>
                        <span className="text-xs sm:text-sm font-medium text-white">{item.qty}</span>
                        <motion.button 
                          whileTap={{ scale: 0.9 }}
                          onClick={() => updateQty(i, 1)}
                          className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-gray-600/50 flex items-center justify-center text-xs font-bold text-white hover:bg-gray-500/50 transition-colors"
                        >
                          +
                        </motion.button>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-orange-400 flex-shrink-0 ml-2">
                    ${(item.price * item.qty).toFixed(2)}
                  </p>
                </motion.div>
              ))
            )}
          </div>

          <div className="border-t border-gray-700/50 pt-3 sm:pt-4 space-y-1 sm:space-y-2 mb-3 sm:mb-4">
            <div className="flex justify-between text-xs sm:text-sm text-gray-400">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm text-gray-400">
              <span>IVA (16%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base sm:text-lg font-bold pt-1 sm:pt-2 border-t border-gray-700/50">
              <span className="text-white">Total</span>
              <span className="text-orange-400">${total.toFixed(2)}</span>
            </div>
          </div>

          <p className="text-[8px] sm:text-[10px] font-semibold text-gray-400 uppercase mb-1 sm:mb-2">Método de Pago</p>
          <div className="grid grid-cols-2 gap-1 sm:gap-1.5 mb-3 sm:mb-4">
            {["Efectivo", "Tarjeta", "Pago Móvil", "Transferencia"].map((m) => (
              <motion.button
                key={m}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActivePayment(m)}
                className={`p-1.5 sm:p-2 rounded-lg text-[10px] sm:text-xs font-medium transition-all ${
                  activePayment === m 
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/20" 
                    : "bg-gray-700/30 text-gray-400 border border-gray-700 hover:bg-gray-600/30 hover:text-white"
                }`}
              >
                {m}
              </motion.button>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: cartItems.length > 0 ? 1.02 : 1 }}
            whileTap={{ scale: cartItems.length > 0 ? 0.98 : 1 }}
            onClick={handlePay}
            disabled={cartItems.length === 0}
            className={`w-full py-2.5 sm:py-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              cartItems.length > 0 
                ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 shadow-lg shadow-emerald-500/20" 
                : "bg-gray-700/30 text-gray-500 cursor-not-allowed"
            }`}
          >
            COBRAR ${total.toFixed(2)}
          </motion.button>
        </div>
      </div>

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center rounded-2xl z-10 p-4"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="w-14 h-14 sm:w-20 sm:h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4"
              >
                <Icons.Check className="w-7 h-7 sm:w-10 sm:h-10 text-emerald-400" />
              </motion.div>
              <p className="text-lg sm:text-xl font-bold text-white mb-0.5 sm:mb-1">¡Pago exitoso!</p>
              <p className="text-sm sm:text-base text-emerald-400 font-semibold">Total: ${total.toFixed(2)}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ==================== INVENTORY MOCK ====================
function InventoryMock() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);

  const products = [
    { id: 1, name: "Paracetamol 500mg", sku: "FAR-001", category: "Analgésicos", stock: 234, minStock: 50, price: "$12.50", expiry: "2026-12-15", status: "ok" },
    { id: 2, name: "Ibuprofeno 400mg", sku: "FAR-002", category: "Antiinflamatorios", stock: 18, minStock: 30, price: "$15.00", expiry: "2025-08-20", status: "low" },
    { id: 3, name: "Omeprazol 20mg", sku: "FAR-003", category: "Gástricos", stock: 0, minStock: 20, price: "$22.00", expiry: "2026-03-10", status: "out" }
  ];

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = selectedStatus === "all" || p.status === selectedStatus;
    return matchSearch && matchStatus;
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden w-full"
    >
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs sm:text-sm">K</span>
          </div>
          <span className="text-white font-semibold text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">Inventario</span>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-orange-500 text-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-semibold flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
          <Icons.Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Nuevo
        </motion.button>
      </div>

      <div className="flex flex-col sm:flex-row">
        <div className="flex sm:flex-col flex-row sm:w-14 bg-gray-50 border-r border-gray-100 py-2 sm:py-4 px-2 sm:px-0 gap-2 sm:gap-5 justify-around sm:justify-start overflow-x-auto">
          {[<Icons.Home key="h" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.Package key="p" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.Barcode key="b" className="w-4 h-4 sm:w-5 sm:h-5" />, <Icons.Settings key="s" className="w-4 h-4 sm:w-5 sm:h-5" />].map((icon, i) => (
            <motion.div key={i} whileHover={{ scale: 1.15 }} className={`p-1.5 sm:p-2 rounded-lg cursor-pointer transition-colors flex-shrink-0 ${i === 1 ? "bg-orange-100 text-orange-600" : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"}`}>{icon}</motion.div>
          ))}
        </div>

        <div className="flex-1 p-3 sm:p-5 overflow-x-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-5">
            {[
              { label: "Total Productos", value: "12,847", icon: <Icons.Package className="w-3.5 h-3.5 sm:w-5 sm:h-5" />, color: "text-gray-600" },
              { label: "Stock Bajo", value: "23", icon: <Icons.AlertTriangle className="w-3.5 h-3.5 sm:w-5 sm:h-5" />, color: "text-orange-600", pulse: true },
              { label: "Agotados", value: "5", icon: <Icons.X className="w-3.5 h-3.5 sm:w-5 sm:h-5" />, color: "text-red-600" },
              { label: "Valor Total", value: "$342K", icon: <Icons.DollarSign className="w-3.5 h-3.5 sm:w-5 sm:h-5" />, color: "text-green-600" },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -2 }}
                className="bg-gray-50 rounded-xl p-2 sm:p-3 border border-gray-100 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1 sm:mb-2">
                  <span className={item.color}>{item.icon}</span>
                </div>
                <p className={`text-base sm:text-lg font-bold text-gray-900 ${item.pulse ? "animate-pulse" : ""}`}>{item.value}</p>
                <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 truncate">{item.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
            <div className="flex-1 min-w-[120px] relative">
              <Icons.Search className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-1.5 sm:py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
            </div>
            <div className="flex flex-wrap gap-0.5 sm:gap-1 bg-gray-100 rounded-lg p-0.5">
              {[{ value: "all", label: "Todos" }, { value: "ok", label: "Stock" }, { value: "low", label: "Bajo" }, { value: "out", label: "Agot." }].map((s) => (
                <motion.button
                  key={s.value}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedStatus(s.value)}
                  className={`px-2 sm:px-3 py-0.5 sm:py-1.5 rounded-md text-[10px] sm:text-xs font-medium transition-all ${selectedStatus === s.value ? "bg-white text-orange-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                >
                  {s.label}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl border border-gray-100 overflow-x-auto">
            <div className="min-w-[500px]">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gray-100 text-gray-600 text-[10px] sm:text-xs uppercase">
                    <th className="text-left p-2 sm:p-3 font-semibold">Producto</th>
                    <th className="text-left p-2 sm:p-3 font-semibold">SKU</th>
                    <th className="text-right p-2 sm:p-3 font-semibold">Stock</th>
                    <th className="text-right p-2 sm:p-3 font-semibold">Precio</th>
                    <th className="text-left p-2 sm:p-3 font-semibold hidden sm:table-cell">Vencimiento</th>
                    <th className="text-center p-2 sm:p-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <motion.tr
                      key={p.id}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ backgroundColor: "rgba(249,115,22,0.03)" }}
                      onClick={() => setSelectedProduct(selectedProduct === p.id ? null : p.id)}
                      className="border-b border-gray-100 last:border-0 cursor-pointer"
                    >
                      <td className="p-2 sm:p-3 font-medium text-gray-900 text-[10px] sm:text-xs truncate max-w-[80px] sm:max-w-none">{p.name}</td>
                      <td className="p-2 sm:p-3 text-gray-500 font-mono text-[10px] sm:text-xs">{p.sku}</td>
                      <td className={`p-2 sm:p-3 text-right font-semibold text-[10px] sm:text-xs ${p.stock === 0 ? "text-red-600" : p.stock < p.minStock ? "text-orange-600" : "text-gray-900"}`}>
                        {p.stock}
                      </td>
                      <td className="p-2 sm:p-3 text-right text-gray-700 text-[10px] sm:text-xs">{p.price}</td>
                      <td className="p-2 sm:p-3 text-gray-500 text-[10px] sm:text-xs hidden sm:table-cell">{p.expiry}</td>
                      <td className="p-2 sm:p-3 text-center">
                        <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-xs font-medium ${
                          p.status === "ok" ? "bg-green-100 text-green-700" : p.status === "low" ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"
                        }`}>
                          {p.status === "ok" ? "Stock" : p.status === "low" ? "Bajo" : "Agot."}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <AnimatePresence>
            {selectedProduct && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-3 bg-gray-50 rounded-xl border border-gray-200 p-3 sm:p-4 overflow-hidden"
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-xs sm:text-sm">
                  <div><span className="text-gray-500">Stock Mín.:</span> <span className="font-semibold">30 unids.</span></div>
                  <div><span className="text-gray-500">Proveedor:</span> <span className="font-semibold">Dist. Nacional</span></div>
                  <div><span className="text-gray-500">Últ. Compra:</span> <span className="font-semibold">15/12/23</span></div>
                  <div><span className="text-gray-500">Rotación:</span> <span className="font-semibold text-green-600">Alta (+24%)</span></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

// ==================== CRM MOCK ====================
function CRMMock() {
  const [activeTab, setActiveTab] = useState("clientes");

  const customers = [
    { name: "María Pérez", phone: "+58 412-1234567", purchases: "$12,450", visits: 45, segment: "VIP", status: "active" },
    { name: "Juan López", phone: "+58 414-7654321", purchases: "$8,320", visits: 32, segment: "Frecuente", status: "active" },
    { name: "Ana Martínez", phone: "+58 416-9876543", purchases: "$15,700", visits: 58, segment: "VIP", status: "active" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden w-full"
    >
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs sm:text-sm">K</span>
          </div>
          <span className="text-white font-semibold text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">CRM</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-blue-500 text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[8px] sm:text-xs font-semibold flex items-center gap-0.5 sm:gap-1">
            <Icons.Mail className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> <span className="hidden sm:inline">Campaña</span>
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-orange-500 text-white px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[8px] sm:text-xs font-semibold flex items-center gap-0.5 sm:gap-1">
            <Icons.Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> <span className="hidden sm:inline">Nuevo</span>
          </motion.button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row">
        <div className="flex sm:flex-col flex-row sm:w-14 bg-gray-50 border-r border-gray-100 py-2 sm:py-4 px-2 sm:px-0 gap-2 sm:gap-5 justify-around sm:justify-start overflow-x-auto">
          {[
            { icon: <Icons.Users className="w-4 h-4 sm:w-5 sm:h-5" />, tab: "clientes", active: activeTab === "clientes" },
            { icon: <Icons.Mail className="w-4 h-4 sm:w-5 sm:h-5" />, tab: "chat", active: activeTab === "chat" },
            { icon: <Icons.BarChart className="w-4 h-4 sm:w-5 sm:h-5" />, tab: "stats", active: activeTab === "stats" },
            { icon: <Icons.Settings className="w-4 h-4 sm:w-5 sm:h-5" />, tab: "config", active: activeTab === "config" },
          ].map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.15 }}
              onClick={() => setActiveTab(item.tab)}
              className={`p-1.5 sm:p-2 rounded-lg cursor-pointer transition-colors flex-shrink-0 ${item.active ? "bg-orange-100 text-orange-600" : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"}`}
            >
              {item.icon}
            </motion.div>
          ))}
        </div>

        <div className="flex-1 p-3 sm:p-5 overflow-x-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-5">
            {[
              { label: "Total Clientes", value: "3,942", icon: <Icons.Users className="w-3.5 h-3.5 sm:w-5 sm:h-5" /> },
              { label: "Nuevos (Mes)", value: "+128", icon: <Icons.TrendingUp className="w-3.5 h-3.5 sm:w-5 sm:h-5" /> },
              { label: "Retención", value: "94%", icon: <Icons.Check className="w-3.5 h-3.5 sm:w-5 sm:h-5" /> },
              { label: "Valor Prom.", value: "$215", icon: <Icons.DollarSign className="w-3.5 h-3.5 sm:w-5 sm:h-5" /> },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -2 }}
                className="bg-gray-50 rounded-xl p-2 sm:p-3 border border-gray-100 cursor-pointer"
              >
                <span className="text-orange-600 mb-0.5 sm:mb-2 block">{stat.icon}</span>
                <p className="text-base sm:text-lg font-bold text-gray-900">{stat.value}</p>
                <p className="text-[10px] sm:text-xs text-gray-500 truncate">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4">
            {[
              { name: "VIP", count: 245, color: "bg-purple-100 text-purple-700" },
              { name: "Frecuente", count: 892, color: "bg-blue-100 text-blue-700" },
              { name: "Ocasional", count: 1890, color: "bg-gray-100 text-gray-700" },
              { name: "Nuevo", count: 915, color: "bg-green-100 text-green-700" },
            ].map((seg) => (
              <span key={seg.name} className={`px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-[8px] sm:text-xs font-medium ${seg.color}`}>
                {seg.name} ({seg.count})
              </span>
            ))}
          </div>

          <div className="bg-gray-50 rounded-xl border border-gray-100 overflow-x-auto">
            <div className="min-w-[500px]">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gray-100 text-gray-600 text-[10px] sm:text-xs uppercase">
                    <th className="text-left p-2 sm:p-3 font-semibold">Cliente</th>
                    <th className="text-left p-2 sm:p-3 font-semibold hidden sm:table-cell">Teléfono</th>
                    <th className="text-right p-2 sm:p-3 font-semibold">Compras</th>
                    <th className="text-center p-2 sm:p-3 font-semibold hidden sm:table-cell">Visitas</th>
                    <th className="text-center p-2 sm:p-3 font-semibold">Segmento</th>
                    <th className="text-center p-2 sm:p-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c, i) => (
                    <motion.tr
                      key={c.name}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ backgroundColor: "rgba(249,115,22,0.03)" }}
                      className="border-b border-gray-100 last:border-0 cursor-pointer"
                    >
                      <td className="p-2 sm:p-3">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white text-[8px] sm:text-xs font-bold flex-shrink-0"
                          >
                            {c.name.split(" ").map((n: string) => n[0]).join("")}
                          </motion.div>
                          <span className="font-semibold text-gray-900 text-[10px] sm:text-xs truncate max-w-[60px] sm:max-w-none">{c.name}</span>
                        </div>
                      </td>
                      <td className="p-2 sm:p-3 text-gray-500 text-[10px] sm:text-xs hidden sm:table-cell">{c.phone}</td>
                      <td className="p-2 sm:p-3 text-right font-semibold text-gray-900 text-[10px] sm:text-xs">{c.purchases}</td>
                      <td className="p-2 sm:p-3 text-center text-gray-700 text-[10px] sm:text-xs hidden sm:table-cell">{c.visits}</td>
                      <td className="p-2 sm:p-3 text-center">
                        <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-xs font-medium ${
                          c.segment === "VIP" ? "bg-purple-100 text-purple-700" : c.segment === "Frecuente" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
                        }`}>{c.segment}</span>
                      </td>
                      <td className="p-2 sm:p-3 text-center">
                        <span className={`inline-flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-xs ${c.status === "active" ? "text-green-600" : "text-red-500"}`}>
                          <motion.span
                            animate={{ scale: c.status === "active" ? [1, 1.3, 1] : 1 }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${c.status === "active" ? "bg-green-500" : "bg-red-500"}`}
                          />
                          {c.status === "active" ? "Activo" : "Inact."}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function MegaMenu({ links, isOpen, onClose }: { links: any[]; isOpen: boolean; onClose: () => void }) {
  if (!links || links.length === 0) return null;
  
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
          className="absolute top-full left-0 mt-2 w-[420px] bg-white rounded-xl shadow-2xl border border-gray-100 p-3 z-50"
          onMouseLeave={onClose}
        >
          <div className="grid gap-1">
            {links.map((link: any) => (
              <a key={link.title} href="#" className="flex items-start gap-3 p-3 rounded-lg hover:bg-orange-50 transition-colors group">
                <div>
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-orange-600">{link.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{link.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ==================== COMPONENTE PRINCIPAL ====================
export default function KlippLandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<number | null>(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "quarterly" | "annual">("monthly");
  const menuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setActiveTestimonial((prev) => (prev + 1) % testimonials.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const handleMenuEnter = (label: string) => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setActiveMenu(label);
  };

  const handleMenuLeave = () => {
    menuTimeoutRef.current = setTimeout(() => setActiveMenu(null), 150);
  };

  const features = [
    { key: "dashboard", title: "Panel de Control Inteligente", desc: "Visualiza el estado de tu negocio en tiempo real con dashboards personalizables, KPIs en vivo y alertas inteligentes.", tag: "KPIs en tiempo real", icon: <Icons.BarChart className="w-5 h-5" />, color: "text-orange-600", mock: "dashboard" as const },
    { key: "inventory", title: "Inventario Avanzado", desc: "Gestiona múltiples almacenes con alertas de stock bajo, control de lotes, fechas de vencimiento y códigos de barras.", tag: "Multi-almacén", icon: <Icons.Package className="w-5 h-5" />, color: "text-blue-600", mock: "inventory" as const },
    { key: "pos", title: "Punto de Venta Ágil", desc: "Sistema POS rápido e intuitivo con múltiples métodos de pago, facturación electrónica y búsqueda instantánea.", tag: "POS integrado", icon: <Icons.CreditCard className="w-5 h-5" />, color: "text-green-600", mock: "pos" as const },
    { key: "crm", title: "CRM Integrado", desc: "Conoce a tus clientes, segmenta tu base de datos y automatiza campañas de WhatsApp y SMS.", tag: "Base de clientes", icon: <Icons.Users className="w-5 h-5" />, color: "text-purple-600", mock: "crm" as const },
  ];

  const mockComponents: Record<string, React.ComponentType> = {
    dashboard: DashboardProMock,
    inventory: InventoryMock,
    pos: POSMock,
    crm: CRMMock,
  };

  return (
    <div className={`min-h-screen bg-[#FFF8F0] ${inter.className}`}>
      <motion.div className="fixed top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 origin-left z-50" style={{ scaleX }} />

      <div className="bg-[#1A73E8] text-white text-center py-2 sm:py-3 px-4 text-xs sm:text-sm font-medium">
        <p>🚀 Nuevo: Integración con WhatsApp Business — <a href="#" className="underline font-semibold">Descubre más →</a></p>
      </div>

      <header className={`sticky top-0 z-40 transition-all duration-300 ${scrollY > 10 ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100" : "bg-[#FFF8F0]"}`}>
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 sm:px-6 py-3 sm:py-4 lg:px-12">
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/20 group-hover:shadow-lg transition-all">
              <span className="text-white font-bold text-base sm:text-xl">K</span>
            </div>
            <span className="text-xl sm:text-2xl font-extrabold text-gray-900">Klipp<span className="text-orange-500">.</span>lat</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-0">
            {navigationLinks.map((item) => (
              <div key={item.label} className="relative" onMouseEnter={() => handleMenuEnter(item.label)} onMouseLeave={handleMenuLeave}>
                <a href="#" className={`flex items-center gap-1 px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm font-medium rounded-lg transition-colors ${activeMenu === item.label ? "text-orange-600 bg-orange-50" : "text-gray-600 hover:text-orange-600 hover:bg-orange-50/50"}`}>
                  {item.label}
                  {item.links?.length > 0 && <Icons.ChevronDown className={`w-3 h-3 transition-transform ${activeMenu === item.label ? "rotate-180" : ""}`} />}
                </a>
                <MegaMenu links={item.links} isOpen={activeMenu === item.label} onClose={handleMenuLeave} />
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/signin" className="hidden lg:block text-xs lg:text-sm font-medium text-gray-600 hover:text-orange-600 px-2 lg:px-3 py-1.5 lg:py-2">Iniciar sesión</Link>
            <Link href="/signup" className="hidden sm:inline-flex bg-white text-orange-600 border-2 border-orange-500 px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-lg text-[10px] sm:text-sm font-semibold hover:bg-orange-500 hover:text-white transition-all whitespace-nowrap">
              HABLAR CON VENTAS
            </Link>
            <Link href="/signup" className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-lg text-[10px] sm:text-sm font-semibold hover:from-orange-600 hover:to-orange-700 transition-all shadow-md whitespace-nowrap">
              PROBAR GRATIS
            </Link>
            <button className="lg:hidden p-1.5 sm:p-2 text-gray-600" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <Icons.X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Icons.Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="lg:hidden bg-white border-t overflow-hidden">
              <div className="px-4 sm:px-6 py-4 space-y-3">
                {navigationLinks.map((item) => (
                  <div key={item.label}>
                    <p className="text-sm font-semibold text-gray-900 py-2">{item.label}</p>
                    {item.links?.map((link: any) => <a key={link.title} href="#" className="block py-2 pl-4 text-sm text-gray-600">{link.title}</a>)}
                  </div>
                ))}
                <div className="pt-4 space-y-2 border-t">
                  <Link href="/signin" className="block w-full text-center py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg">Iniciar sesión</Link>
                  <Link href="/signup" className="block w-full text-center py-3 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg">PROBAR GRATIS</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* ==================== HERO ==================== */}
        <section className="bg-[#FFF8F0] pt-12 sm:pt-16 pb-16 sm:pb-20 lg:pt-24 lg:pb-32 relative overflow-hidden">
          <div className="absolute top-20 right-0 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-orange-200/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-blue-200/10 rounded-full blur-3xl pointer-events-none" />

          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12 relative">
            <div className="text-center max-w-4xl mx-auto mb-8 sm:mb-12 lg:mb-16">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-2 bg-white rounded-full px-3 sm:px-4 py-1.5 sm:py-2 shadow-sm border border-orange-100 mb-4 sm:mb-6">
                <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }} className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-orange-500 rounded-full" />
                <span className="text-[10px] sm:text-sm font-medium text-gray-600">Plataforma SaaS multi-tenant</span>
              </motion.div>
              
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl 2xl:text-7xl font-extrabold text-gray-900 leading-[1.08] tracking-tight">
                Centraliza tu negocio en{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">un solo lugar</span>
              </motion.h1>
              
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="mt-4 sm:mt-6 text-base sm:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed px-2">
                Klipp unifica inventario, ventas, finanzas y clientes en una plataforma diseñada para que tu negocio crezca de forma ordenada y eficiente.
              </motion.p>
              
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center px-4 sm:px-0">
                <Link href="/signup" className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 sm:px-8 py-3 sm:py-4 rounded-xl text-xs sm:text-base font-semibold hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/20">
                  COMENZAR PRUEBA GRATUITA <Icons.ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
                <Link href="#demo" className="inline-flex items-center justify-center gap-2 bg-white text-orange-600 border-2 border-orange-500 px-4 sm:px-8 py-3 sm:py-4 rounded-xl text-xs sm:text-base font-semibold hover:bg-orange-500 hover:text-white transition-all">
                  <Icons.Play className="w-4 h-4 sm:w-5 sm:h-5" /> VER DEMO
                </Link>
              </motion.div>
              
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-4 sm:mt-6 text-xs sm:text-sm text-gray-500">
                <Icons.Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 inline text-green-500 mr-1" /> 14 días gratis · Sin tarjeta de crédito · Cancela cuando quieras
              </motion.p>
            </div>

            <HeroDashboardMock />
          </div>
        </section>

        {/* ==================== LOGOS ==================== */}
        <section className="bg-white py-10 sm:py-14 border-y border-gray-100">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12">
            <p className="text-center text-[10px] sm:text-xs font-semibold text-gray-400 uppercase tracking-widest mb-6 sm:mb-10">Más de 3,200 empresas confían en Klipp</p>
            <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
              <motion.div className="flex gap-6 sm:gap-12 whitespace-nowrap" animate={prefersReducedMotion ? {} : { x: ["0%", "-50%"] }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }}>
                {[...partnerLogos, ...partnerLogos].map((name, i) => (
                  <span key={`${name}-${i}`} className="text-xs sm:text-sm font-semibold text-gray-400 hover:text-orange-500 transition-colors cursor-default shrink-0">{name}</span>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ==================== MÉTRICAS ==================== */}
        <section className="bg-[#FFF8F0] py-14 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10">
              {metrics.map((metric, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="text-center">
                  <motion.p className="text-4xl sm:text-6xl lg:text-7xl font-extrabold bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent mb-2 sm:mb-4" whileHover={{ scale: 1.05 }}>{metric.value}</motion.p>
                  <p className="text-sm sm:text-lg text-gray-600 max-w-xs mx-auto px-4 sm:px-0">{metric.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== FUNCIONALIDADES CON MOCKS ==================== */}
        <section className="py-16 sm:py-24 lg:py-32 bg-white">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true }} 
              className="mb-12 sm:mb-16"
            >
              <p className="text-sm font-semibold text-orange-600 uppercase tracking-wider mb-3 text-center lg:text-left">
                Funcionalidades
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 text-center lg:text-left">
                Lo que Klipp puede hacer por tu empresa
              </h2>
            </motion.div>

            {features.map((feature, i) => {
              const MockComponent = mockComponents[feature.mock];
              const isEven = i % 2 === 0;
              
              return (
                <motion.div
                  key={feature.key}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col lg:flex-row lg:items-stretch gap-6 lg:gap-10 xl:gap-14 mb-16 sm:mb-20 lg:mb-28 last:mb-0"
                >
                  <div className={`lg:w-[40%] lg:min-h-[500px] flex flex-col justify-center ${isEven ? "lg:order-1" : "lg:order-2"}`}>
                    <div className="space-y-4 sm:space-y-5">
                      <span className={`inline-flex items-center gap-2 text-sm font-semibold ${feature.color}`}>
                        <span className="p-1.5 bg-orange-50 rounded-lg">{feature.icon}</span>
                        <span className="text-xs sm:text-sm uppercase tracking-wider">{feature.tag}</span>
                      </span>
                      <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight">
                        {feature.title}
                      </h3>
                      <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                        {feature.desc}
                      </p>
                      <a 
                        href="#" 
                        className="inline-flex items-center gap-2 text-orange-600 font-semibold hover:text-orange-700 transition-colors group text-sm sm:text-base"
                      >
                        Más información 
                        <Icons.ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    </div>
                  </div>

                  <div className={`lg:w-[60%] ${isEven ? "lg:order-2" : "lg:order-1"}`}>
                    <div className="w-full h-full min-h-[400px] lg:min-h-[500px] flex items-center">
                      <div className="w-full">
                        {MockComponent && <MockComponent />}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ==================== PLANES ==================== */}
        <section id="planes" className="bg-[#FFF8F0] py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12 sm:mb-16">
              <p className="text-sm font-semibold text-orange-600 uppercase tracking-wider mb-3">Planes</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3 sm:mb-4">Planes que crecen contigo</h2>
              <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8">Prueba Klipp gratis por 14 días. Sin compromisos.</p>
              <div className="inline-flex items-center gap-2 sm:gap-3 bg-white rounded-xl p-1 border border-gray-200 shadow-sm flex-wrap justify-center">
                {[{ value: "monthly", label: "Mensual" }, { value: "quarterly", label: "Trimestral" }, { value: "annual", label: "Anual" }].map((period) => (
                  <button key={period.value} onClick={() => setBillingPeriod(period.value as any)} className={`px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${billingPeriod === period.value ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"}`}>
                    {period.label}{period.value === "annual" && <span className="ml-1 text-[8px] sm:text-xs bg-green-100 text-green-700 px-1 py-0.5 rounded-full">-35%</span>}
                  </button>
                ))}
              </div>
            </motion.div>

            <div className="grid gap-4 sm:gap-6 lg:grid-cols-3 max-w-5xl mx-auto">
              {plans.map((plan, i) => (
                <motion.div key={plan.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} onMouseEnter={() => setHoveredPlan(i)} onMouseLeave={() => setHoveredPlan(null)}
                  className={`relative rounded-2xl p-6 sm:p-8 transition-all duration-300 ${plan.highlight ? "bg-white border-2 border-orange-500 shadow-xl shadow-orange-500/10 lg:scale-[1.03]" : "bg-white border border-gray-200 shadow-sm hover:border-orange-200"}`}>
                  {plan.highlight && <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 sm:px-5 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold shadow-lg whitespace-nowrap">MÁS POPULAR</div>}
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">{plan.desc}</p>
                  <div className="mb-4 sm:mb-6">
                    <AnimatePresence mode="wait">
                      <motion.div key={billingPeriod} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <span className="text-3xl sm:text-5xl font-extrabold text-gray-900">${billingPeriod === "annual" ? Math.round(Number(plan.price) * 0.65) : billingPeriod === "quarterly" ? Math.round(Number(plan.price) * 0.85) : plan.price}</span>
                        <span className="text-gray-500 text-base sm:text-lg">/mes</span>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                    {plan.features.map((f) => <li key={f} className="flex items-start gap-2 text-xs sm:text-sm text-gray-600"><Icons.Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-500 flex-shrink-0 mt-0.5" />{f}</li>)}
                  </ul>
                  <Link href="/signup" className={`block w-full text-center py-2.5 sm:py-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${plan.highlight ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 shadow-md" : hoveredPlan === i ? "bg-orange-500 text-white" : "bg-white text-orange-600 border-2 border-orange-500 hover:bg-orange-500 hover:text-white"}`}>
                    {plan.cta}
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== TESTIMONIOS ==================== */}
        <section className="bg-white py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8 sm:mb-12 text-center lg:text-left">
              <p className="text-sm font-semibold text-orange-600 uppercase tracking-wider mb-3">Testimonios</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900">Lo que dicen nuestros clientes</h2>
            </motion.div>
            <div className="relative max-w-4xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div key={activeTestimonial} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-[#FFF8F0] rounded-2xl p-6 sm:p-8 lg:p-10 border border-orange-100">
                  <div className="flex gap-0.5 sm:gap-1 mb-3 sm:mb-4">{[...Array(5)].map((_, j) => <Icons.Star key={j} className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />)}</div>
                  <blockquote className="text-base sm:text-lg lg:text-xl text-gray-700 leading-relaxed mb-4 sm:mb-6">&ldquo;{testimonials[activeTestimonial].quote}&rdquo;</blockquote>
                  <p className="font-bold text-gray-900 text-sm sm:text-base">{testimonials[activeTestimonial].author}</p>
                  <p className="text-xs sm:text-sm text-gray-500">{testimonials[activeTestimonial].role}</p>
                </motion.div>
              </AnimatePresence>
              <div className="flex justify-center gap-1.5 sm:gap-2 mt-4 sm:mt-6">
                {testimonials.map((_, i) => (
                  <button key={i} onClick={() => setActiveTestimonial(i)} className={`h-1.5 sm:h-2 rounded-full transition-all duration-500 ${i === activeTestimonial ? "w-6 sm:w-10 bg-orange-500" : "w-4 sm:w-6 bg-gray-300"}`} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== FAQ ==================== */}
        <section className="bg-[#FFF8F0] py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-12">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10 sm:mb-14">
              <p className="text-sm font-semibold text-orange-600 uppercase tracking-wider mb-3">FAQ</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900">Preguntas frecuentes</h2>
            </motion.div>
            <div className="space-y-2 sm:space-y-3">
              {faq.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-orange-200">
                  <button onClick={() => setActiveFaq(activeFaq === i ? null : i)} className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-orange-50/30">
                    <span className="font-semibold text-gray-900 pr-4 text-sm sm:text-base">{item.q}</span>
                    <motion.span animate={{ rotate: activeFaq === i ? 45 : 0 }} className="text-xl sm:text-2xl text-gray-400 flex-shrink-0">+</motion.span>
                  </button>
                  <AnimatePresence>
                    {activeFaq === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <p className="px-4 sm:px-5 pb-4 sm:pb-5 text-gray-600 text-sm sm:text-base">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== CTA ==================== */}
        <section className="bg-gradient-to-br from-[#1A73E8] via-[#1557B0] to-[#0F3D7A] py-16 sm:py-24 lg:py-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-orange-500/10 rounded-full blur-3xl" />
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12 text-center relative">
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-3xl sm:text-4xl lg:text-6xl font-extrabold text-white mb-4 sm:mb-6">Comienza tu prueba gratuita hoy</motion.h2>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-base sm:text-lg lg:text-xl text-blue-100 max-w-2xl mx-auto mb-6 sm:mb-10 px-4">14 días completos. Sin tarjeta de crédito.</motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4 sm:px-0">
              <Link href="/signup" className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl text-sm sm:text-base font-semibold hover:from-orange-600 hover:to-orange-700 shadow-lg">PROBAR GRATIS</Link>
              <Link href="/contact" className="border-2 border-white/30 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl text-sm sm:text-base font-semibold hover:bg-white/10">HABLAR CON VENTAS</Link>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-12">
          <div className="grid gap-8 sm:gap-10 grid-cols-2 sm:grid-cols-2 lg:grid-cols-5">
            <div className="col-span-2 sm:col-span-2 lg:col-span-2">
              <div className="flex items-center gap-2.5 mb-3 sm:mb-4">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center"><span className="text-white font-bold text-base sm:text-xl">K</span></div>
                <span className="text-xl sm:text-2xl font-extrabold">Klipp<span className="text-orange-500">.</span>lat</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-400 max-w-xs">Plataforma SaaS para gestión integral de negocios.</p>
            </div>
            {[{ title: "Producto", links: ["Funcionalidades", "Planes", "Seguridad"] }, { title: "Soluciones", links: ["Farmacias", "Retail", "Restaurantes"] }, { title: "Recursos", links: ["Blog", "Documentación", "Soporte"] }].map((col) => (
              <div key={col.title}>
                <h4 className="text-xs sm:text-sm font-semibold mb-3 sm:mb-4 uppercase tracking-wider text-gray-300">{col.title}</h4>
                <div className="space-y-2 text-xs sm:text-sm text-gray-400">{col.links.map((link) => <a key={link} href="#" className="block hover:text-orange-400">{link}</a>)}</div>
              </div>
            ))}
          </div>
          <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-gray-500">
            <p>© 2026 Klipp Technologies, Inc.</p>
            <div className="flex gap-4 sm:gap-6"><a href="#" className="hover:text-gray-300">Privacidad</a><a href="#" className="hover:text-gray-300">Términos</a></div>
          </div>
        </div>
      </footer>
    </div>
  );
}