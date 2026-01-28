import { axiosRole } from "../../lib/axios";
import { create } from "zustand";

export const useStoreRole = create((set, get) => ({
  roles: [],
  isLoading: false,
  error: null,

  getRoles: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosRole.get("/roles");
      console.log("Response roles:", response.data);
      const rolesData = response.data.content.role || [];
      set({ roles: rolesData, isLoading: false });
    } catch (error) {
      console.error("Error fetching roles:", error);
      set({
        error: error.response?.data?.message || error.message || "Gagal memuat data roles",
        isLoading: false,
      });
    }
  },

  addRole: async (roleData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosRole.post("/createRole", roleData);
      console.log("Add role response:", response.data);

      await get().getRoles();

      set({ isLoading: false });
      return { success: true };
    } catch (error) {
      console.error("Error adding role:", error);
      set({
        error: error.response?.data?.message || error.message || "Gagal menambah role",
        isLoading: false,
      });
      throw error;
    }
  },

  updateRole: async (roleId, roleData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosRole.put(`/updateRole/${roleId}`, roleData);
      console.log("Update role response:", response.data);

      await get().getRoles();

      set({ isLoading: false });
      return { success: true };
    } catch (error) {
      console.error("Error updating role:", error);
      set({
        error: error.response?.data?.message || error.message || "Gagal mengupdate role",
        isLoading: false,
      });
      throw error;
    }
  },

  deleteRole: async (roleId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosRole.delete(`/deleteRole/${roleId}`);
      console.log("Delete role response:", response.data);

      await get().getRoles();

      set({ isLoading: false });
      return { success: true };
    } catch (error) {
      console.error("Error deleting role:", error);
      set({
        error: error.response?.data?.message || error.message || "Gagal menghapus role",
        isLoading: false,
      });
      throw error;
    }
  },
}));
