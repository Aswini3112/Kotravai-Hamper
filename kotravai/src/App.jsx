import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Context providers
import { AuthProvider } from './context/AuthContext'
import { HamperProvider } from './context/HamperContext'
import { NotificationProvider } from './context/NotificationContext'

// Guards
import { ProtectedRoute, GuestRoute } from './routes/ProtectedRoute'

// Global notification stack
import NotificationStack from './components/common/Notification'
import ServerWakeupBanner from './components/common/ServerWakeupBanner'

// Wake up Render server on first load
import { pingServer, IS_DEMO_MODE } from './services/api'
if (!IS_DEMO_MODE) pingServer()

// Layouts
import PublicLayout from './components/layout/PublicLayout'
import UserLayout from './components/layout/UserLayout'
import AdminLayout from './components/layout/AdminLayout'

// Public pages
import LandingPage from './pages/public/LandingPage'

// Auth pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import AdminLoginPage from './pages/auth/AdminLoginPage'

// Customer pages
import DashboardPage from './pages/user/DashboardPage'
import AIGiftFinderPage from './pages/user/AIGiftFinderPage'
import ProductsPage from './pages/user/ProductsPage'
import ProductDetailPage from './pages/user/ProductDetailPage'
import HamperBuilderPage from './pages/user/HamperBuilderPage'
import QuotationsPage from './pages/user/QuotationsPage'
import QuotationDetailPage from './pages/user/QuotationDetailPage'
import OrdersPage from './pages/user/OrdersPage'
import OrderDetailPage from './pages/user/OrderDetailPage'
import ProfilePage from './pages/user/ProfilePage'
import AIAssistantPage from './pages/user/AIAssistantPage'

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminInventoryPage from './pages/admin/AdminInventoryPage'
import AdminHampersPage from './pages/admin/AdminHampersPage'
import AdminCustomersPage from './pages/admin/AdminCustomersPage'
import AdminQuotationsPage from './pages/admin/AdminQuotationsPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage'
import AdminReportsPage from './pages/admin/AdminReportsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

// Utility pages
import NotFoundPage from './pages/NotFoundPage'
import UnauthorizedPage from './pages/UnauthorizedPage'

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <HamperProvider>
            <ServerWakeupBanner />
            <NotificationStack />
            <Routes>
              {/* ── Public ───────────────────────────────────────────────── */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />
                <Route path="/ai-gifting" element={<AIGiftFinderPage />} />
              </Route>

              {/* ── Auth (guest only) ─────────────────────────────────────── */}
              <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ForgotPasswordPage />} />

              {/* ── Admin auth ───────────────────────────────────────────── */}
              <Route path="/admin/login" element={<GuestRoute><AdminLoginPage /></GuestRoute>} />

              {/* ── Customer dashboard ───────────────────────────────────── */}
              <Route path="/user" element={
                <ProtectedRoute requireRole="customer">
                  <UserLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/user/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="ai-gift-finder" element={<AIGiftFinderPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="products/:id" element={<ProductDetailPage />} />
                <Route path="hamper-builder" element={<HamperBuilderPage />} />
                <Route path="quotations" element={<QuotationsPage />} />
                <Route path="quotations/:id" element={<QuotationDetailPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="orders/:id" element={<OrderDetailPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="addresses" element={<ProfilePage />} />
                <Route path="assistant" element={<AIAssistantPage />} />
                <Route path="settings" element={<ProfilePage />} />
              </Route>

              {/* ── Admin dashboard ──────────────────────────────────────── */}
              <Route path="/admin" element={
                <ProtectedRoute requireRole="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="products/add" element={<AdminProductsPage />} />
                <Route path="products/:id/edit" element={<AdminProductsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="inventory" element={<AdminInventoryPage />} />
                <Route path="hampers" element={<AdminHampersPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="quotations" element={<AdminQuotationsPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              {/* ── Utility ──────────────────────────────────────────────── */}
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </HamperProvider>
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  )
}
