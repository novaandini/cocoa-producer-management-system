<script setup>
import { computed, ref, watch } from 'vue'
import AdminLayout from './AdminLayout.vue'

// Data contoh tersimpan di localStorage agar perubahan status tetap bertahan saat refresh (sebelum terhubung ke API Laravel)
const STORAGE_KEY = 'kakao_admin_orders_v2'

const statusTabs = [
  'Semua',
  'Baru Masuk',
  'Dikonfirmasi',
  'Diproses / QC / Dikemas',
  'Siap Dikirim',
  'Dikirim',
  'Selesai',
  'Dibatalkan'
]

// Tahapan status sesuai PDF halaman 13
const updateStatusOptions = [
  'Baru Masuk',
  'Dikonfirmasi',
  'Diproses',
  'Quality Check',
  'Dikemas',
  'Siap Dikirim',
  'Dikirim',
  'Selesai',
  'Dibatalkan'
]

const initialOrders = [
  {
    id: 1,
    orderNumber: 'ORD-2026-001',
    orderDate: '28 Nov 2026, 09:40',
    customerName: 'Budi Santoso',
    companyName: 'PT Cokelat Nusantara Jaya',
    phone: '0812-3456-7890',
    shippingAddress: 'Jl. Raya Puputan No. 112, Renon, Denpasar Selatan, Bali 80234',
    customerNotes: 'Mohon sertakan salinan hasil uji lab QC di dalam paket.',
    totalWeight: 10,
    shippingCost: 45000,
    totalAmount: 1545000,
    paymentStatus: 'Lunas',
    paymentMethod: 'BCA Virtual Account',
    orderStatus: 'Siap Dikirim',
    items: [
      {
        productName: 'Cocoa Bean A (Fermentasi)',
        batchCode: 'BTH-2026-001',
        weight: 10,
        pricePerKg: 150000,
        subtotal: 1500000
      }
    ],
    statusHistory: [
      {
        status: 'Baru Masuk',
        timestamp: '28 Nov 2026, 09:40',
        note: 'Pesanan dibuat oleh pembeli melalui sistem.'
      },
      {
        status: 'Dikonfirmasi',
        timestamp: '28 Nov 2026, 10:15',
        note: 'Pembayaran Midtrans Settlement (Lunas). Pesanan dikonfirmasi otomatis.'
      },
      {
        status: 'Dikemas',
        timestamp: '28 Nov 2026, 14:20',
        note: 'Karung goni food-grade telah disegel oleh tim gudang.'
      },
      {
        status: 'Siap Dikirim',
        timestamp: '29 Nov 2026, 08:30',
        note: 'Menunggu penjadwalan pickup kurir ekspedisi.'
      }
    ]
  },
  {
    id: 2,
    orderNumber: 'ORD-2026-002',
    orderDate: '29 Nov 2026, 11:15',
    customerName: 'Siti Rahmawati',
    companyName: 'Artisan Bean Roastery',
    phone: '0819-8765-4321',
    shippingAddress: 'Jl. Sunset Road No. 88, Seminyak, Kuta, Badung, Bali 80361',
    customerNotes: 'Pengiriman pada jam kerja 09.00 - 16.00 WITA.',
    totalWeight: 15,
    shippingCost: 60000,
    totalAmount: 2310000,
    paymentStatus: 'Lunas',
    paymentMethod: 'QRIS',
    orderStatus: 'Diproses',
    items: [
      {
        productName: 'Cocoa Bean B (Fermentasi)',
        batchCode: 'BTH-2026-002',
        weight: 15,
        pricePerKg: 150000,
        subtotal: 2250000
      }
    ],
    statusHistory: [
      {
        status: 'Baru Masuk',
        timestamp: '29 Nov 2026, 11:15',
        note: 'Pesanan masuk dari customer.'
      },
      {
        status: 'Diproses',
        timestamp: '29 Nov 2026, 13:05',
        note: 'Pembayaran lunas. Alokasi stok dari batch BTH-2026-002 sedang ditimbang.'
      }
    ]
  },
  {
    id: 3,
    orderNumber: 'ORD-2026-003',
    orderDate: '29 Nov 2026, 16:50',
    customerName: 'Made Wirawan',
    companyName: '',
    phone: '0857-1122-3344',
    shippingAddress: 'Br. Tengah, Desa Mendoyo Dangin Tukad, Jembrana, Bali 82261',
    customerNotes: '-',
    totalWeight: 5,
    shippingCost: 20000,
    totalAmount: 770000,
    paymentStatus: 'Lunas',
    paymentMethod: 'GoPay',
    orderStatus: 'Baru Masuk',
    items: [
      {
        productName: 'Cocoa Bean C (Non-Fermentasi)',
        batchCode: 'BTH-2026-003',
        weight: 5,
        pricePerKg: 150000,
        subtotal: 750000
      }
    ],
    statusHistory: [
      {
        status: 'Baru Masuk',
        timestamp: '29 Nov 2026, 16:50',
        note: 'Pembayaran lunas via GoPay. Menunggu konfirmasi admin.'
      }
    ]
  },
  {
    id: 4,
    orderNumber: 'ORD-2026-004',
    orderDate: '30 Nov 2026, 05:20',
    customerName: 'Andi Pratama',
    companyName: 'CV Bali Kakao Ekspor',
    phone: '0813-9988-7766',
    shippingAddress: 'Jl. Bypass Ngurah Rai No. 45, Sanur, Denpasar, Bali 80228',
    customerNotes: 'Tolong pisahkan per karung 10 kg.',
    totalWeight: 20,
    shippingCost: 75000,
    totalAmount: 3075000,
    paymentStatus: 'Menunggu Pembayaran',
    paymentMethod: 'Mandiri Virtual Account',
    orderStatus: 'Baru Masuk',
    items: [
      {
        productName: 'Cocoa Bean A (Fermentasi)',
        batchCode: 'BTH-2026-001',
        weight: 8,
        pricePerKg: 150000,
        subtotal: 1200000
      },
      {
        productName: 'Cocoa Bean B (Fermentasi)',
        batchCode: 'BTH-2026-002',
        weight: 12,
        pricePerKg: 150000,
        subtotal: 1800000
      }
    ],
    statusHistory: [
      {
        status: 'Baru Masuk',
        timestamp: '30 Nov 2026, 05:20',
        note: 'Menunggu pelunasan tagihan melalui Midtrans.'
      }
    ]
  },
  {
    id: 5,
    orderNumber: 'ORD-2026-005',
    orderDate: '25 Nov 2026, 14:10',
    customerName: 'Rina Kusuma',
    companyName: 'Kopi & Cokelat Kita',
    phone: '0821-4455-6677',
    shippingAddress: 'Jl. Gatot Subroto Barat No. 201, Denpasar, Bali 80117',
    customerNotes: '-',
    totalWeight: 12,
    shippingCost: 50000,
    totalAmount: 1850000,
    paymentStatus: 'Lunas',
    paymentMethod: 'Kartu Kredit',
    orderStatus: 'Selesai',
    items: [
      {
        productName: 'Cocoa Bean B (Fermentasi)',
        batchCode: 'BTH-2026-002',
        weight: 12,
        pricePerKg: 150000,
        subtotal: 1800000
      }
    ],
    statusHistory: [
      {
        status: 'Baru Masuk',
        timestamp: '25 Nov 2026, 14:10',
        note: 'Pesanan masuk.'
      },
      {
        status: 'Dikirim',
        timestamp: '26 Nov 2026, 10:00',
        note: 'Dikirim melalui ekspedisi lokal.'
      },
      {
        status: 'Selesai',
        timestamp: '27 Nov 2026, 15:30',
        note: 'Pesanan telah dikonfirmasi diterima oleh pembeli.'
      }
    ]
  }
]

const searchOrder = ref('')
const activeStatusTab = ref('Semua')
const storageNotice = ref('')
const notice = ref('')

function readOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      return JSON.parse(JSON.stringify(initialOrders))
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      throw new Error('Format penyimpanan tidak sesuai')
    }
    return parsed
  } catch {
    storageNotice.value =
      'Data simulasi di browser tidak dapat dibaca. Menampilkan data awal.'
    return JSON.parse(JSON.stringify(initialOrders))
  }
}

const orders = ref(readOrders())

watch(
  orders,
  (currentOrders) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentOrders))
      storageNotice.value = ''
    } catch {
      storageNotice.value =
        'Perubahan status tampil di layar, tetapi gagal disimpan ke penyimpanan browser.'
    }
  },
  { deep: true }
)

// Ringkasan Statistik (konsisten dengan kartu di DashboardView.vue)
const stats = computed(() => [
  {
    label: 'Pesanan Baru Masuk',
    value: orders.value.filter((o) => o.orderStatus === 'Baru Masuk').length,
    number: '01',
    description: 'Menunggu konfirmasi awal admin'
  },
  {
    label: 'Diproses / QC / Dikemas',
    value: orders.value.filter((o) =>
      ['Dikonfirmasi', 'Diproses', 'Quality Check', 'Dikemas', 'Siap Dikirim'].includes(o.orderStatus)
    ).length,
    number: '02',
    description: 'Tahap penimbangan hingga siap kirim'
  },
  {
    label: 'Dalam Pengiriman',
    value: orders.value.filter((o) => o.orderStatus === 'Dikirim').length,
    number: '03',
    description: 'Sedang dalam perjalanan ke pembeli'
  },
  {
    label: 'Pesanan Selesai',
    value: orders.value.filter((o) => o.orderStatus === 'Selesai').length,
    number: '04',
    description: 'Transaksi tuntas dan diterima pembeli'
  }
])

// Filter Tab & Pencarian
const filteredOrders = computed(() => {
  const keyword = searchOrder.value.trim().toLowerCase()

  return orders.value.filter((order) => {
    const matchesSearch =
      !keyword ||
      order.orderNumber.toLowerCase().includes(keyword) ||
      order.customerName.toLowerCase().includes(keyword) ||
      (order.companyName && order.companyName.toLowerCase().includes(keyword))

    let matchesTab = true
    if (activeStatusTab.value === 'Diproses / QC / Dikemas') {
      matchesTab = ['Diproses', 'Quality Check', 'Dikemas'].includes(order.orderStatus)
    } else if (activeStatusTab.value !== 'Semua') {
      matchesTab = order.orderStatus === activeStatusTab.value
    }

    return matchesSearch && matchesTab
  })
})

// ==========================================
// MODAL DETAIL & PROSES PESANAN ADMIN
// ==========================================
const showDetailModal = ref(false)
const selectedOrder = ref(null)
const statusUpdateForm = ref({
  nextStatus: '',
  adminNote: ''
})

function openOrderDetail(order) {
  selectedOrder.value = order
  statusUpdateForm.value = {
    nextStatus: order.orderStatus,
    adminNote: ''
  }
  showDetailModal.value = true
}

function submitStatusUpdate() {
  if (!selectedOrder.value || !statusUpdateForm.value.nextStatus) return

  const newStatus = statusUpdateForm.value.nextStatus
  const noteText =
    statusUpdateForm.value.adminNote.trim() ||
    `Status pesanan diperbarui menjadi ${newStatus} oleh admin.`

  selectedOrder.value.orderStatus = newStatus
  selectedOrder.value.statusHistory.push({
    status: newStatus,
    timestamp: '30 Nov 2026, 06:39',
    note: noteText
  })

  const orderNum = selectedOrder.value.orderNumber
  showDetailModal.value = false
  notice.value = `Status pesanan ${orderNum} berhasil diperbarui menjadi "${newStatus}".`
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
    active-menu="orders"
    page-title="Pesanan"
    page-subtitle="Administrator"
  >
    <main class="admin-dashboard-page mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-9">

      <!-- NOTIFICATIONS -->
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

      <div
        v-if="storageNotice"
        class="mb-6 rounded-xl border border-[#e6d9cb] bg-[#f7f0e5] px-4 py-3 text-sm text-[#a16038]"
        role="alert"
      >
        {{ storageNotice }}
      </div>

      <!-- HEADER SECTION -->
      <section class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
            OPERASIONAL PENJUALAN
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Manajemen Pesanan
          </h1>
          <p class="mt-1.5 max-w-2xl text-xs leading-5 text-[#756356]">
            Kelola pesanan masuk, pantau status pelunasan otomatis Midtrans, verifikasi alokasi kode batch, serta perbarui tahapan pemrosesan pesanan.
          </p>
        </div>

        <a
          href="/admin/dashboard"
          class="text-sm font-medium text-[#627447] transition hover:text-[#3b2416]"
        >
          ← Kembali ke Dashboard
        </a>
      </section>

      <!-- SUMMARY STATISTICS -->
      <section class="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistik pesanan">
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
            :class="index === 3 ? 'text-[#627447]' : 'text-[#3b2416]'"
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

      <!-- ORDERS PANEL -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6">

        <!-- TAB FILTER STATUS PESANAN & SEARCH (Sesuai PDF Halaman 13) -->
        <div class="mb-6 flex flex-col justify-between gap-4 border-b border-[#e6d9cb] pb-4">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="tab in statusTabs"
              :key="tab"
              type="button"
              class="rounded-lg px-3.5 py-2 text-xs font-semibold transition"
              :class="
                activeStatusTab === tab
                  ? 'bg-[#3b2416] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="activeStatusTab = tab"
            >
              {{ tab }}
            </button>
          </div>

          <div class="flex justify-end">
            <input
              v-model="searchOrder"
              type="search"
              placeholder="Cari nomor pesanan, nama pembeli, perusahaan..."
              aria-label="Cari pesanan"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none sm:w-72"
            />
          </div>
        </div>

        <!-- TABEL DAFTAR PESANAN (Sesuai PDF Halaman 13) -->
        <div class="overflow-x-auto">
          <table class="w-full min-w-[920px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Nomor Pesanan</th>
                <th class="px-3 py-4 font-semibold">Tanggal Pesan</th>
                <th class="px-3 py-4 font-semibold">Pembeli / Perusahaan</th>
                <th class="px-3 py-4 font-semibold">Total Berat</th>
                <th class="px-3 py-4 font-semibold">Total Tagihan</th>
                <th class="px-3 py-4 font-semibold">Status Pembayaran</th>
                <th class="px-3 py-4 font-semibold">Status Pesanan</th>
                <th class="px-3 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="order in filteredOrders"
                :key="order.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ order.orderNumber }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ order.orderDate }}
                </td>

                <td class="px-3 py-4">
                  <div class="font-medium text-[#3b2416]">{{ order.customerName }}</div>
                  <div v-if="order.companyName" class="mt-0.5 text-[11px] text-[#8a786a]">
                    {{ order.companyName }}
                  </div>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-[#756356]">
                  {{ order.totalWeight }} kg
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ formatRupiah(order.totalAmount) }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="
                      order.paymentStatus === 'Lunas'
                        ? 'bg-[#e9eedf] text-[#627447]'
                        : 'bg-[#f1d59f]/40 text-[#80602e]'
                    "
                  >
                    {{ order.paymentStatus }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="{
                      'bg-[#e9eedf] text-[#627447]': order.orderStatus === 'Selesai',
                      'bg-[#f1d59f]/50 text-[#80602e]': ['Siap Dikirim', 'Dikirim'].includes(order.orderStatus),
                      'bg-[#f5d5d0] text-[#9e3c2f]': order.orderStatus === 'Dibatalkan',
                      'bg-[#f5f1e8] text-[#715645]': !['Selesai', 'Siap Dikirim', 'Dikirim', 'Dibatalkan'].includes(order.orderStatus)
                    }"
                  >
                    {{ order.orderStatus }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <button
                    type="button"
                    class="rounded-lg border border-[#d6c5b3] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#3b2416] transition hover:border-[#3b2416] hover:bg-[#f5f1e8]"
                    @click="openOrderDetail(order)"
                  >
                    Kelola Pesanan
                  </button>
                </td>
              </tr>

              <tr v-if="filteredOrders.length === 0">
                <td colspan="8" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ada pesanan yang sesuai dengan filter saat ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356]">
        - Status pembayaran disinkronkan otomatis melalui notifikasi Midtrans. Data pesanan pada halaman ini masih menggunakan simulasi frontend sebelum terhubung ke API Laravel.
      </p>
    </main>

    <!-- ========================================================== -->
    <!-- MODAL: DETAIL & PROSES PESANAN ADMIN (PDF Halaman 13)      -->
    <!-- ========================================================== -->
    <div
      v-if="showDetailModal && selectedOrder"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#3b2416]/50 p-4 backdrop-blur-xs"
    >
      <div class="my-8 w-full max-w-3xl rounded-2xl border border-[#e6d9cb] bg-[#fffdf9] p-6 shadow-xl">
        <!-- Modal Header -->
        <div class="mb-5 flex items-start justify-between border-b border-[#ede4d5] pb-4">
          <div>
            <p class="text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
              DETAIL & PEMROSESAN PESANAN
            </p>
            <div class="mt-1 flex flex-wrap items-center gap-3">
              <h3 class="font-serif text-2xl text-[#3b2416]">
                {{ selectedOrder.orderNumber }}
              </h3>
              <span
                class="rounded-full px-3 py-0.5 text-[11px] font-medium"
                :class="
                  selectedOrder.paymentStatus === 'Lunas'
                    ? 'bg-[#e9eedf] text-[#627447]'
                    : 'bg-[#f1d59f]/40 text-[#80602e]'
                "
              >
                {{ selectedOrder.paymentStatus }} ({{ selectedOrder.paymentMethod }})
              </span>
            </div>
          </div>
          <button
            type="button"
            class="text-2xl leading-none text-[#756356] hover:text-[#3b2416]"
            @click="showDetailModal = false"
          >
            ×
          </button>
        </div>

        <div class="max-h-[75vh] space-y-6 overflow-y-auto pr-1">
          <!-- 1. Rincian Data Pembeli, Alamat Pengiriman & Catatan Pembeli -->
          <div class="grid grid-cols-1 gap-4 rounded-xl border border-[#eadfd5] bg-[#faf8f1] p-4 sm:grid-cols-2">
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-wider text-[#756356]">
                Data Pembeli
              </p>
              <p class="mt-1 text-sm font-semibold text-[#3b2416]">
                {{ selectedOrder.customerName }}
              </p>
              <p v-if="selectedOrder.companyName" class="text-xs text-[#627447]">
                {{ selectedOrder.companyName }}
              </p>
              <p class="mt-1 text-xs text-[#756356]">
                Telp / WhatsApp: {{ selectedOrder.phone }}
              </p>
            </div>

            <div>
              <p class="text-[10px] font-semibold uppercase tracking-wider text-[#756356]">
                Alamat Pengiriman & Catatan
              </p>
              <p class="mt-1 text-xs leading-5 text-[#3b2416]">
                {{ selectedOrder.shippingAddress }}
              </p>
              <p class="mt-1.5 text-[11px] italic text-[#8a786a]">
                Catatan Pembeli: "{{ selectedOrder.customerNotes }}"
              </p>
            </div>
          </div>

          <!-- 2. Tabel Item Pesanan & Alokasi Kode Batch Asal Barang -->
          <div>
            <h4 class="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#3b2416]">
              Rincian Item & Alokasi Kode Batch
            </h4>
            <div class="overflow-x-auto rounded-xl border border-[#e6d9cb]">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="border-b border-[#e6d9cb] bg-[#faf8f1] text-[10px] uppercase text-[#756356]">
                    <th class="px-3 py-3 font-semibold">Produk Kakao</th>
                    <th class="px-3 py-3 font-semibold">Kode Batch Asal</th>
                    <th class="px-3 py-3 font-semibold">Berat</th>
                    <th class="px-3 py-3 font-semibold">Harga / kg</th>
                    <th class="px-3 py-3 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(item, idx) in selectedOrder.items"
                    :key="idx"
                    class="border-b border-[#ede4d5]"
                  >
                    <td class="px-3 py-3 font-medium text-[#3b2416]">
                      {{ item.productName }}
                    </td>
                    <td class="px-3 py-3">
                      <span class="rounded bg-[#f5f1e8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#627447]">
                        {{ item.batchCode }}
                      </span>
                    </td>
                    <td class="px-3 py-3 text-[#756356]">{{ item.weight }} kg</td>
                    <td class="px-3 py-3 text-[#756356]">{{ formatRupiah(item.pricePerKg) }}</td>
                    <td class="px-3 py-3 text-right font-medium text-[#3b2416]">
                      {{ formatRupiah(item.subtotal) }}
                    </td>
                  </tr>
                </tbody>
                <tfoot class="bg-[#faf8f1] text-xs">
                  <tr>
                    <td colspan="4" class="px-3 py-2 text-right text-[#756356]">Ongkos Kirim</td>
                    <td class="px-3 py-2 text-right text-[#3b2416]">{{ formatRupiah(selectedOrder.shippingCost) }}</td>
                  </tr>
                  <tr class="border-t border-[#e6d9cb] font-semibold text-[#3b2416]">
                    <td colspan="4" class="px-3 py-2.5 text-right">Total Tagihan</td>
                    <td class="px-3 py-2.5 text-right text-sm text-[#627447]">
                      {{ formatRupiah(selectedOrder.totalAmount) }}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <!-- 3. Panel Update Status Pesanan & Riwayat Perubahan Status -->
          <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <form
              class="rounded-xl border border-[#e6d9cb] bg-[#faf8f1] p-4"
              @submit.prevent="submitStatusUpdate"
            >
              <h4 class="mb-3 text-xs font-semibold uppercase tracking-wider text-[#3b2416]">
                Panel Update Status Pesanan
              </h4>

              <div class="space-y-3">
                <div>
                  <label class="mb-1 block text-xs font-medium text-[#3b2416]">
                    Tahapan Status Berikutnya *
                  </label>
                  <select
                    v-model="statusUpdateForm.nextStatus"
                    class="w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
                  >
                    <option
                      v-for="st in updateStatusOptions"
                      :key="st"
                      :value="st"
                    >
                      {{ st }}
                    </option>
                  </select>
                </div>

                <div>
                  <label class="mb-1 block text-xs font-medium text-[#3b2416]">
                    Catatan Admin
                  </label>
                  <textarea
                    v-model="statusUpdateForm.adminNote"
                    rows="2"
                    placeholder="Contoh: Biji kakao selesai di-QC dan sedang dikemas..."
                    class="w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  class="w-full rounded-xl bg-[#3b2416] px-4 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422]"
                >
                  Simpan Pembaruan Status
                </button>
              </div>
            </form>

            <!-- Riwayat Perubahan Status Sebelumnya -->
            <div class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-4">
              <h4 class="mb-3 text-xs font-semibold uppercase tracking-wider text-[#3b2416]">
                Riwayat Perubahan Status
              </h4>

              <ol class="relative ml-2 space-y-3.5 border-l border-[#d6c5b3]">
                <li
                  v-for="(hist, i) in selectedOrder.statusHistory"
                  :key="i"
                  class="ml-4"
                >
                  <span
                    class="absolute -left-1.5 mt-1 h-3 w-3 rounded-full border-2 border-[#fffdf9]"
                    :class="i === selectedOrder.statusHistory.length - 1 ? 'bg-[#627447]' : 'bg-[#c9b49c]'"
                  ></span>
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-semibold text-[#3b2416]">
                      {{ hist.status }}
                    </span>
                    <span class="text-[10px] text-[#8a786a]">
                      {{ hist.timestamp }}
                    </span>
                  </div>
                  <p class="mt-0.5 text-[11px] leading-4 text-[#756356]">
                    {{ hist.note }}
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>