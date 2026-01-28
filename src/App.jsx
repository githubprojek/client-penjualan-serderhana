import { Routes, Route } from "react-router-dom";
import Layout from "./pages/Layout.jsx";
import User from "./features/user/User.jsx";
import Products from "./features/products/Products.jsx";
import Roles from "./features/roles/Roles.jsx";
import Login from "./features/auth/Login.jsx";
import ProtectedRoute from "./components/ProtectRoute.jsx";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Layout />}>
          <Route path="roles" element={<Roles />} />
          <Route path="user" element={<User />} />
          <Route path="products" element={<Products />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
