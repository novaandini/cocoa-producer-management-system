<script setup>
import { computed, ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

const searchQuery = ref('')
const activeStatusFilter = ref('Semua')

// Filter Status Transaksi Midtrans sesuai PDF halaman 13
const statusTabs = [
  'Semua',
  'Settlement (Lunas)',
  'Pending (Menunggu Bayar)',
  'Expire (Kedaluwarsa)',
  'Cancel / Deny',
  'Refund'
]

// Data Log Transaksi Pembayaran Midtrans (Read-Only, sesuai PDF halaman 13)
const transactions = ref([
  {
    id: 1,
    midtransId: 'TRX-MID-98234101',
    orderNumber: 'ORD-2026-001',
    customerName: 'Budi Santoso',
    companyName: 'PT Cokelat Nusantara Jaya',
    paymentMethod: 'BCA Virtual Account',
    amount: 1545000,
    transactionTime: '28 Nov 2026, 09:41',
    settlementTime: '28 Nov 2026, 10:15',
    status: 'Settlement (Lunas)',
    vaNumber: '8801208123456789'
  },
  {
    id: 2,
    midtransId: 'TRX-MID-98234102',
    orderNumber: 'ORD-2026-002',
    customerName: 'Siti Rahmawati',
    companyName: 'Artisan Bean Roastery',
    paymentMethod: 'QRIS',
    amount: 2310000,
    transactionTime: '29 Nov 2026, 11:16',
    settlementTime: '29 Nov 2026, 11:18',
    status: 'Settlement (Lunas)',
    vaNumber: '-'
  },
  {
    id: 3,
    midtransId: 'TRX-MID-98234103',
    orderNumber: 'ORD-2026-003',
    customerName: 'Made Wirawan',
    companyName: '',
    paymentMethod: 'GoPay',
    amount: 770000,
    transactionTime: '29 Nov 2026, 16:50',
    settlementTime: '29 Nov 2026, 16:51',
    status: 'Settlement (Lunas)',
    vaNumber: '-'
  },
  {
    id: 4,
    midtransId: 'TRX-MID-98234104',
    orderNumber: 'ORD-2026-004',
    customerName: 'Andi Pratama',
    companyName: 'CV Bali Kakao Ekspor',
    paymentMethod: 'Mandiri Virtual Account',
    amount: 3075000,
    transactionTime: '30 Nov 2026, 05:21',
    settlementTime: '-',
    status: 'Pending (Menunggu Bayar)',
    vaNumber: '7001208139988776'
  },
  {
    id: 5,
    midtransId: 'TRX-MID-98234098',
    orderNumber: 'ORD-2026-006',
    customerName: 'Dedi Kurniawan',
    companyName: 'UD Sumber Kakao',
    paymentMethod: 'BNI Virtual Account',
    amount: 1250000,
    transactionTime: '24 Nov 2026, 08:10',
    settlementTime: '-',
    status: 'Expire (Kedaluwarsa)',
    vaNumber: '9881208551122334'
  },
  {
    id: 6,
    midtransId: 'TRX-MID-98234095',
    orderNumber: 'ORD-2026-007',
    customerName: 'Luh Putu Sari',
    companyName: '',
    paymentMethod: 'Kartu Kredit',
    amount: 920000,
    transactionTime: '22 Nov 2026, 14:05',
    settlementTime: '-',
    status: 'Cancel / Deny',
    vaNumber: '-'
  },
  {
    id: 7,
    midtransId: 'TRX-MID-98234089',
    orderNumber: 'ORD-2026-008',
    customerName: 'Hendra Wijaya',
    companyName: 'PT Pangan Bali Sejahtera',
    paymentMethod: 'BCA Virtual Account',
    amount: 1800000,
    transactionTime: '19 Nov 2026, 10:00',
    settlementTime: '19 Nov 2026, 10:12',
    status: 'Refund',
    vaNumber: '8801208991122334'
  }
])

// Ringkasan Statistik Pembayaran
const stats = computed(() => {
  const settledItems = transactions.value.filter(
    (t) => t.status === 'Settlement (Lunas)'
  )
  const totalSettledAmount = settledItems.reduce((sum, t) => sum + t.amount, 0)
  const pendingCount = transactions.value.filter(
    (t) => t.status === 'Pending (Menunggu Bayar)'
  ).length
  const failedOrExpiredCount = transactions.value.filter((t) =>
    ['Expire (Kedaluwarsa)', 'Cancel / Deny'].includes(t.status)
  ).length

  return [
    {
      label: 'Total Dana Lunas (Settlement)',
      value: formatRupiah(totalSettledAmount),
      number: '01',
      description: 'Akumulasi pembayaran terverifikasi Midtrans'
    },
    {
      label: 'Transaksi Lunas',
      value: settledItems.length,
      number: '02',
      description: 'Pembayaran berhasil masuk sistem'
    },
    {
      label: 'Menunggu Pembayaran',
      value: pendingCount,
      number: '03',
      description: 'Tagihan aktif belum dibayar pembeli'
    },
    {
      label: 'Kedaluwarsa / Dibatalkan',
      value: failedOrExpiredCount,
      number: '04',
      description: 'Transaksi expire, cancel, atau deny'
    }
  ]
})

// Filter & Pencarian Log Transaksi
const filteredTransactions = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  return transactions.value.filter((trx) => {
    const matchesSearch =
      !keyword ||
      trx.midtransId.toLowerCase().includes(keyword) ||
      trx.orderNumber.toLowerCase().includes(keyword) ||
      trx.customerName.toLowerCase().includes(keyword) ||
      trx.paymentMethod.toLowerCase().includes(keyword)

    const matchesStatus =
      activeStatusFilter.value === 'Semua' ||
      trx.status === activeStatusFilter.value

    return matchesSearch && matchesStatus
  })
})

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
    active-menu="payments"
    page-title="Monitoring Pembayaran"
    page-subtitle="Log Transaksi Otomatis Midtrans"
  >
    <main class="admin-dashboard-page mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-9">

      <!-- INFO BANNER READ-ONLY (Sesuai PDF Halaman 13) -->
      <div
        class="mb-6 flex items-start justify-between gap-4 rounded-xl border border-[#e6d9cb] bg-[#f7f0e5] px-4 py-3 text-xs leading-5 text-[#715645]"
        role="status"
      >
        <span>
          <strong>Mode Pemantauan Otomatis (Read-Only):</strong> Status pembayaran diperbarui secara otomatis oleh sistem melalui notifikasi webhook Midtrans Snap tanpa perlu verifikasi manual admin.
        </span>
      </div>

      <!-- HEADER SECTION -->
      <section class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
            PAYMENT GATEWAY LOG
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Monitoring Pembayaran Midtrans
          </h1>
          <p class="mt-1.5 max-w-2xl text-xs leading-5 text-[#756356]">
            Pantau riwayat transaksi pembayaran digital (Virtual Account, QRIS, GoPay, Kartu Kredit) dan waktu pelunasan dari setiap pesanan pembeli.
          </p>
        </div>

        <a
          href="/admin/orders"
          class="text-sm font-medium text-[#627447] transition hover:text-[#3b2416]"
        >
          Ke Manajemen Pesanan →
        </a>
      </section>

      <!-- SUMMARY STATISTICS -->
      <section class="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistik pembayaran">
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

      <!-- LOG TRANSAKSI PANEL -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6">

        <!-- FILTER STATUS TRANSAKSI & SEARCH (Sesuai PDF Halaman 13) -->
        <div class="mb-6 flex flex-col justify-between gap-4 border-b border-[#e6d9cb] pb-4">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="tab in statusTabs"
              :key="tab"
              type="button"
              class="rounded-lg px-3.5 py-2 text-xs font-semibold transition"
              :class="
                activeStatusFilter === tab
                  ? 'bg-[#3b2416] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="activeStatusFilter = tab"
            >
              {{ tab }}
            </button>
          </div>

          <div class="flex justify-end">
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Cari ID Midtrans, nomor pesanan, pembeli, metode..."
              aria-label="Cari transaksi pembayaran"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none sm:w-80"
            />
          </div>
        </div>

        <!-- TABEL LOG TRANSAKSI PEMBAYARAN (Sesuai PDF Halaman 13) -->
        <div class="overflow-x-auto">
          <table class="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">ID Transaksi Midtrans</th>
                <th class="px-3 py-4 font-semibold">Nomor Pesanan</th>
                <th class="px-3 py-4 font-semibold">Nama Pembeli</th>
                <th class="px-3 py-4 font-semibold">Metode Pembayaran</th>
                <th class="px-3 py-4 font-semibold">Nominal Tagihan</th>
                <th class="px-3 py-4 font-semibold">Waktu Transaksi & Lunas</th>
                <th class="px-3 py-4 font-semibold">Status Transaksi</th>
                <th class="px-3 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="trx in filteredTransactions"
                :key="trx.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-mono text-xs font-semibold text-[#3b2416]">
                  {{ trx.midtransId }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#627447]">
                  {{ trx.orderNumber }}
                </td>

                <td class="px-3 py-4">
                  <div class="font-medium text-[#3b2416]">{{ trx.customerName }}</div>
                  <div v-if="trx.companyName" class="mt-0.5 text-[11px] text-[#8a786a]">
                    {{ trx.companyName }}
                  </div>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#3b2416]">
                  <div>{{ trx.paymentMethod }}</div>
                  <div v-if="trx.vaNumber !== '-'" class="mt-0.5 font-mono text-[10px] text-[#8a786a]">
                    VA: {{ trx.vaNumber }}
                  </div>
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ formatRupiah(trx.amount) }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  <div>Dibuat: <span class="text-[#3b2416]">{{ trx.transactionTime }}</span></div>
                  <div class="mt-0.5">
                    Lunas:
                    <span :class="trx.settlementTime !== '-' ? 'font-medium text-[#627447]' : 'text-[#9a887a]'">
                      {{ trx.settlementTime }}
                    </span>
                  </div>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="{
                      'bg-[#e9eedf] text-[#627447]': trx.status === 'Settlement (Lunas)',
                      'bg-[#f1d59f]/40 text-[#80602e]': trx.status === 'Pending (Menunggu Bayar)',
                      'bg-[#f5d5d0] text-[#9e3c2f]': ['Expire (Kedaluwarsa)', 'Cancel / Deny'].includes(trx.status),
                      'bg-[#f5f1e8] text-[#715645]': trx.status === 'Refund'
                    }"
                  >
                    {{ trx.status }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <a
                    href="/admin/orders"
                    class="inline-block rounded-lg border border-[#d6c5b3] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#3b2416] transition hover:border-[#3b2416] hover:bg-[#f5f1e8]"
                  >
                    Lihat Detail Pesanan →
                  </a>
                </td>
              </tr>

              <tr v-if="filteredTransactions.length === 0">
                <td colspan="8" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ada log transaksi pembayaran yang sesuai dengan filter.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356]">
        - Seluruh log transaksi pada halaman ini bersifat read-only dan masih menggunakan data simulasi frontend sebelum terhubung ke callback/webhook Midtrans di Laravel.
      </p>
    </main>
  </AdminLayout>
</template>