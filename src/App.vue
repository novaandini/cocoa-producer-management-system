<script setup>
import { onMounted, ref } from 'vue'
import HomeView from './views/public/HomeView.vue'
import AboutView from './views/public/AboutView.vue'
import ProductsView from './views/public/ProductsView.vue'
import ProductDetailView from './views/public/ProductDetailView.vue'
import CartView from './views/public/CartView.vue'
import LoginView from './views/public/LoginView.vue'
import RegisterView from './views/public/RegisterView.vue'
import ResetPasswordView from './views/public/ResetPasswordView.vue'
import { fetchCurrentUser, getAuthToken, getStoredAuth } from './services/auth.js'

import CheckoutView from './views/customer/CheckoutView.vue'
import TraceabilityView from './views/customer/TraceabilityView.vue'

import DashboardView from './views/admin/DashboardView.vue'
import AdminProductsView from './views/admin/AdminProductsView.vue'
import AdminProductFormView from './views/admin/AdminProductFormView.vue'
import AdminBatches from './views/admin/AdminBatches.vue'
import AdminQualityControl from './views/admin/AdminQualityControl.vue'
import AdminOrdersView from './views/admin/AdminOrdersView.vue'
import AdminPaymentsView from './views/admin/AdminPaymentsView.vue'
import AdminShippingView from './views/admin/AdminShippingView.vue'
import AdminShippingFormView from './views/admin/AdminShippingFormView.vue'
import PaymentView from './views/customer/PaymentView.vue'
import CustomerDashboardView from './views/customer/CustomerDashboardView.vue'
import MyOrdersView from './views/customer/MyOrdersView.vue'
import OrderDetailView from './views/customer/OrderDetailView.vue'
import TransactionHistoryView from './views/customer/TransactionHistoryView.vue'
import CustomerProfileView from './views/customer/CustomerProfileView.vue'
import AdminCustomersView from './views/admin/AdminCustomersView.vue'
import AdminCustomerFormView from './views/admin/AdminCustomerFormView.vue'
import AdminReportsView from './views/admin/AdminReportsView.vue'

const requestedPath = window.location.pathname.replace(/\/$/, '') || '/'
// Alihkan URL lama ke halaman Pesanan Saya tanpa merender halaman lama.
const path = requestedPath === '/traceability' ? '/customer/orders' : requestedPath
if (requestedPath === '/traceability') {
  window.history.replaceState(window.history.state, '', path + window.location.search + window.location.hash)
}

const ADMIN_ROUTES = new Set([
  '/admin',
  '/admin/dashboard',
  '/admin/products',
  '/admin/products/form',
  '/admin/batches',
  '/admin/qc',
  '/admin/quality-control',
  '/admin/orders',
  '/admin/payments',
  '/admin/shipping',
  '/admin/shipping/form',
  '/admin/customers',
  '/admin/customers/form',
  '/admin/reports',
])

const CUSTOMER_ROUTES = new Set([
  '/checkout',
  '/payment',
  '/customer/dashboard',
  '/customer/orders',
  '/customer/order-detail',
  '/customer/transactions',
  '/customer/profile',
])

function getRequiredRoleForPath(targetPath) {
  if (ADMIN_ROUTES.has(targetPath)) return 'ADMIN'
  if (CUSTOMER_ROUTES.has(targetPath)) return 'CUSTOMER'
  return ''
}

function enforceRouteAccess(authState) {
  const requiredRole = getRequiredRoleForPath(path)
  if (!requiredRole) return true

  if (!authState) {
    sessionStorage.setItem('redirectAfterLogin', path + window.location.search + window.location.hash)
    window.location.replace('/login')
    return false
  }

  if (authState.role !== requiredRole) {
    window.location.replace(authState.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard')
    return false
  }

  return true
}

const canRenderRoute = ref(enforceRouteAccess(getStoredAuth()))

onMounted(() => {
  if (getAuthToken()) {
    fetchCurrentUser()
      .then((verifiedAuth) => {
        canRenderRoute.value = enforceRouteAccess(verifiedAuth)
      })
      .catch(() => {})
  }
})
</script>

<template>
  <template v-if="canRenderRoute">
    <!-- ADMIN -->
    <DashboardView v-if="path === '/admin/dashboard' || path === '/admin'" />
    <AdminProductsView v-else-if="path === '/admin/products'" />
    <AdminProductFormView v-else-if="path === '/admin/products/form'" />
    <AdminBatches v-else-if="path === '/admin/batches'" />
    <AdminQualityControl v-else-if="path === '/admin/qc' || path === '/admin/quality-control'" />
    <AdminOrdersView v-else-if="path === '/admin/orders'" />
    <AdminPaymentsView v-else-if="path === '/admin/payments'" />
    <AdminShippingView v-else-if="path === '/admin/shipping'" />
    <AdminShippingFormView v-else-if="path === '/admin/shipping/form'" />
    <AdminCustomersView v-else-if="path === '/admin/customers'" />
    <AdminCustomerFormView v-else-if="path === '/admin/customers/form'" />
    <AdminReportsView v-else-if="path === '/admin/reports'" />

    <!-- AUTH -->
    <RegisterView v-else-if="path === '/register'" />
    <LoginView v-else-if="path === '/login'" />
    <ResetPasswordView v-else-if="path === '/reset-password'" />

    <!-- CUSTOMER -->
    <CheckoutView v-else-if="path === '/checkout'" />
    <ProductDetailView v-else-if="path === '/detail-product'" />
    <CartView v-else-if="path === '/cart'" />
    <ProductsView v-else-if="path === '/products'" />
    <PaymentView v-else-if="path === '/payment'" />
    <CustomerDashboardView v-else-if="path === '/customer/dashboard'" />
    <MyOrdersView v-else-if="path === '/customer/orders'" />
    <OrderDetailView v-else-if="path === '/customer/order-detail'" />
    <TransactionHistoryView v-else-if="path === '/customer/transactions'" />
    <CustomerProfileView v-else-if="path === '/customer/profile'" />

    <!-- PUBLIC -->
    <AboutView v-else-if="path === '/about'" />
    <HomeView v-else />
  </template>
</template>