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
import ChatPage from "../pages/buyer/ChatPage";
import SellerDashboardPage from "../pages/seller/SellerDashboardPage";
import SellerMaterialsPage from "../pages/seller/SellerMaterialsPage";
import MaterialFormPage from "../pages/seller/MaterialFormPage";
import IncomingOrdersPage from "../pages/seller/IncomingOrdersPage";
import SellerReportPage from "../pages/seller/SellerReportPage";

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
        <Route element={<ProtectedRoute allowedRoles={["buyer"]} />}>
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/profile" element={<BuyerProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
        <Route element={<SellerLayout />}>
          <Route path="/seller/dashboard" element={<SellerDashboardPage />} />
          <Route path="/seller/materials" element={<SellerMaterialsPage />} />
          <Route path="/seller/materials/new" element={<MaterialFormPage />} />
          <Route path="/seller/materials/:id/edit" element={<MaterialFormPage />} />
          <Route path="/seller/orders" element={<IncomingOrdersPage />} />
          <Route path="/seller/chat" element={<ChatPage />} />
          <Route path="/seller/reports" element={<SellerReportPage />} />
          <Route path="/seller/profile" element={<BuyerProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundRedirect />} />
    </Routes>
  );
}
