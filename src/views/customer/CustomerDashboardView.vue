
<script setup>
import CustomerSidebar from '../../components/customer/CustomerSidebar.vue'
import CustomerHeader from '../../components/customer/CustomerHeader.vue'
import CustomerStatCard from '../../components/customer/CustomerStatCard.vue'

// ==========================================
// 1. DATA PESANAN SIMULASI
// ==========================================

const orders = [
  {
    id: 'ORD-2026-001',
    date: '25 Nov 2026',
    product: 'Cocoa Bean Grade A',
    total: 'Rp2.500.000',
    status: 'Diproses',
    payment: 'Paid'
  },
  {
    id: 'ORD-2026-002',
    date: '24 Nov 2026',
    product: 'Cocoa Bean Grade B',
    total: 'Rp1.800.000',
    status: 'Menunggu Pembayaran',
    payment: 'Pending'
  },
  {
    id: 'ORD-2026-003',
    date: '20 Nov 2026',
    product: 'Cocoa Bean Grade A',
    total: 'Rp3.000.000',
    status: 'Selesai',
    payment: 'Paid'
  }
]

// ==========================================
// 2. STATUS PESANAN
// ==========================================

function orderStatusClass(status) {
  const styles = {
    'Menunggu Pembayaran': 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    'Diproses': 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    'Dikirim': 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    'Selesai': 'bg-green-50 text-green-700 ring-1 ring-green-200',
    'Dibatalkan': 'bg-red-50 text-red-700 ring-1 ring-red-200'
  }

  return styles[status] || 'bg-gray-100 text-gray-600 ring-1 ring-gray-200'
}

// ==========================================
// 3. STATUS PEMBAYARAN
// ==========================================

function paymentStatusClass(status) {
  const styles = {
    'Paid': 'bg-green-50 text-green-700 ring-1 ring-green-200',
    'Pending': 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    'Expired': 'bg-red-50 text-red-700 ring-1 ring-red-200',
    'Failed': 'bg-red-50 text-red-700 ring-1 ring-red-200',
    'Refund': 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
  }

  return styles[status] || 'bg-gray-100 text-gray-600 ring-1 ring-gray-200'
}
</script>

<template>
  <div class="min-h-screen bg-[#faf8f5] md:flex">

    <!-- SIDEBAR -->
    <CustomerSidebar active-menu="dashboard" />

    <!-- MAIN CONTENT -->
    <main class="min-w-0 flex-1">

      <!-- HEADER -->
      <CustomerHeader />

      <div class="space-y-8 p-5 sm:p-7 lg:p-8">

        <!-- PAGE TITLE -->
        <section>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-[#a16b43]">
            Ringkasan Akun
          </p>

          <h1 class="mt-2 font-[Georgia,serif] text-2xl font-bold text-[#3b2416] sm:text-3xl">
            Dashboard Customer
          </h1>

          <p class="mt-2 max-w-2xl text-sm leading-6 text-[#82766c]">
            Selamat datang! Pantau pesanan dan aktivitas pembelian
            produk kakao kamu melalui halaman ini.
          </p>
        </section>

        <!-- STATISTICS -->
        <section>
          <div class="mb-4">
            <h2 class="text-base font-bold text-[#3b2416]">
              Ringkasan Aktivitas
            </h2>

            <p class="mt-1 text-xs text-[#82766c]">
              Informasi singkat mengenai aktivitas pesanan kamu.
            </p>
          </div>

          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

            <CustomerStatCard
              title="Pesanan Aktif"
              :value="2"
              description="Pesanan sedang berjalan"
              icon="▤"
            />

            <CustomerStatCard
              title="Menunggu Pembayaran"
              :value="1"
              description="Segera selesaikan pembayaran"
              icon="◷"
            />

            <CustomerStatCard
              title="Pesanan Selesai"
              :value="1"
              description="Pesanan berhasil diterima"
              icon="✓"
            />

          </div>
        </section>

        <!-- LATEST ORDERS -->
        <section class="overflow-hidden rounded-2xl border border-[#eadfd3] bg-white shadow-sm">

          <!-- SECTION HEADER -->
          <div class="flex flex-col gap-4 border-b border-[#f0e8df] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">

            <div>
              <h2 class="font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
                Pesanan Terbaru
              </h2>

              <p class="mt-1 text-xs leading-5 text-[#82766c]">
                Daftar aktivitas pesanan terakhir kamu.
              </p>
            </div>

            <a
              href="/customer/orders"
              class="inline-flex w-fit items-center gap-2 rounded-lg border border-[#eadfd3] px-4 py-2.5 text-xs font-bold text-[#795238] transition hover:border-[#a16b43] hover:bg-[#faf6f1]"
            >
              Lihat Semua Pesanan
              <span>→</span>
            </a>

          </div>

          <!-- TABLE -->
          <div class="overflow-x-auto">

            <table class="w-full min-w-237.5 text-left text-sm">

              <thead class="bg-[#faf6f1] text-xs text-[#795238]">
                <tr>
                  <th class="whitespace-nowrap px-5 py-4 font-bold">
                    Nomor Pesanan
                  </th>

                  <th class="whitespace-nowrap px-5 py-4 font-bold">
                    Tanggal
                  </th>

                  <th class="whitespace-nowrap px-5 py-4 font-bold">
                    Produk
                  </th>

                  <th class="whitespace-nowrap px-5 py-4 font-bold">
                    Total Tagihan
                  </th>

                  <th class="whitespace-nowrap px-5 py-4 font-bold">
                    Status Pesanan
                  </th>

                  <th class="whitespace-nowrap px-5 py-4 font-bold">
                    Pembayaran
                  </th>

                  <th class="whitespace-nowrap px-5 py-4 text-center font-bold">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>

                <tr
                  v-for="order in orders"
                  :key="order.id"
                  class="border-t border-[#f0e8df] transition hover:bg-[#fdfaf7]"
                >

                  <!-- ORDER ID -->
                  <td class="whitespace-nowrap px-5 py-5">
                    <span class="font-bold text-[#795238]">
                      {{ order.id }}
                    </span>
                  </td>

                  <!-- DATE -->
                  <td class="whitespace-nowrap px-5 py-5 text-xs text-[#82766c]">
                    {{ order.date }}
                  </td>

                  <!-- PRODUCT -->
                  <td class="px-5 py-5">
                    <span class="font-semibold text-[#3b2416]">
                      {{ order.product }}
                    </span>
                  </td>

                  <!-- TOTAL -->
                  <td class="whitespace-nowrap px-5 py-5 font-bold text-[#3b2416]">
                    {{ order.total }}
                  </td>

                  <!-- ORDER STATUS -->
                  <td class="px-5 py-5">
                    <span
                      class="inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold"
                      :class="orderStatusClass(order.status)"
                    >
                      {{ order.status }}
                    </span>
                  </td>

                  <!-- PAYMENT STATUS -->
                  <td class="px-5 py-5">
                    <span
                      class="inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold"
                      :class="paymentStatusClass(order.payment)"
                    >
                      {{
                        order.payment === 'Paid'
                          ? 'Lunas'
                          : order.payment === 'Pending'
                            ? 'Menunggu'
                            : order.payment
                      }}
                    </span>
                  </td>

                  <!-- ACTION -->
                  <td class="px-5 py-5 text-center">
                    <a
                      href="/customer/order-detail"
                      class="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-[#eadfd3] px-3 py-2 text-xs font-bold text-[#795238] transition hover:border-[#a16b43] hover:bg-[#faf6f1]"
                    >
                      Lihat Detail
                    </a>
                  </td>

                </tr>

                <!-- EMPTY STATE -->
                <tr v-if="orders.length === 0">
                  <td colspan="7" class="px-5 py-14 text-center">

                    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f5eee7] text-2xl">
                      📦
                    </div>

                    <p class="mt-4 text-sm font-bold text-[#3b2416]">
                      Belum Ada Pesanan
                    </p>

                    <p class="mt-1 text-xs text-[#82766c]">
                      Pesanan kamu akan ditampilkan di sini.
                    </p>

                    <a
                      href="/products"
                      class="mt-4 inline-flex rounded-lg bg-[#795238] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#60402c]"
                    >
                      Lihat Produk
                    </a>

                  </td>
                </tr>

              </tbody>
            </table>
          </div>

          <!-- TABLE FOOTER -->
          <div class="border-t border-[#f0e8df] bg-[#fdfbf9] px-5 py-4 sm:px-6">
            <p class="text-xs text-[#82766c]">
              Menampilkan
              <span class="font-bold text-[#795238]">{{ orders.length }}</span>
              pesanan terbaru.
            </p>
          </div>

        </section>

        <!-- INFORMATION -->
        <section class="rounded-2xl border border-[#eadfd3] bg-white p-5 shadow-sm sm:p-6">
          <div class="flex items-start gap-4">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5eee7] text-lg">
              ℹ
            </div>

            <div>
              <h3 class="text-sm font-bold text-[#3b2416]">
                Informasi Pesanan
              </h3>

              <p class="mt-1 text-xs leading-6 text-[#82766c]">
                Kamu dapat memantau status pesanan melalui menu Pesanan Saya.
                Untuk melihat rincian pembelian dan informasi pengiriman,
                buka halaman detail pesanan.
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  </div>
</template>
