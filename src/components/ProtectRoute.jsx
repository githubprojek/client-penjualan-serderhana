import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../features/auth/useStoreAuth.js";
import { useEffect } from "react";

const ProtectedRoute = () => {
  const { isLoggedIn, isLoading, getMe } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !isLoggedIn) {
      getMe();
    }
  }, []);

  if (isLoading) return <div className="absolute bg-white">Loading...</div>;

  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
