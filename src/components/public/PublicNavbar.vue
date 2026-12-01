<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import ThemeToggle from './ThemeToggle.vue'
import { useCart } from '../../composables/useCart.js'

const { cartCount, totalWeight } = useCart()
const cartPulse = ref(0)
watch([cartCount, totalWeight], ([count, weight], [oldCount, oldWeight]) => {
  if (count > oldCount || weight > oldWeight) cartPulse.value++
})

const props = defineProps({
  aboutHref: { type: String, default: '/about' },
})
const path = window.location.pathname.replace(/\/$/, '') || '/'
const menu = computed(() => [
  { label: 'Beranda', href: '/', active: path === '/' },
  { label: 'Katalog Produk', href: '/products', active: ['/products', '/detail-product'].includes(path) },
  { label: 'Tentang Kami', href: props.aboutHref, active: path === '/about' },
])

// Mengikuti format sesi yang sudah digunakan LoginView.vue.
const auth = ref(null)
const profileOpen = ref(false)
const drawer = ref(null)
const drawerOpen = ref(false)
const drawerButton = ref(null)
function openDrawer() {
  profileOpen.value = false
  drawer.value?.showModal()
  drawerOpen.value = !!drawer.value?.open
}
function closeDrawer() { drawer.value?.close() }
function onDrawerClosed() {
  drawerOpen.value = false
  if (drawerButton.value?.getClientRects().length) drawerButton.value.focus()
}
function onResize() {
  if (window.matchMedia('(min-width: 1024px)').matches && drawer.value?.open) closeDrawer()
}
const profileRoot = ref(null)
const profileButton = ref(null)
const photoFailed = ref(false)
const signingOut = ref(false)
const CUSTOMER_DASHBOARD_URL = import.meta.env.VITE_CUSTOMER_DASHBOARD_URL || '/customer/dashboard'
const LOGOUT_API_URL = import.meta.env.VITE_LOGOUT_API_URL || ''

function readAuth() {
  try {
    const token = localStorage.getItem('auth_token')
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null')
    const role = localStorage.getItem('userRole')
    auth.value = token && user && typeof user === 'object' && ['CUSTOMER', 'ADMIN'].includes(role)
      ? { token, user, role } : null
  } catch {
    auth.value = null
  }
  photoFailed.value = false
  profileOpen.value = false
}

const profilePhoto = computed(() => {
  const value = auth.value?.user?.avatar_url || auth.value?.user?.profile_photo_url || auth.value?.user?.photo_url || ''
  if (typeof value !== 'string' || !value) return ''
  try {
    const url = new URL(value, window.location.origin)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch { return '' }
})
const dashboardHref = computed(() => auth.value?.role === 'ADMIN' ? '/admin/dashboard' : CUSTOMER_DASHBOARD_URL)

function closeProfile(event) {
  if (profileRoot.value && !profileRoot.value.contains(event.target)) {
    profileOpen.value = false
    }
}
function onEscape(event) {
  if (event.key === 'Escape' && profileOpen.value) {
    profileOpen.value = false
      profileButton.value?.focus()
  }
}
function toggleProfile() {
  profileOpen.value = !profileOpen.value
}
async function logout() {
  if (signingOut.value) return
  signingOut.value = true
  let serverLogoutFailed = false
  // Hanya panggil endpoint logout apabila kontrak backend sudah tersedia.
  if (LOGOUT_API_URL && auth.value?.token) {
    try {
      const response = await fetch(LOGOUT_API_URL, {
        method: 'POST',
        headers: { Accept: 'application/json', Authorization: `Bearer ${auth.value.token}` },
        signal: AbortSignal.timeout(5000),
      })
      if (!response.ok) serverLogoutFailed = true
    } catch { serverLogoutFailed = true }
  }
  for (const key of ['auth_token', 'auth_user', 'userRole']) localStorage.removeItem(key)
  sessionStorage.removeItem('redirectAfterLogin')
  // Keranjang dan email Ingat Saya dipertahankan.
  auth.value = null
  if (serverLogoutFailed) window.alert('Sesi lokal telah dihapus, tetapi logout di server belum berhasil.')
  window.location.replace('/')
}

onMounted(() => {
  readAuth()
  window.addEventListener('resize', onResize)
  window.addEventListener('storage', readAuth)
  window.addEventListener('pageshow', readAuth)
  document.addEventListener('click', closeProfile)
  document.addEventListener('keydown', onEscape)
})
onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  window.removeEventListener('storage', readAuth)
  window.removeEventListener('pageshow', readAuth)
  document.removeEventListener('click', closeProfile)
  document.removeEventListener('keydown', onEscape)
})

</script>

<template>
  <header class="sticky top-0 z-40 border-b border-[#e7dbce] dark:border-[#76533e] bg-white/95 dark:bg-[#302016]/95 backdrop-blur">
    <nav aria-label="Navigasi utama" class="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-x-2 px-3 py-3 sm:gap-x-5 sm:px-8 lg:px-10">
      <a href="/" aria-label="KAKAO – Beranda" class="relative block h-12 w-16 shrink-0 sm:h-14 sm:w-24">
        <img src="/kakao-home/logo-kakao.png" alt="KAKAO" class="absolute inset-0 size-full object-contain opacity-100 transition-opacity duration-300 dark:opacity-0 motion-reduce:transition-none" />
        <img src="/kakao-home/logo-kakao-dark.png" alt="" aria-hidden="true" class="absolute inset-0 size-full object-contain opacity-0 transition-opacity duration-300 dark:opacity-100 motion-reduce:transition-none" />
      </a>
      <div class="hidden items-center justify-center gap-6 text-sm font-semibold lg:flex">
        <a v-for="item in menu" :key="item.href" :href="item.href" :aria-current="item.active ? 'page' : undefined" class="kakao-nav-link whitespace-nowrap transition hover:text-[#3b2416] dark:hover:text-[#fff0df]" :class="item.active ? 'text-[#3b2416] dark:text-[#fff0df]' : 'text-[#715645] dark:text-[#e0c7b1]'">{{ item.label }}</a>
      </div>
      <div class="flex items-center gap-2 sm:gap-4">
        <ThemeToggle />
        <a href="/cart" :aria-label="`Keranjang, ${cartCount} item`" title="Keranjang belanja" :aria-current="path === '/cart' ? 'page' : undefined" class="relative mr-1 flex size-10 items-center justify-center rounded-full border border-[#e3d5c6] dark:border-[#76533e] text-[#3b2416] dark:text-[#fff0df] transition hover:bg-[#e8eedc] dark:hover:bg-[#3b482e]">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="size-5"><path d="M3 3h2l2.5 12.5h12L22 6H6"/><circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/></svg>
          <span :key="cartPulse" :class="cartPulse ? 'kakao-cart-pulse' : ''" class="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-[#627447] text-[10px] font-bold text-white">{{ cartCount }}</span>
        </a>
        <template v-if="!auth">
          <a href="/login" class="hidden px-2 py-2.5 text-xs font-semibold lg:inline-flex text-[#3b2416] dark:text-[#fff0df] hover:underline hover:underline-offset-4 sm:px-3 sm:text-sm">Masuk</a>
          <a href="/register" class="hidden border-l border-[#e6d9cb] dark:border-[#76533e] py-2.5 pl-3 text-xs font-semibold lg:inline-flex text-[#3b2416] dark:text-[#fff0df] hover:underline hover:underline-offset-4 sm:pl-4 sm:text-sm">Daftar</a>
        </template>
        <div v-else ref="profileRoot" class="relative shrink-0">
          <button ref="profileButton" type="button" aria-label="Menu profil" :aria-expanded="profileOpen" aria-controls="kakao-profile-dropdown" class="flex cursor-pointer items-center gap-1.5 rounded-full text-[#3b2416] dark:text-[#fff0df] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#95613e] dark:focus-visible:outline-[#e4ae7d]" @click="toggleProfile">
            <span class="flex size-10 items-center justify-center overflow-hidden rounded-full border border-[#e3d5c6] dark:border-[#76533e] bg-[#f1e7d8] dark:bg-[#493224] transition hover:bg-[#e8eedc] dark:hover:bg-[#3b482e]">
              <img v-if="profilePhoto && !photoFailed" :src="profilePhoto" alt="" referrerpolicy="no-referrer" class="size-full object-cover" @error="photoFailed = true" />
              <svg v-else aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="size-5"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>
            </span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="size-3.5 transition-transform" :class="profileOpen ? 'rotate-180' : ''"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <Transition name="kakao-dropdown">
          <div v-if="profileOpen" id="kakao-profile-dropdown" class="absolute top-full right-0 z-50 mt-3 w-48 overflow-hidden rounded-xl border border-[#e7dbce] dark:border-[#76533e] bg-white dark:bg-[#3e2a1f] p-1.5 text-sm shadow-lg">
            <a :href="dashboardHref" class="flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-[#3b2416] dark:text-[#fff0df] transition hover:bg-[#fbf8f3] dark:hover:bg-[#302016]">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="size-4 shrink-0"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
              Dashboard
            </a>
            <div class="mx-2 my-1 border-t border-[#e7dbce] dark:border-[#76533e]"></div>
            <button type="button" :disabled="signingOut" class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left font-semibold text-[#a34535] dark:text-[#f3ada0] transition hover:bg-[#f9eeea] dark:hover:bg-[#5a332c] disabled:cursor-wait disabled:opacity-60" @click="logout">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="size-4 shrink-0"><path d="M10 17l5-5-5-5m5 5H3m10-8h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/></svg>
              {{ signingOut ? 'Keluar...' : 'Log Out' }}
            </button>
          </div>
          </Transition>
        </div>
        <button ref="drawerButton" type="button" class="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#e3d5c6] dark:border-[#76533e] text-[#3b2416] dark:text-[#fff0df] lg:hidden" aria-label="Buka menu navigasi" aria-controls="kakao-mobile-menu" :aria-expanded="drawerOpen" @click="openDrawer">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="size-5"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
      </div>
    </nav>
    <dialog ref="drawer" id="kakao-mobile-menu" aria-labelledby="kakao-menu-title" class="kakao-dialog kakao-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(86vw,340px)] max-w-none border-0 bg-[#fbf8f3] dark:bg-[#302016] p-6 text-[#3b2416] dark:text-[#fff0df] shadow-xl" @close="onDrawerClosed" @click.self="closeDrawer">
      <div class="flex items-center justify-between gap-4 border-b border-[#e6d9cb] dark:border-[#76533e] pb-5">
        <h2 id="kakao-menu-title" class="text-xl font-bold">Menu</h2>
        <button type="button" autofocus aria-label="Tutup menu" class="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#e3d5c6] dark:border-[#76533e]" @click="closeDrawer"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" class="size-5"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
      <nav aria-label="Navigasi mobile" class="mt-5 grid gap-1">
        <a v-for="item in menu" :key="item.href" :href="item.href" :aria-current="item.active ? 'page' : undefined" class="rounded-lg px-3 py-4 text-base font-semibold hover:bg-[#f1e7d8] dark:hover:bg-[#493224]" :class="item.active ? 'bg-[#f1e7d8] dark:bg-[#493224] text-[#3b2416] dark:text-[#fff0df]' : 'text-[#715645] dark:text-[#e0c7b1]'" @click="closeDrawer">{{ item.label }}</a>
        <a href="/cart" class="rounded-lg px-3 py-4 text-base font-semibold text-[#715645] dark:text-[#e0c7b1] hover:bg-[#f1e7d8] dark:hover:bg-[#493224]" @click="closeDrawer">Keranjang ({{ cartCount }})</a>
      </nav>
      <div v-if="!auth" class="mt-6 grid gap-3 border-t border-[#e6d9cb] dark:border-[#76533e] pt-6">
        <a href="/login" class="rounded-lg bg-[#3b2416] dark:bg-[#805637] px-4 py-3 text-center text-sm font-semibold text-white">Masuk</a>
        <a href="/register" class="rounded-lg border border-[#e3d5c6] dark:border-[#76533e] px-4 py-3 text-center text-sm font-semibold">Daftar</a>
      </div>
    </dialog>
  </header>
</template>
