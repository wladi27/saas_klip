import axios from "axios";
import api from "@/services/apiClient";

interface UserPayload {
  id: number;
  name: string;
  email: string;
  role?: string;
}

interface AuthResponse {
  success: boolean;
  data?: {
    user: UserPayload;
    accessToken: string;
    expiresIn: number;
  };
  message?: string;
}

interface ProfileResponse {
  success: boolean;
  data?: {
    user: UserPayload;
  };
  message?: string;
}

const AUTH_SESSION_STORAGE_KEY = "klipp-auth-session";
const AUTH_SESSION_COOKIE_NAME = "klipp-session";
let refreshTimerId: ReturnType<typeof window.setTimeout> | null = null;

interface StoredAuthSession {
  user?: UserPayload;
  accessToken?: string;
}

function decodeJwt(token: string | null) {
  if (!token) return null;

  try {
    const base64 = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!base64) return null;
    const decoded = JSON.parse(atob(base64));
    return decoded as { exp?: number };
  } catch {
    return null;
  }
}

function getAccessTokenRemainingTime(): number {
  const token = readStoredAuthToken();
  const decoded = decodeJwt(token);
  if (!decoded?.exp) return 0;

  const remaining = decoded.exp * 1000 - Date.now();
  return Math.max(0, remaining);
}

function setAuthHeader(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

function scheduleTokenRefresh() {
  if (typeof window === "undefined") return;

  if (refreshTimerId) {
    window.clearTimeout(refreshTimerId);
    refreshTimerId = null;
  }

  const remainingMs = getAccessTokenRemainingTime();
  if (remainingMs <= 0) return;

  const refreshAt = Math.max(remainingMs - 60 * 1000, 5 * 1000);
  refreshTimerId = window.setTimeout(async () => {
    try {
      await refreshAuthSession();
    } catch {
      clearAuthSession();
    }
  }, refreshAt);
}

export function persistAuthSession(user: UserPayload | null | undefined, accessToken?: string | null) {
  if (typeof window === "undefined") return;

  const session: StoredAuthSession = { user };
  const tokenToPersist = accessToken ?? readStoredAuthToken();

  if (tokenToPersist) {
    session.accessToken = tokenToPersist;
    setAuthHeader(tokenToPersist);
    scheduleTokenRefresh();
  }

  if (user) {
    localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    if (refreshTimerId) {
      window.clearTimeout(refreshTimerId);
      refreshTimerId = null;
    }
  }

  const maxAgeInSeconds = 60 * 60 * 24 * 7;
  document.cookie = `${AUTH_SESSION_COOKIE_NAME}=true; path=/; max-age=${maxAgeInSeconds}; SameSite=Lax`;
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;

  localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
  setAuthHeader(null);
  if (refreshTimerId) {
    window.clearTimeout(refreshTimerId);
    refreshTimerId = null;
  }
  document.cookie = `${AUTH_SESSION_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
}

export function readStoredAuthSession(): UserPayload | null {
  if (typeof window === "undefined") return null;

  try {
    const saved = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as StoredAuthSession;
    return parsed.user ?? null;
  } catch {
    return null;
  }
}

export function readStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  try {
    const saved = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as StoredAuthSession;
    return parsed.accessToken ?? null;
  } catch {
    return null;
  }
}

const storedToken = typeof window !== "undefined" ? readStoredAuthToken() : null;
if (storedToken) {
  setAuthHeader(storedToken);
  scheduleTokenRefresh();
}

export async function refreshAuthSession(): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>("/api/auth/refresh-token");
    const authData = response.data.data;

    if (response.data.success && authData?.accessToken) {
      const currentUser = readStoredAuthSession();
      persistAuthSession(authData.user ?? currentUser, authData.accessToken);
    }

    return response.data;
  } catch (error) {
    clearAuthSession();

    if (axios.isAxiosError(error) && error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }

    throw new Error("No se pudo refrescar la sesión");
  }
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>("/api/auth/login", { email, password });
    const authData = response.data.data;
    if (response.data.success && authData?.accessToken) {
      persistAuthSession(authData.user, authData.accessToken);
    }
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }

    throw new Error("No se pudo iniciar sesión");
  }
}

export async function registerUser(name: string, email: string, password: string): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>("/api/auth/register", { name, email, password });
    const authData = response.data.data;
    if (response.data.success && authData?.accessToken) {
      persistAuthSession(authData.user, authData.accessToken);
    }
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }

    throw new Error("No se pudo crear la cuenta");
  }
}
export async function getProfile(): Promise<ProfileResponse> {
  try {
    const response = await api.get<ProfileResponse>("/api/auth/profile");
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }

    throw new Error("No se pudo obtener el perfil");
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await api.post("/api/auth/logout");
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }

    throw new Error("No se pudo cerrar la sesión");
  }
}
