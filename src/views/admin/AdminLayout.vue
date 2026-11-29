<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'

defineProps({
  activeMenu: {
    type: String,
    default: ''
  },
  pageTitle: {
    type: String,
    default: 'Admin'
  },
  pageSubtitle: {
    type: String,
    default: 'Administrator'
  },
  areaLabel: {
    type: String,
    default: 'ADMIN AREA'
  }
})

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

const menuItems = [
  { key: 'dashboard', label: 'Dashboard', href: '/admin/dashboard', ready: true },
  { key: 'products', label: 'Produk Kakao', href: '/admin/products', ready: true },
  { key: 'batches', label: 'Batch & Stok', href: '/admin/batches', ready: false },
  { key: 'qc', label: 'Quality Control', href: '/admin/quality-control', ready: false },
  { key: 'orders', label: 'Pesanan', href: '/admin/orders', ready: true },
  { key: 'payments', label: 'Monitoring Pembayaran', href: '/admin/payments', ready: true },
  { key: 'shipping', label: 'Pengiriman', href: '/admin/shipping', ready: true },
  { key: 'customers', label: 'Data Pembeli', href: '/admin/customers', ready: true },
  { key: 'reports', label: 'Laporan', href: '/admin/reports', ready: false }
]

const isMobileMenuOpen = ref(false)
const pendingNotice = ref('')
const isLoggingOut = ref(false)

const currentUser = computed(() => {
  try {
    const raw = localStorage.getItem('auth_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
})

const hasAuthToken = computed(() => Boolean(localStorage.getItem('auth_token')))

const adminDisplayName = computed(
  () => currentUser.value?.name || 'Admin KAKAO'
)

const adminInitial = computed(() =>
  adminDisplayName.value.trim().charAt(0).toUpperCase() || 'A'
)

function handleMenuClick(item, event) {
  if (!item.ready) {
    event.preventDefault()
    pendingNotice.value = `Halaman ${item.label} belum tersedia dan akan dibuat pada tahap berikutnya.`
    isMobileMenuOpen.value = false
    return
  }

  isMobileMenuOpen.value = false
}

function handleEscape(event) {
  if (event.key === 'Escape' && isMobileMenuOpen.value) {
    isMobileMenuOpen.value = false
  }
}

async function logout() {
  if (isLoggingOut.value) return
  isLoggingOut.value = true

  const token = localStorage.getItem('auth_token')

  try {
    if (token) {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      })
    }
  } catch (error) {
    console.error('Gagal menghubungi endpoint logout:', error)
  } finally {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('userRole')
    isLoggingOut.value = false
    window.location.href = '/login'
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleEscape)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <div class="min-h-screen bg-[#fffdf9] text-[#332116]">
    <!-- Mobile Sidebar Backdrop -->
    <div
      v-if="isMobileMenuOpen"
      class="fixed inset-0 z-40 bg-[#24170f]/60 backdrop-blur-[1px] lg:hidden"
      aria-hidden="true"
      @click="isMobileMenuOpen = false"
    />

    <!-- Sidebar (Desktop fixed + Mobile slide-over) -->
    <aside
      class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#332116] text-[#e8d8c9] transition-transform duration-200 lg:translate-x-0"
      :class="isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'"
      aria-label="Sidebar Admin"
    >
      <div class="flex items-start justify-between border-b border-[#493222] px-6 py-6">
        <div>
          <a
            href="/"
            class="font-serif text-2xl font-bold tracking-widest text-[#d5a274] transition hover:text-[#e8d8c9]"
          >
            KAKAO
          </a>

          <p class="mt-2 text-[11px] leading-5 tracking-wider text-[#d6c3b1]">
            SISTEM INFORMASI<br />
            PRODUSEN KAKAO
          </p>
        </div>

        <button
          type="button"
          class="rounded-lg p-1.5 text-[#e8d8c9] transition hover:bg-[#493222] hover:text-white lg:hidden"
          aria-label="Tutup menu navigasi"
          @click="isMobileMenuOpen = false"
        >
          <span class="block text-xl leading-none">×</span>
        </button>
      </div>

      <nav
        class="flex-1 space-y-1.5 overflow-y-auto px-4 py-5"
        aria-label="Navigasi Admin"
      >
        <a
          v-for="item in menuItems"
          :key="item.key"
          :href="item.href"
          :aria-current="activeMenu === item.key ? 'page' : undefined"
          class="flex items-center justify-between gap-2 rounded-lg px-4 py-2.5 text-sm transition"
          :class="
            activeMenu === item.key
              ? 'bg-[#a16038] font-semibold text-white shadow-sm'
              : item.ready
                ? 'text-[#e8d8c9] hover:bg-[#493222] hover:text-white'
                : 'text-[#d6c3b1]/65 hover:bg-[#493222]/60 hover:text-[#e8d8c9]'
          "
          @click="handleMenuClick(item, $event)"
        >
          <span>{{ item.label }}</span>

          <span
            v-if="!item.ready"
            class="rounded-full bg-[#493222] px-2 py-0.5 text-[10px] font-medium text-[#d5a274]"
          >
            Segera
          </span>
        </a>
      </nav>

      <div class="border-t border-[#493222] px-5 py-4">
        <button
          v-if="hasAuthToken"
          type="button"
          :disabled="isLoggingOut"
          class="flex w-full items-center justify-center rounded-lg border border-[#59483c] bg-[#493222]/60 px-4 py-2.5 text-xs font-semibold text-[#e8d8c9] transition hover:bg-[#a16038] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          @click="logout"
        >
          {{ isLoggingOut ? 'Sedang keluar...' : 'Keluar' }}
        </button>

        <a
          v-else
          href="/login"
          class="flex w-full items-center justify-center rounded-lg border border-[#59483c] bg-[#493222]/60 px-4 py-2.5 text-xs font-semibold text-[#e8d8c9] transition hover:bg-[#a16038] hover:text-white"
        >
          Login Admin
        </a>

        <p class="mt-3 text-center text-[11px] text-[#b9a89c]">
          © 2026 KAKAO
        </p>
      </div>
    </aside>

    <!-- Main Wrapper -->
    <div class="flex min-h-screen flex-col lg:pl-64">
      <!-- Topbar -->
      <header class="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#eadfd5] bg-[#fffdf9]/95 px-4 py-4 backdrop-blur-sm sm:px-8">
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#dfd2c7] bg-white text-[#38271c] transition hover:border-[#a16038] hover:bg-[#faf5f1] lg:hidden"
            aria-label="Buka menu navigasi"
            @click="isMobileMenuOpen = true"
          >
            <svg
              class="h-5 w-5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <div class="min-w-0">
            <p class="text-[11px] font-semibold tracking-[0.18em] text-[#a16038]">
              {{ areaLabel }}
            </p>
            <h1 class="mt-0.5 truncate font-serif text-xl font-bold text-[#332116] sm:text-2xl">
              {{ pageTitle }}
            </h1>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-3">
          <div class="hidden text-right sm:block">
            <p class="text-sm font-semibold text-[#332116]">
              {{ adminDisplayName }}
            </p>
            <p class="text-xs text-[#8b7766]">
              {{ currentUser?.email || pageSubtitle }}
            </p>
          </div>

          <div
            class="flex h-10 w-10 items-center justify-center rounded-full bg-[#332116] text-sm font-bold text-[#d5a274]"
            aria-hidden="true"
          >
            {{ adminInitial }}
          </div>
        </div>
      </header>

      <!-- Pending menu notice -->
      <div
        v-if="pendingNotice"
        class="mx-4 mt-5 flex items-center justify-between gap-4 rounded-xl border border-[#ead0b5] bg-[#f7f1ec] px-4 py-3 text-sm text-[#7e5c42] sm:mx-8"
        role="status"
      >
        <span>{{ pendingNotice }}</span>

        <button
          type="button"
          class="shrink-0 text-lg leading-none text-[#8b7766] hover:text-[#332116]"
          aria-label="Tutup pemberitahuan"
          @click="pendingNotice = ''"
        >
          ×
        </button>
      </div>

      <!-- Page Content -->
      <div class="min-w-0 flex-1">
        <slot />
      </div>

      <!-- Footer -->
      <footer class="border-t border-[#493222] bg-[#24170f] px-4 py-5 text-xs text-[#b9a89c] sm:px-8">
        <div class="flex flex-col gap-1.5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>© 2026 KAKAO</p>
          <p>Sistem Informasi Manajemen Produsen Kakao</p>
        </div>
      </footer>
    </div>
  </div>
</template>
