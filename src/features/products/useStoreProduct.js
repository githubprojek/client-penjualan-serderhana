import { axiosProduct } from "../../lib/axios";
import { create } from "zustand";

export const useStoreProduct = create((set, get) => ({
  // State
  products: [],
  product: null,
  loading: false,
  error: null,

  // Get all products
  getProducts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axiosProduct.get("/products");
      // Handle response structure: { content: { products: [...] }, message, errors }
      set({
        products: response.data.content?.products || response.data.data || response.data,
        loading: false,
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to fetch products";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Get product by ID
  getProductById: async (productId) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosProduct.get(`/products/${productId}`);
      // Handle response structure: { content: { product: {...} }, message, errors }
      set({
        product: response.data.content?.product || response.data.data || response.data,
        loading: false,
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to fetch product";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Create new product
  createProduct: async (productData) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosProduct.post("/products", productData);
      // Handle response structure: { content: { product: {...} }, message, errors }
      const newProduct = response.data.content?.product || response.data.data || response.data;

      set((state) => ({
        products: [...state.products, newProduct],
        loading: false,
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to create product";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Update product
  updateProduct: async (productId, productData) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosProduct.put(`/products/${productId}`, productData);
      // Handle response structure: { content: { product: {...} }, message, errors }
      const updatedProduct = response.data.content?.product || response.data.data || response.data;

      set((state) => ({
        products: state.products.map((p) => (p.id === productId || p.productId === productId ? updatedProduct : p)),
        product: state.product?.id === productId || state.product?.productId === productId ? updatedProduct : state.product,
        loading: false,
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to update product";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Delete product
  deleteProduct: async (productId) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosProduct.delete(`/products/${productId}`);

      set((state) => ({
        products: state.products.filter((p) => p.id !== productId && p.productId !== productId),
        product: state.product?.id === productId || state.product?.productId === productId ? null : state.product,
        loading: false,
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to delete product";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Sell product (reduce stock)
  sellProduct: async (productId, stock) => {
    set({ loading: true, error: null });
    try {
      const response = await axiosProduct.post(`/products/${productId}/sell`, { stock });
      // Handle response structure: { content: { product: {...} }, message, errors }
      const updatedProduct = response.data.content?.product || response.data.data || response.data;

      set((state) => ({
        products: state.products.map((p) => (p.id === productId || p.productId === productId ? updatedProduct : p)),
        product: state.product?.id === productId || state.product?.productId === productId ? updatedProduct : state.product,
        loading: false,
      }));

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to sell product";
      set({
        error: errorMessage,
        loading: false,
      });
      throw error;
    }
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Clear product detail
  clearProduct: () => set({ product: null }),

  // Reset store
  reset: () =>
    set({
      products: [],
      product: null,
      loading: false,
      error: null,
    }),
}));
