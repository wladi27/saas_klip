import GridShape from "@/components/common/GridShape";
import ThemeTogglerTwo from "@/components/common/ThemeTogglerTwo";
import { ThemeProvider } from "@/context/ThemeContext";
import Link from "next/link";
import React from "react";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"] });

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`min-h-screen bg-[#FFF8F0] ${inter.className}`}>
      <ThemeProvider>
        {/* Fondo decorativo - igual que la landing */}
        <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-orange-200/10 rounded-full blur-3xl pointer-events-none" />
        <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-blue-200/5 rounded-full blur-3xl pointer-events-none" />
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-100/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex lg:flex-row w-full min-h-screen">
          {/* Panel izquierdo - Formulario (children) */}
          <div className="lg:w-1/2 w-full flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
            <div className="w-full max-w-md">
              {children}
            </div>
          </div>

          {/* Panel derecho - Branding */}
          <div className="lg:w-1/2 w-full min-h-screen bg-gradient-to-br from-orange-50/80 via-white to-orange-50/40 lg:flex items-center justify-center hidden">
            <div className="relative items-center justify-center flex z-1 p-12">
              <GridShape />
              
              <div className="flex flex-col items-center max-w-md relative">
                {/* Logo Klipp - sin duplicar */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <span className="text-white font-extrabold text-3xl">K</span>
                  </div>
                  <span className="text-2xl font-extrabold text-gray-900">
                    Klipp<span className="text-orange-500">.</span>lat
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-gray-900 text-center mb-3">
                  Centraliza tu negocio
                </h3>
                
                <p className="text-center text-gray-500 text-sm leading-relaxed max-w-xs">
                  Klipp unifica inventario, ventas, finanzas y clientes en una plataforma diseñada para que tu negocio crezca.
                </p>

                {/* Features */}
                <div className="mt-6 w-full space-y-2.5">
                  {[
                    "Control de inventario en tiempo real",
                    "Múltiples métodos de pago",
                    "Reportes y analytics avanzados",
                    "CRM integrado con clientes",
                  ].map((text, index) => (
                    <div 
                      key={index}
                      className="flex items-center gap-3 text-sm text-gray-600 bg-white/80 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-orange-100/50 shadow-sm"
                    >
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center">
                        <svg className="w-3 h-3 text-orange-500" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </div>
                      {text}
                    </div>
                  ))}
                </div>

                {/* Badges de seguridad */}
                <div className="mt-6 pt-4 border-t border-orange-100/50 flex items-center justify-center gap-4 w-full">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    AES-256
                  </div>
                  <span className="w-px h-4 bg-orange-200/50" />
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    SOC 2
                  </div>
                  <span className="w-px h-4 bg-orange-200/50" />
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                    </svg>
                    99.99% uptime
                  </div>
                </div>

                <p className="text-[10px] text-gray-300 mt-4">
                  Klipp v2.0 • SaaS multi-tenant
                </p>
              </div>
            </div>
          </div>

          {/* Theme Toggler */}
          
        </div>
      </ThemeProvider>
    </div>
  );
}