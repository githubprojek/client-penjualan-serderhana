import { axiosUser } from "../../lib/axios";
import { create } from "zustand";

export const useStoreUser = create((set, get) => ({
  // State
  users: [],
  user: null,
  loading: false,
  error: null,

  // Get all users
  getUsers: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axiosUser.get("/users");
      // Handle response structure: { content: { user: [...] }, message, errors }
      set({
        users: response.data.content?.user || response.data.data || response.data,
        loading: false,
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to fetch users";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Get user by ID
  getUserById: async (userId) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosUser.get(`/users/${userId}`);
      // Handle response structure: { content: { user: {...} }, message, errors }
      set({
        user: response.data.content?.user || response.data.data || response.data,
        loading: false,
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to fetch user";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Create new user
  createUser: async (userData) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosUser.post("/createUser", userData);
      // Handle response structure: { content: { user: {...} }, message, errors }
      const newUser = response.data.content?.user || response.data.data || response.data;

      set((state) => ({
        users: [...state.users, newUser],
        loading: false,
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to create user";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Update user
  updateUser: async (userId, userData) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosUser.put(`/updateUser/${userId}`, userData);
      // Handle response structure: { content: { user: {...} }, message, errors }
      const updatedUser = response.data.content?.user || response.data.data || response.data;

      set((state) => ({
        users: state.users.map((u) => (u.id === userId ? updatedUser : u)),
        user: state.user?.id === userId ? updatedUser : state.user,
        loading: false,
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to update user";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosUser.delete(`/deleteUser/${userId}`);

      set((state) => ({
        users: state.users.filter((u) => u.id !== userId),
        user: state.user?.id === userId ? null : state.user,
        loading: false,
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to delete user";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Clear user detail
  clearUser: () => set({ user: null }),

  // Reset store
  reset: () =>
    set({
      users: [],
      user: null,
      loading: false,
      error: null,
    }),
}));
