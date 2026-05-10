import axios from "axios";
import type {
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { clearAuthStorage, isTokenExpired } from "../utils/token";

const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  "https://nowroozapi.peleyad.com/api";

//const apiBaseUrl =
// import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:5257/api";

export const http = axios.create({
  baseURL: apiBaseUrl,
});

export const API_BASE_URL = apiBaseUrl;

const getDedupeCache = new Map<
  string,
  { promise: Promise<AxiosResponse<any>>; expiresAt: number }
>();

const sortObjectKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value;
};

const buildGetDedupeKey = (url: string, config?: AxiosRequestConfig) => {
  const paramsPart = config?.params
    ? JSON.stringify(sortObjectKeys(config.params))
    : "";
  return `${url}::${paramsPart}`;
};

export function getWithDedupe<T>(
  url: string,
  config?: AxiosRequestConfig,
  dedupeWindowMs = 1200,
) {
  const now = Date.now();
  const key = buildGetDedupeKey(url, config);
  const cached = getDedupeCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.promise as Promise<AxiosResponse<T>>;
  }

  const requestPromise = http.get<T>(url, config);
  getDedupeCache.set(key, {
    promise: requestPromise,
    expiresAt: now + dedupeWindowMs,
  });

  requestPromise
    .then(() => {
      window.setTimeout(() => {
        const current = getDedupeCache.get(key);
        if (current?.promise === requestPromise) {
          getDedupeCache.delete(key);
        }
      }, dedupeWindowMs);
    })
    .catch(() => {
      const current = getDedupeCache.get(key);
      if (current?.promise === requestPromise) {
        getDedupeCache.delete(key);
      }
    });

  return requestPromise;
}

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("auth_token");

  if (token && !isTokenExpired(token)) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (token) {
    clearAuthStorage();
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      clearAuthStorage();
      const path = window.location.pathname.toLowerCase();
      if (path !== "/" && path !== "/login" && path !== "/register") {
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  },
);
