"use client";

import { useAuth } from "@/context/AuthContext";
import { persistAuthSession, registerUser } from "@/services/auth";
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
  CheckCircle: ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
};

export default function SignUpForm() {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Validar fortaleza de contraseña
  const checkPasswordStrength = (pass: string) => {
    let strength = 0;
    if (pass.length >= 8) strength++;
    if (/[A-Z]/.test(pass)) strength++;
    if (/[a-z]/.test(pass)) strength++;
    if (/\d/.test(pass)) strength++;
    if (/[@$!%*?&.]/.test(pass)) strength++;
    setPasswordStrength(strength);
    return strength;
  };

  // Validar formulario antes de enviar
  const validateForm = (): string | null => {
    if (!name || name.trim().length < 2) {
      return "El nombre debe tener al menos 2 caracteres";
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Ingresa un correo electrónico válido";
    }
    if (password.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres";
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.])/.test(password)) {
      return "La contraseña debe contener mayúsculas, minúsculas, números y caracteres especiales";
    }
    if (password !== confirmPassword) {
      return "Las contraseñas no coinciden";
    }
    if (!isChecked) {
      return "Debes aceptar los términos y condiciones";
    }
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await registerUser(name, email, password);

      if (result.success) {
        await refreshSession();
        setSuccessMessage("¡Cuenta creada exitosamente! Redirigiendo...");
        setTimeout(() => {
          router.replace("/dashboard");
        }, 300);
        return;
      }

      setErrorMessage(result.message || "No se pudo crear la cuenta");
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

  const strengthLabels = ["Muy débil", "Débil", "Regular", "Buena", "Excelente"];
  const strengthColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-400",
    "bg-green-500",
  ];

  const passwordRequirements = [
    { label: "Mínimo 8 caracteres", check: (p: string) => p.length >= 8 },
    { label: "Una mayúscula", check: (p: string) => /[A-Z]/.test(p) },
    { label: "Una minúscula", check: (p: string) => /[a-z]/.test(p) },
    { label: "Un número", check: (p: string) => /\d/.test(p) },
    { label: "Carácter especial (@$!%*?&.)", check: (p: string) => /[@$!%*?&.]/.test(p) },
  ];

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
        {/* Encabezado */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">
            Crear Cuenta
          </h1>
          <p className="text-sm text-gray-500">
            Comienza tu prueba gratuita de 14 días. Sin tarjeta de crédito.
          </p>
        </div>

        {/* Mensajes */}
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

        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600"
            >
              <div className="flex items-start gap-2.5">
                <Icons.CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{successMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nombre completo */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Nombre completo <span className="text-red-500">*</span>
            </label>
            <div className={`relative rounded-xl border-2 transition-all duration-200 ${
              focusedField === "name" 
                ? "border-orange-400 shadow-sm shadow-orange-100" 
                : errorMessage 
                  ? "border-red-300" 
                  : "border-gray-200"
            }`}>
              <input
                type="text"
                placeholder="Ingresa tu nombre completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
                className="w-full px-4 py-3 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none rounded-xl text-sm"
                autoComplete="name"
                required
              />
            </div>
          </div>

          {/* Email */}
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

          {/* Contraseña */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Contraseña <span className="text-red-500">*</span>
            </label>
            <div className={`relative rounded-xl border-2 transition-all duration-200 ${
              focusedField === "password" 
                ? "border-orange-400 shadow-sm shadow-orange-100" 
                : errorMessage 
                  ? "border-red-300" 
                  : "border-gray-200"
            }`}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  checkPasswordStrength(e.target.value);
                }}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                className="w-full px-4 py-3 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none rounded-xl text-sm pr-12"
                autoComplete="new-password"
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

            {/* Indicador de fortaleza */}
            {password.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        level <= passwordStrength
                          ? strengthColors[passwordStrength - 1]
                          : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 font-medium">
                    {passwordStrength > 0 ? strengthLabels[passwordStrength - 1] : ""}
                  </span>
                  <span className="text-gray-400">{passwordStrength}/5 requisitos</span>
                </div>
              </div>
            )}

            {/* Requisitos de contraseña */}
            <div className="mt-2.5 space-y-1 bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-xs font-semibold text-gray-600 mb-1.5">Requisitos:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {passwordRequirements.map((req, index) => {
                  const isMet = req.check(password);
                  return (
                    <span
                      key={index}
                      className={`text-xs flex items-center gap-1.5 ${
                        isMet ? "text-green-600" : "text-gray-400"
                      }`}
                    >
                      {isMet ? (
                        <Icons.Check className="w-3 h-3" />
                      ) : (
                        <span className="w-3 h-3 flex items-center justify-center text-gray-300">○</span>
                      )}
                      {req.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Confirmar contraseña */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Confirmar contraseña <span className="text-red-500">*</span>
            </label>
            <div className={`relative rounded-xl border-2 transition-all duration-200 ${
              focusedField === "confirmPassword" 
                ? "border-orange-400 shadow-sm shadow-orange-100" 
                : errorMessage 
                  ? "border-red-300" 
                  : "border-gray-200"
            }`}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Repite tu contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onFocus={() => setFocusedField("confirmPassword")}
                onBlur={() => setFocusedField(null)}
                className="w-full px-4 py-3 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none rounded-xl text-sm pr-12"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showConfirmPassword ? <EyeIcon className="w-5 h-5" /> : <EyeCloseIcon className="w-5 h-5" />}
              </button>
            </div>
            {confirmPassword.length > 0 && (
              <p className={`text-xs mt-1.5 flex items-center gap-1.5 ${
                password === confirmPassword ? "text-green-600" : "text-red-500"
              }`}>
                {password === confirmPassword ? (
                  <><Icons.Check className="w-3 h-3" /> Las contraseñas coinciden</>
                ) : (
                  <><Icons.AlertCircle className="w-3 h-3" /> Las contraseñas no coinciden</>
                )}
              </p>
            )}
          </div>

          {/* Términos y condiciones */}
          <div className="flex items-start gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsChecked(!isChecked)}
              className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 mt-0.5 ${
                isChecked 
                  ? "bg-orange-500 border-orange-500" 
                  : "border-gray-300 hover:border-orange-400"
              }`}
            >
              {isChecked && <Icons.Check className="w-3.5 h-3.5 text-white" />}
            </button>
            <span className="text-sm text-gray-600">
              Al crear una cuenta aceptas los{" "}
              <span className="text-orange-600 hover:underline font-medium cursor-pointer">
                Términos y Condiciones
              </span>
              {" "}y nuestra{" "}
              <span className="text-orange-600 hover:underline font-medium cursor-pointer">
                Política de Privacidad
              </span>
            </span>
          </div>

          {/* Botón de registro */}
          <motion.button
            type="submit"
            disabled={isSubmitting || password !== confirmPassword || !isChecked}
            whileHover={{ scale: (isSubmitting || password !== confirmPassword || !isChecked) ? 1 : 1.02 }}
            whileTap={{ scale: (isSubmitting || password !== confirmPassword || !isChecked) ? 1 : 0.98 }}
            className={`w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all ${
              (isSubmitting || password !== confirmPassword || !isChecked)
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20"
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Creando cuenta...
              </span>
            ) : (
              "Crear cuenta gratis"
            )}
          </motion.button>
        </form>

        {/* Enlace para iniciar sesión */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            ¿Ya tienes una cuenta?{" "}
            <Link
              href="/signin"
              className="text-orange-600 hover:text-orange-700 font-semibold transition-colors"
            >
              Iniciar sesión
              <Icons.ArrowRight className="w-4 h-4 inline ml-1" />
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}