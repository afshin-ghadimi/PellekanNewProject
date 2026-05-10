import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { clearAuthStorage, isTokenExpired } from "../utils/token";

const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  (import.meta.env.PROD
    ? "https://hooshapi.peleyad.com/api"
    : "http://localhost:5127/api");

export const API_BASE_URL = apiBaseUrl;

export const buildApiUrl = (path: string) => {
  const normalizedBase = API_BASE_URL.replace(/\/+$/, "");
  const normalizedPath = path.replace(/^\/+/, "");
  return `${normalizedBase}/${normalizedPath}`;
};

export const http = axios.create({
  baseURL: API_BASE_URL,
});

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
