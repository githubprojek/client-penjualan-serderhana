import { create } from "zustand";
import { axiosAuth } from "@/lib/axios";
import axios from "axios";

export const useAuthStore = create((set) => ({
  user: null,
  role: null,
  isLoggedIn: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosAuth.post("/login", { email, password });
      localStorage.setItem("token", res.data.content.token);

      set({
        user: res.data.content.user,
        role: res.data.content.user.role,
        isLoggedIn: true,
        isLoading: false,
      });

      return res.data;
    } catch (err) {
      set({
        isLoading: false,
        error: err.response?.data?.message || "Terjadi kesalahan saat login.",
      });
      throw err.response?.data?.message || "Terjadi kesalahan saat login.";
    }
  },

  getMe: async () => {
    set({ isLoading: true, error: null });
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token");
      const res = await axiosAuth.get("/me", { headers: { Authorization: `Bearer ${token}` } });
      set({
        user: res.data.content.user,
        role: res.data.content.user.role,
        isLoggedIn: true,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoggedIn: false, user: null, isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, role: null, isLoggedIn: false });
  },
}));
