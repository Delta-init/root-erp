import { create } from "zustand";
import { authApi } from "./api";
import { Admin } from "@/types";

interface AuthState {
  admin: Admin | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setAdmin: (admin: Admin, token: string) => void;
}

function setTokenCookie(token: string) {
  if (typeof document === "undefined") return;
  // Set cookie accessible to the middleware (no HttpOnly so JS can read, max 7 days)
  document.cookie = `erp_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
}

function clearTokenCookie() {
  if (typeof document === "undefined") return;
  document.cookie = "erp_token=; path=/; max-age=0";
}

export const useAuthStore = create<AuthState>(() => ({
  admin: null,
  token: null,
  isAuthenticated: false,

  setAdmin: (admin: Admin, token: string) => {
    useAuthStore.setState({ admin, token, isAuthenticated: true });
  },

  login: async (email: string, password: string) => {
    const response = await authApi.login(email, password);
    const token =
      response.data?.accessToken ||
      response.data?.token ||
      response.accessToken ||
      response.token;
    if (!token) throw new Error("No token received");

    // Persist token in both localStorage and cookie
    localStorage.setItem("erp_token", token);
    setTokenCookie(token);

    const refreshToken = response.data?.refreshToken;
    if (refreshToken) localStorage.setItem("erp_refresh_token", refreshToken);

    const meResponse = await authApi.me();
    const admin = meResponse.data || meResponse;
    useAuthStore.setState({ admin, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem("erp_token");
    localStorage.removeItem("erp_refresh_token");
    clearTokenCookie();
    useAuthStore.setState({ admin: null, token: null, isAuthenticated: false });
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  },
}));
