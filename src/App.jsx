import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { ThemeProvider } from "./context/ThemeContext";

// Layout
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Pages
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import { OrderConfirmationPage, OrdersPage, WishlistPage } from "./pages/MiscPages";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import ProfilePage from "./pages/ProfilePage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";

// Admin
import { AdminLayout, AdminDashboard } from "./admin/AdminDashboard";
import AdminProducts from "./admin/AdminProducts";
import AdminInventory from "./admin/AdminInventory";
import AdminOrders from "./admin/AdminOrders";
import AdminCustomers from "./admin/AdminCustomers";
import AdminBanners from "./admin/AdminBanners";
import AdminCoupons from "./admin/AdminCoupons";

function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser, userRole } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (adminOnly && userRole !== "admin") return <Navigate to="/" replace />;
  return children;
}

function StoreLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <BrowserRouter>
              <div className="min-h-screen transition-colors duration-500">
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: { background: "#1f2937", color: "#fff", borderRadius: "16px", fontSize: "14px", fontWeight: "600" },
                    success: { iconTheme: { primary: "#8b5cf6", secondary: "#fff" } },
                  }}
                />
                <Routes>
                  {/* Store Routes */}
                  <Route path="/" element={<StoreLayout><HomePage /></StoreLayout>} />
                  <Route path="/home" element={<StoreLayout><HomePage /></StoreLayout>} />
                  <Route path="/shop" element={<StoreLayout><ShopPage /></StoreLayout>} />
                  <Route path="/about" element={<StoreLayout><AboutPage /></StoreLayout>} />
                  <Route path="/contact" element={<StoreLayout><ContactPage /></StoreLayout>} />
                  <Route path="/product/:id" element={<StoreLayout><ProductDetailPage /></StoreLayout>} />
                  <Route path="/cart" element={<StoreLayout><CartPage /></StoreLayout>} />
                  <Route path="/wishlist" element={<StoreLayout><WishlistPage /></StoreLayout>} />
                  <Route path="/login" element={<StoreLayout><LoginPage /></StoreLayout>} />
                  <Route path="/register" element={<StoreLayout><RegisterPage /></StoreLayout>} />
                  <Route path="/checkout" element={<StoreLayout><ProtectedRoute><CheckoutPage /></ProtectedRoute></StoreLayout>} />
                  <Route path="/order-confirmation/:id" element={<StoreLayout><ProtectedRoute><OrderConfirmationPage /></ProtectedRoute></StoreLayout>} />
                  <Route path="/orders" element={<StoreLayout><ProtectedRoute><OrdersPage /></ProtectedRoute></StoreLayout>} />
                  <Route path="/profile" element={<StoreLayout><ProtectedRoute><ProfilePage /></ProtectedRoute></StoreLayout>} />

                  {/* Admin Routes */}
                  <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="inventory" element={<AdminInventory />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="customers" element={<AdminCustomers />} />
                    <Route path="banners" element={<AdminBanners />} />
                    <Route path="coupons" element={<AdminCoupons />} />
                  </Route>

                  <Route path="*" element={<StoreLayout><div className="text-center py-20"><h1 className="text-6xl font-black text-gray-900 tracking-tight">404</h1><p className="text-gray-500 mt-2 font-bold uppercase tracking-widest">Page not found</p></div></StoreLayout>} />
                </Routes>
              </div>
            </BrowserRouter>
          </WishlistProvider>
        </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    );
}
