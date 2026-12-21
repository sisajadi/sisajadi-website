
import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

import HomePage from "../pages/public/HomePage";
import MaterialDetailPage from "../pages/public/MaterialDetailPage";
import SellerStorefrontPage from "../pages/public/SellerStorefrontPage";

function NotFoundRedirect() {
  return <Navigate to="/" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/material/:id" element={<MaterialDetailPage />} />
        <Route path="/toko/:id" element={<SellerStorefrontPage />} />
      </Route>

      <Route path="*" element={<NotFoundRedirect />} />
    </Routes>
  );
}
