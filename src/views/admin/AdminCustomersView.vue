<script setup>
import { computed, ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

const activeTab = ref('customers') // 'customers' | 'users'
const searchQuery = ref('')
const filterRole = ref('Semua')
const notice = ref('')

// Data Tab 1: Daftar Pembeli / Customer (sesuai PDF halaman 14)
const customers = ref([
  {
    id: 1,
    name: 'Budi Santoso',
    companyName: 'PT Cokelat Nusantara Jaya',
    email: 'budi@cokelatnusantara.co.id',
    phone: '0812-3456-7890',
    address: 'Jl. Raya Puputan No. 112, Renon, Denpasar Selatan, Bali 80234',
    npwp: '01.234.567.8-901.000',
    partnerPublishAllowed: true,
    totalOrders: 6,
    totalSpent: 9450000,
    orderHistory: [
      { orderNumber: 'ORD-2026-001', date: '28 Nov 2026', weight: '10 kg', total: 'Rp1.545.000', status: 'Siap Dikirim' },
      { orderNumber: 'ORD-2026-014', date: '10 Nov 2026', weight: '25 kg', total: 'Rp3.825.000', status: 'Selesai' },
      { orderNumber: 'ORD-2026-022', date: '18 Okt 2026', weight: '27 kg', total: 'Rp4.080.000', status: 'Selesai' }
    ]
  },
  {
    id: 2,
    name: 'Siti Rahmawati',
    companyName: 'Artisan Bean Roastery',
    email: 'siti@artisanbean.id',
    phone: '0819-8765-4321',
    address: 'Jl. Sunset Road No. 88, Seminyak, Kuta, Badung, Bali 80361',
    npwp: '02.876.543.2-904.000',
    partnerPublishAllowed: true,
    totalOrders: 4,
    totalSpent: 6720000,
    orderHistory: [
      { orderNumber: 'ORD-2026-002', date: '29 Nov 2026', weight: '15 kg', total: 'Rp2.310.000', status: 'Diproses' },
      { orderNumber: 'ORD-2026-019', date: '02 Nov 2026', weight: '29 kg', total: 'Rp4.410.000', status: 'Selesai' }
    ]
  },
  {
    id: 3,
    name: 'Made Wirawan',
    companyName: '',
    email: 'made.wirawan88@gmail.com',
    phone: '0857-1122-3344',
    address: 'Br. Tengah, Desa Mendoyo Dangin Tukad, Jembrana, Bali 82261',
    npwp: '-',
    partnerPublishAllowed: false,
    totalOrders: 2,
    totalSpent: 1520000,
    orderHistory: [
      { orderNumber: 'ORD-2026-003', date: '29 Nov 2026', weight: '5 kg', total: 'Rp770.000', status: 'Baru Masuk' },
      { orderNumber: 'ORD-2026-027', date: '12 Okt 2026', weight: '5 kg', total: 'Rp750.000', status: 'Selesai' }
    ]
  },
  {
    id: 4,
    name: 'Andi Pratama',
    companyName: 'CV Bali Kakao Ekspor',
    email: 'procurement@balikakao.com',
    phone: '0813-9988-7766',
    address: 'Jl. Bypass Ngurah Rai No. 45, Sanur, Denpasar, Bali 80228',
    npwp: '03.456.789.0-902.000',
    partnerPublishAllowed: false,
    totalOrders: 3,
    totalSpent: 7850000,
    orderHistory: [
      { orderNumber: 'ORD-2026-004', date: '30 Nov 2026', weight: '20 kg', total: 'Rp3.075.000', status: 'Baru Masuk' },
      { orderNumber: 'ORD-2026-011', date: '20 Okt 2026', weight: '31 kg', total: 'Rp4.775.000', status: 'Selesai' }
    ]
  }
])

// Data Tab 2: Manajemen Akun Pengguna — Admin & Customer (sesuai PDF halaman 14)
const userAccounts = ref([
  {
    id: 'USR-001',
    name: 'Indah (Administrator)',
    email: 'admin@kakaojembrana.id',
    role: 'Admin',
    lastLogin: '30 Nov 2026, 06:30',
    isActive: true
  },
  {
    id: 'USR-002',
    name: 'Budi Santoso',
    email: 'budi@cokelatnusantara.co.id',
    role: 'Customer',
    lastLogin: '28 Nov 2026, 09:42',
    isActive: true
  },
  {
    id: 'USR-003',
    name: 'Siti Rahmawati',
    email: 'siti@artisanbean.id',
    role: 'Customer',
    lastLogin: '29 Nov 2026, 11:20',
    isActive: true
  },
  {
    id: 'USR-004',
    name: 'Made Wirawan',
    email: 'made.wirawan88@gmail.com',
    role: 'Customer',
    lastLogin: '29 Nov 2026, 16:52',
    isActive: true
  },
  {
    id: 'USR-005',
    name: 'Andi Pratama',
    email: 'procurement@balikakao.com',
    role: 'Customer',
    lastLogin: '30 Nov 2026, 05:25',
    isActive: true
  },
  {
    id: 'USR-006',
    name: 'Rudi Hartono (Akun Nonaktif)',
    email: 'rudi.demo@example.com',
    role: 'Customer',
    lastLogin: '14 Okt 2026, 13:10',
    isActive: false
  }
])

// Ringkasan Statistik
const stats = computed(() => [
  {
    label: 'Total Pembeli Terdaftar',
    value: customers.value.length,
    number: '01',
    description: 'Individu & perusahaan pembeli kakao'
  },
  {
    label: 'Pembeli Perusahaan / Usaha',
    value: customers.value.filter((c) => Boolean(c.companyName)).length,
    number: '02',
    description: 'Akun mitra badan usaha / roastery'
  },
  {
    label: 'Izin Publikasi Mitra',
    value: customers.value.filter((c) => c.partnerPublishAllowed).length,
    number: '03',
    description: 'Tampil di daftar mitra halaman beranda'
  },
  {
    label: 'Akun Login Aktif',
    value: userAccounts.value.filter((u) => u.isActive).length,
    number: '04',
    description: `Dari total ${userAccounts.value.length} akun Admin & Customer`
  }
])

// Filter Tab 1: Daftar Pembeli
const filteredCustomers = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()
  return customers.value.filter((c) => {
    return (
      !keyword ||
      c.name.toLowerCase().includes(keyword) ||
      (c.companyName && c.companyName.toLowerCase().includes(keyword)) ||
      c.email.toLowerCase().includes(keyword) ||
      c.phone.toLowerCase().includes(keyword) ||
      c.address.toLowerCase().includes(keyword)
    )
  })
})

// Filter Tab 2: Manajemen Akun Pengguna
const filteredUsers = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()
  return userAccounts.value.filter((u) => {
    const matchesSearch =
      !keyword ||
      u.name.toLowerCase().includes(keyword) ||
      u.email.toLowerCase().includes(keyword) ||
      u.id.toLowerCase().includes(keyword)

    const matchesRole = filterRole.value === 'Semua' || u.role === filterRole.value
    return matchesSearch && matchesRole
  })
})

// Toggle Aktif / Nonaktif Akun Login
function toggleAccountStatus(user) {
  user.isActive = !user.isActive
  const statusLabel = user.isActive ? 'diaktifkan kembali' : 'dinonaktifkan (diblokir)'
  notice.value = `Akses login untuk akun ${user.name} (${user.email}) berhasil ${statusLabel}.`
}

// ==========================================
// MODAL: DETAIL & RIWAYAT BELANJA PEMBELI
// ==========================================
const showDetailModal = ref(false)
const selectedCustomer = ref(null)

function openCustomerDetail(customer) {
  selectedCustomer.value = customer
  showDetailModal.value = true
}

function formatRupiah(amount) {
  return (
    'Rp' +
    new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 0
    }).format(Number(amount) || 0)
  )
}
</script>

<template>
  <AdminLayout
    active-menu="customers"
    page-title="Data Pembeli"
    page-subtitle="Manajemen Customer, Mitra Usaha & Hak Akses Akun"
  >
    <main class="admin-dashboard-page mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-9">

      <!-- NOTICE -->
      <div
        v-if="notice"
        class="mb-6 flex items-center justify-between gap-4 rounded-xl border border-[#e6d9cb] bg-[#f7f0e5] px-4 py-3 text-sm text-[#715645]"
        role="status"
      >
        <span>{{ notice }}</span>
        <button
          type="button"
          aria-label="Tutup pemberitahuan"
          class="text-xl leading-none transition hover:text-[#3b2416]"
          @click="notice = ''"
        >
          ×
        </button>
      </div>

      <!-- HEADER SECTION -->
      <section class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
            RELASI PELANGGAN & PENGGUNA
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Manajemen Pengguna & Pembeli
          </h1>
          <p class="mt-1.5 max-w-2xl text-xs leading-5 text-[#756356]">
            Kelola direktori pembeli individu maupun perusahaan, pantau izin publikasi mitra di halaman beranda, serta atur status aktif/nonaktif akun pengguna.
          </p>
        </div>

        <a
          href="/admin/customers/form"
          class="inline-flex items-center gap-2 rounded-xl bg-[#3b2416] px-5 py-3 text-xs font-semibold tracking-wide text-[#fffdf9] transition hover:bg-[#523422]"
        >
          <span class="text-base leading-none">+</span>
          Tambah Data Pembeli
        </a>
      </section>

      <!-- SUMMARY STATISTICS -->
      <section class="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistik pembeli">
        <div
          v-for="(item, index) in stats"
          :key="item.label"
          class="group rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 transition duration-200 hover:border-[#c9b49c] hover:bg-[#faf8f1]"
        >
          <div class="mb-5 flex items-start justify-between gap-3">
            <p class="max-w-[190px] text-sm leading-6 text-[#756356]">
              {{ item.label }}
            </p>
            <span class="text-[10px] tracking-widest text-[#a8b882]">
              {{ item.number }}
            </span>
          </div>

          <h3
            class="break-words font-serif text-2xl sm:text-3xl"
            :class="index === 0 ? 'text-[#627447]' : 'text-[#3b2416]'"
          >
            {{ item.value }}
          </h3>

          <p class="mt-2.5 text-[11px] leading-5 text-[#8a786a]">
            {{ item.description }}
          </p>

          <div class="mt-4 h-px w-full bg-[#ede4d5]">
            <div
              class="h-px w-1/3 bg-[#a8b882] transition-all duration-300 group-hover:w-2/3"
            ></div>
          </div>
        </div>
      </section>

      <!-- MAIN PANEL WITH TABS (Sesuai PDF Halaman 14) -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6">

        <!-- TAB SWITCHER & SEARCH -->
        <div class="mb-6 flex flex-col justify-between gap-4 border-b border-[#e6d9cb] pb-4 lg:flex-row lg:items-center">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="rounded-lg px-4 py-2 text-xs font-semibold transition"
              :class="
                activeTab === 'customers'
                  ? 'bg-[#3b2416] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="activeTab = 'customers'"
            >
              Daftar Pembeli (Customer) ({{ customers.length }})
            </button>

            <button
              type="button"
              class="rounded-lg px-4 py-2 text-xs font-semibold transition"
              :class="
                activeTab === 'users'
                  ? 'bg-[#3b2416] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="activeTab = 'users'"
            >
              Manajemen Akun Pengguna ({{ userAccounts.length }})
            </button>
          </div>

          <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              v-model="searchQuery"
              type="search"
              :placeholder="activeTab === 'customers' ? 'Cari nama, perusahaan, email, alamat...' : 'Cari nama akun atau email...'"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none sm:w-64"
            />

            <select
              v-if="activeTab === 'users'"
              v-model="filterRole"
              class="rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            >
              <option value="Semua">Semua Role</option>
              <option value="Admin">Admin</option>
              <option value="Customer">Customer</option>
            </select>
          </div>
        </div>

        <!-- ========================================== -->
        <!-- TAB 1: DAFTAR PEMBELI (CUSTOMER)           -->
        <!-- ========================================== -->
        <div v-if="activeTab === 'customers'" class="overflow-x-auto">
          <table class="w-full min-w-[1040px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Nama Pembeli</th>
                <th class="px-3 py-4 font-semibold">Perusahaan</th>
                <th class="px-3 py-4 font-semibold">Email & Telepon</th>
                <th class="px-3 py-4 font-semibold">Alamat</th>
                <th class="px-3 py-4 font-semibold">NPWP</th>
                <th class="px-3 py-4 font-semibold">Izin Publikasi Mitra</th>
                <th class="px-3 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="cust in filteredCustomers"
                :key="cust.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ cust.name }}
                </td>

                <td class="px-3 py-4 text-xs text-[#3b2416]">
                  <span v-if="cust.companyName" class="font-medium text-[#627447]">
                    {{ cust.companyName }}
                  </span>
                  <span v-else class="text-[#9a887a]">Individu</span>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  <div class="text-[#3b2416]">{{ cust.email }}</div>
                  <div class="mt-0.5">{{ cust.phone }}</div>
                </td>

                <td class="max-w-[220px] px-3 py-4 text-xs leading-5 text-[#756356]">
                  {{ cust.address }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-mono text-xs text-[#756356]">
                  {{ cust.npwp }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="
                      cust.partnerPublishAllowed
                        ? 'bg-[#e9eedf] text-[#627447]'
                        : 'bg-[#f5f1e8] text-[#715645]'
                    "
                  >
                    {{ cust.partnerPublishAllowed ? 'Diizinkan' : 'Tidak Publik' }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <button
                    type="button"
                    class="rounded-lg border border-[#d6c5b3] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#3b2416] transition hover:border-[#3b2416] hover:bg-[#f5f1e8]"
                    @click="openCustomerDetail(cust)"
                  >
                    Lihat Detail & Riwayat Belanja
                  </button>
                </td>
              </tr>

              <tr v-if="filteredCustomers.length === 0">
                <td colspan="7" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ada data pembeli yang sesuai dengan pencarian.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ========================================== -->
        <!-- TAB 2: MANAJEMEN AKUN PENGGUNA             -->
        <!-- ========================================== -->
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[840px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">ID Akun</th>
                <th class="px-3 py-4 font-semibold">Nama Pengguna</th>
                <th class="px-3 py-4 font-semibold">Email Login</th>
                <th class="px-3 py-4 font-semibold">Peran (Role)</th>
                <th class="px-3 py-4 font-semibold">Login Terakhir</th>
                <th class="px-3 py-4 font-semibold">Status Akses</th>
                <th class="px-3 py-4 font-semibold">Kontrol Akses</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="user in filteredUsers"
                :key="user.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-mono text-xs text-[#756356]">
                  {{ user.id }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ user.name }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ user.email }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="
                      user.role === 'Admin'
                        ? 'bg-[#3b2416] text-[#fffdf9]'
                        : 'bg-[#f5f1e8] text-[#715645]'
                    "
                  >
                    {{ user.role }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ user.lastLogin }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="
                      user.isActive
                        ? 'bg-[#e9eedf] text-[#627447]'
                        : 'bg-[#f5d5d0] text-[#9e3c2f]'
                    "
                  >
                    {{ user.isActive ? 'Aktif' : 'Nonaktif / Diblokir' }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <button
                    type="button"
                    role="switch"
                    :aria-checked="user.isActive"
                    class="inline-flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition"
                    :class="
                      user.isActive
                        ? 'border-[#d6c5b3] bg-[#fffdf9] text-[#9e3c2f] hover:bg-[#f5d5d0]/40'
                        : 'border-[#627447] bg-[#e9eedf] text-[#627447] hover:bg-[#dce5cc]'
                    "
                    @click="toggleAccountStatus(user)"
                  >
                    <span
                      class="inline-block h-2.5 w-2.5 rounded-full"
                      :class="user.isActive ? 'bg-[#627447]' : 'bg-[#9e3c2f]'"
                    ></span>
                    {{ user.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun' }}
                  </button>
                </td>
              </tr>

              <tr v-if="filteredUsers.length === 0">
                <td colspan="7" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ada akun pengguna yang sesuai dengan filter.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356]">
        - Nama perusahaan dengan status izin publikasi "Diizinkan" akan ditampilkan pada bagian Daftar Mitra Pembeli di halaman beranda publik.
      </p>
    </main>

    <!-- ========================================================== -->
    <!-- MODAL: DETAIL & RIWAYAT BELANJA PEMBELI (PDF Halaman 14)   -->
    <!-- ========================================================== -->
    <div
      v-if="showDetailModal && selectedCustomer"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#3b2416]/50 p-4 backdrop-blur-xs"
    >
      <div class="my-8 w-full max-w-2xl rounded-2xl border border-[#e6d9cb] bg-[#fffdf9] p-6 shadow-xl">
        <div class="mb-5 flex items-start justify-between border-b border-[#ede4d5] pb-4">
          <div>
            <p class="text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
              PROFIL & RIWAYAT BELANJA
            </p>
            <h3 class="mt-1 font-serif text-2xl text-[#3b2416]">
              {{ selectedCustomer.name }}
            </h3>
            <p v-if="selectedCustomer.companyName" class="text-xs font-medium text-[#627447]">
              {{ selectedCustomer.companyName }}
            </p>
          </div>
          <button
            type="button"
            class="text-2xl leading-none text-[#756356] hover:text-[#3b2416]"
            @click="showDetailModal = false"
          >
            ×
          </button>
        </div>

        <div class="space-y-5">
          <!-- Informasi Detail Pembeli -->
          <div class="grid grid-cols-1 gap-4 rounded-xl border border-[#eadfd5] bg-[#faf8f1] p-4 text-xs sm:grid-cols-2">
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-[#756356]">Email & Telepon</span>
              <p class="mt-1 font-medium text-[#3b2416]">{{ selectedCustomer.email }}</p>
              <p class="text-[#756356]">{{ selectedCustomer.phone }}</p>
            </div>
            <div>
              <span class="block text-[10px] uppercase tracking-wider text-[#756356]">NPWP & Publikasi Mitra</span>
              <p class="mt-1 font-mono text-[#3b2416]">NPWP: {{ selectedCustomer.npwp }}</p>
              <p class="text-[#627447]">
                Publikasi Beranda: {{ selectedCustomer.partnerPublishAllowed ? 'Diizinkan' : 'Tidak Diizinkan' }}
              </p>
            </div>
            <div class="sm:col-span-2">
              <span class="block text-[10px] uppercase tracking-wider text-[#756356]">Alamat Lengkap</span>
              <p class="mt-1 leading-5 text-[#3b2416]">{{ selectedCustomer.address }}</p>
            </div>
          </div>

          <!-- Ringkasan Transaksi -->
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-4">
              <p class="text-[11px] text-[#756356]">Total Frekuensi Pesanan</p>
              <p class="mt-1 font-serif text-2xl text-[#3b2416]">{{ selectedCustomer.totalOrders }} Pesanan</p>
            </div>
            <div class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-4">
              <p class="text-[11px] text-[#756356]">Akumulasi Nilai Pembelian</p>
              <p class="mt-1 font-serif text-2xl text-[#627447]">{{ formatRupiah(selectedCustomer.totalSpent) }}</p>
            </div>
          </div>

          <!-- Tabel Riwayat Belanja -->
          <div>
            <h4 class="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#3b2416]">
              Riwayat Pesanan Pembeli
            </h4>
            <div class="overflow-x-auto rounded-xl border border-[#e6d9cb]">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="border-b border-[#e6d9cb] bg-[#faf8f1] text-[10px] uppercase text-[#756356]">
                    <th class="px-3 py-3 font-semibold">No. Pesanan</th>
                    <th class="px-3 py-3 font-semibold">Tanggal</th>
                    <th class="px-3 py-3 font-semibold">Berat</th>
                    <th class="px-3 py-3 font-semibold">Total</th>
                    <th class="px-3 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="ord in selectedCustomer.orderHistory"
                    :key="ord.orderNumber"
                    class="border-b border-[#ede4d5]"
                  >
                    <td class="px-3 py-3 font-semibold text-[#3b2416]">{{ ord.orderNumber }}</td>
                    <td class="px-3 py-3 text-[#756356]">{{ ord.date }}</td>
                    <td class="px-3 py-3 text-[#756356]">{{ ord.weight }}</td>
                    <td class="px-3 py-3 font-medium text-[#3b2416]">{{ ord.total }}</td>
                    <td class="px-3 py-3">
                      <span class="rounded-full bg-[#e9eedf] px-2.5 py-0.5 text-[10px] font-medium text-[#627447]">
                        {{ ord.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="flex justify-end border-t border-[#ede4d5] pt-4">
            <button
              type="button"
              class="rounded-xl bg-[#3b2416] px-5 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422]"
              @click="showDetailModal = false"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>