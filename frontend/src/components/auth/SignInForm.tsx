"use client";

import { useAuth } from "@/context/AuthContext";
import { loginUser, persistAuthSession } from "@/services/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";

// ==================== ICONOS SVG ====================
const Icons = {
  Check: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  ArrowRight: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
    </svg>
  ),
  AlertCircle: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
};

export default function SignInForm() {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const result = await loginUser(email, password);

      if (result.success) {
        await refreshSession();
        router.replace("/dashboard");
        return;
      }

      setErrorMessage(result.message || "No se pudo iniciar sesión");
    } catch (error) {
      setErrorMessage(
        error instanceof Error 
          ? error.message 
          : "Error de conexión. Intente nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* Enlace para volver */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-orange-600 group mb-6"
      >
        <ChevronLeftIcon className="w-4 h-4" />
        <span className="group-hover:translate-x-[-2px] transition-transform">Volver al inicio</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Encabezado - sin logo duplicado */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">
            Bienvenido de vuelta
          </h1>
          <p className="text-sm text-gray-500">
            Ingresa tus credenciales para acceder a tu cuenta
          </p>
        </div>

        {/* Mensaje de error */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              <div className="flex items-start gap-2.5">
                <Icons.AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Campo de Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Correo electrónico <span className="text-red-500">*</span>
            </label>
            <div className={`relative rounded-xl border-2 transition-all duration-200 ${
              focusedField === "email" 
                ? "border-orange-400 shadow-sm shadow-orange-100" 
                : errorMessage 
                  ? "border-red-300" 
                  : "border-gray-200"
            }`}>
              <input
                type="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                className="w-full px-4 py-3 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none rounded-xl text-sm"
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Campo de Contraseña */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-semibold text-gray-700">
                Contraseña <span className="text-red-500">*</span>
              </label>
              <Link
                href="/recuperar-contrasena"
                className="text-xs text-orange-600 hover:text-orange-700 font-medium transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className={`relative rounded-xl border-2 transition-all duration-200 ${
              focusedField === "password" 
                ? "border-orange-400 shadow-sm shadow-orange-100" 
                : errorMessage 
                  ? "border-red-300" 
                  : "border-gray-200"
            }`}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                className="w-full px-4 py-3 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none rounded-xl text-sm pr-12"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeIcon className="w-5 h-5" /> : <EyeCloseIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Recordar sesión */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsChecked(!isChecked)}
              className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                isChecked 
                  ? "bg-orange-500 border-orange-500" 
                  : "border-gray-300 hover:border-orange-400"
              }`}
            >
              {isChecked && <Icons.Check className="w-3.5 h-3.5 text-white" />}
            </button>
            <span className="text-sm text-gray-600">
              Mantener sesión iniciada
            </span>
          </div>

          {/* Botón de envío */}
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
            className={`w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all ${
              isSubmitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20"
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Iniciando sesión...
              </span>
            ) : (
              "Iniciar sesión"
            )}
          </motion.button>
        </form>

        {/* Enlace para registrarse */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            ¿No tienes una cuenta?{" "}
            <Link
              href="/signup"
              className="text-orange-600 hover:text-orange-700 font-semibold transition-colors"
            >
              Crear cuenta gratis
              <Icons.ArrowRight className="w-4 h-4 inline ml-1" />
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}