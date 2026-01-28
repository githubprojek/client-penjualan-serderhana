import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const createAxiosInstance = (prefix) => {
  const instance = axios.create({
    baseURL: `${BASE_URL}/${prefix}`,
  });

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    console.log("Token yang dikirim:", token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  return instance;
};

export const axiosRole = createAxiosInstance("role");
export const axiosAuth = createAxiosInstance("auth");
export const axiosUser = createAxiosInstance("user");
export const axiosProduct = createAxiosInstance("product");
