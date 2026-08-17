import axios, { AxiosError } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";
const AUTH_SESSION_STORAGE_KEY = "klipp-auth-session";

function readStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  try {
    const saved = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as { accessToken?: string };
    return parsed.accessToken ?? null;
  } catch {
    return null;
  }
}

function persistStoredAuthToken(token: string | null) {
  if (typeof window === "undefined") return;

  try {
    const saved = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    const parsed = saved ? (JSON.parse(saved) as Record<string, any>) : {};

    if (token) {
      parsed.accessToken = token;
    } else {
      delete parsed.accessToken;
    }

    localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore write errors
  }
}

function setAuthHeader(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const authApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const storedToken = typeof window !== "undefined" ? readStoredAuthToken() : null;
if (storedToken) {
  api.defaults.headers.common.Authorization = `Bearer ${storedToken}`;
}

let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];

function subscribeTokenRefresh(callback: (token: string | null) => void) {
  refreshSubscribers.push(callback);
}

function onRefreshed(token: string | null) {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
}

export async function refreshAccessToken(): Promise<string> {
  try {
    const response = await authApi.post("/api/auth/refresh-token");
    const newToken = response.data?.data?.accessToken;

    if (!newToken) {
      throw new Error("No se recibió un nuevo access token");
    }

    persistStoredAuthToken(newToken);
    api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
    return newToken;
  } catch (error) {
    persistStoredAuthToken(null);
    delete api.defaults.headers.common.Authorization;
    throw error;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (
      !originalRequest ||
      originalRequest._retry ||
      String(originalRequest.url).includes("/api/auth/refresh-token")
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((token) => {
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            } else {
              reject(error);
            }
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        onRefreshed(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        onRefreshed(null);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
