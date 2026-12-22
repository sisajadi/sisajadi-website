import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import SellerLayout from "../components/layout/SellerLayout";
import ProtectedRoute from "./ProtectedRoute";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import HomePage from "../pages/public/HomePage";
import MaterialDetailPage from "../pages/public/MaterialDetailPage";
import SellerStorefrontPage from "../pages/public/SellerStorefrontPage";
import BuyerProfilePage from "../pages/buyer/BuyerProfilePage";
import CartCheckoutPage from "../pages/buyer/CartCheckoutPage";
import OrderHistoryPage from "../pages/buyer/OrderHistoryPage";
import OrderTrackingPage from "../pages/buyer/OrderTrackingPage";

function PlaceholderPage({ title, description }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-forest">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </div>
  );
}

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
        {/* FE 3: sementara publik agar bisa dites dengan mock data.
            Pindahkan ke ProtectedRoute buyer setelah endpoint auth backend siap. */}
        <Route path="/cart" element={<CartCheckoutPage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
        <Route path="/orders/:id" element={<OrderTrackingPage />} />
        <Route
          path="/chat"
          element={
            <PlaceholderPage
              title="Chat"
              description="Chat & negosiasi akan ditampilkan di sini (FE 4)."
            />
          }
        />
        <Route element={<ProtectedRoute allowedRoles={["buyer"]} />}>
          <Route path="/profile" element={<BuyerProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
        <Route element={<SellerLayout />}>
          <Route
            path="/seller/dashboard"
            element={
              <PlaceholderPage
                title="Dashboard Mitra"
                description="Ringkasan penjualan mitra akan ditampilkan di sini (FE 4)."
              />
            }
          />
          <Route
            path="/seller/materials"
            element={
              <PlaceholderPage
                title="Kelola Bahan"
                description="Manajemen stok bahan sisa akan ditampilkan di sini (FE 4)."
              />
            }
          />
          <Route
            path="/seller/orders"
            element={
              <PlaceholderPage
                title="Pesanan Masuk"
                description="Pesanan masuk mitra akan ditampilkan di sini (FE 4)."
              />
            }
          />
          <Route
            path="/seller/chat"
            element={
              <PlaceholderPage
                title="Chat Negosiasi"
                description="Chat negosiasi mitra akan ditampilkan di sini (FE 4)."
              />
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundRedirect />} />
    </Routes>
  );
}
