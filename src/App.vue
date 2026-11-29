<script setup>
import homeview from './views/customer/homeview.vue'
import productsview from './views/customer/ProductsView.vue'
import ProductDetailView from './views/customer/ProductDetailView.vue'
import CheckoutView from './views/customer/CheckoutView.vue'
import PaymentView from './views/customer/PaymentView.vue'
import TraceabilityView from './views/customer/TraceabilityView.vue'

import LoginView from './views/auth/LoginView.vue'
import RegisterView from './views/auth/RegisterView.vue'

import DashboardView from './views/admin/DashboardView.vue'
import AdminProductsView from './views/admin/AdminProductsView.vue'
import AdminProductFormView from './views/admin/AdminProductFormView.vue'
import AdminBatches from './views/admin/AdminBatches.vue'
import AdminQualityControl from './views/admin/AdminQualityControl.vue'
import AdminOrdersView from './views/admin/AdminOrdersView.vue'
import AdminPaymentsView from './views/admin/AdminPaymentsView.vue'
import AdminShippingView from './views/admin/AdminShippingView.vue'
import AdminShippingFormView from './views/admin/AdminShippingFormView.vue'
import AdminCustomersView from './views/admin/AdminCustomersView.vue'
import AdminCustomerFormView from './views/admin/AdminCustomerFormView.vue'
import AdminReportsView from './views/admin/AdminReportsView.vue'

const path = window.location.pathname.replace(/\/$/, '') || '/'
</script>

<template>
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

  <!-- CUSTOMER -->
  <CheckoutView v-else-if="path === '/checkout'" />
  <ProductDetailView v-else-if="path === '/detail-product'" />
  <productsview v-else-if="path === '/products'" />
  <PaymentView v-else-if="path === '/payment'" />
  <TraceabilityView v-else-if="path === '/traceability'" />

  <homeview v-else />
</template>