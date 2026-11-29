
<script setup>
import { computed, ref } from 'vue'
import CustomerSidebar from '../../components/customer/CustomerSidebar.vue'
import CustomerHeader from '../../components/customer/CustomerHeader.vue'
import OrderStatusBadge from '../../components/customer/OrderStatusBadge.vue'
import PaymentStatusBadge from '../../components/customer/PaymentStatusBadge.vue'

const activeTab = ref('Semua')

const tabs = [
  'Semua',
  'Menunggu Pembayaran',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan'
]

const orders = [
  {
    id: 'ORD-2026-001',
    date: '25 Nov 2026',
    product: 'Cocoa Bean Grade A',
    grade: 'A',
    weight: '50 kg',
    total: 'Rp2.500.000',
    status: 'Diproses',
    payment: 'Paid'
  },
  {
    id: 'ORD-2026-002',
    date: '24 Nov 2026',
    product: 'Cocoa Bean Grade B',
    grade: 'B',
    weight: '40 kg',
    total: 'Rp1.800.000',
    status: 'Menunggu Pembayaran',
    payment: 'Pending'
  },
  {
    id: 'ORD-2026-003',
    date: '20 Nov 2026',
    product: 'Cocoa Bean Grade A',
    grade: 'A',
    weight: '60 kg',
    total: 'Rp3.000.000',
    status: 'Selesai',
    payment: 'Paid'
  },
  {
    id: 'ORD-2026-004',
    date: '18 Nov 2026',
    product: 'Cocoa Bean Grade C',
    grade: 'C',
    weight: '25 kg',
    total: 'Rp900.000',
    status: 'Dikirim',
    payment: 'Paid'
  }
]

const filteredOrders = computed(() => {
  if (activeTab.value === 'Semua') {
    return orders
  }

  return orders.filter(order => order.status === activeTab.value)
})

const getTabCount = (tab) => {
  if (tab === 'Semua') {
    return orders.length
  }

  return orders.filter(order => order.status === tab).length
}
</script>

<template>
  <div class="min-h-screen bg-[#fffdf9] md:flex">
    <CustomerSidebar active-menu="orders" />

    <main class="min-w-0 flex-1">
      <CustomerHeader />

      <div class="space-y-7 p-5 sm:p-8 lg:p-10">

        <!-- Page Heading -->
        <div>
          <p class="text-xs font-semibold uppercase tracking-[2px] text-[#a16b43]">
            Aktivitas Pembelian
          </p>

          <h2 class="mt-2 font-[Georgia,serif] text-2xl font-bold text-[#3b2416] sm:text-3xl">
            Pesanan Saya
          </h2>

          <p class="mt-2 text-sm text-[#82766c]">
            Lihat dan pantau seluruh pesanan produk kakao kamu.
          </p>
        </div>

        <!-- Order Summary -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="rounded-xl border border-[#eadfd3] bg-white p-4">
            <p class="text-xs text-[#82766c]">Total Pesanan</p>
            <p class="mt-2 text-2xl font-bold text-[#3b2416]">
              {{ orders.length }}
            </p>
            <p class="mt-1 text-[11px] text-[#a16b43]">
              Seluruh pesanan
            </p>
          </div>

          <div class="rounded-xl border border-[#eadfd3] bg-white p-4">
            <p class="text-xs text-[#82766c]">Menunggu Pembayaran</p>
            <p class="mt-2 text-2xl font-bold text-[#3b2416]">
              {{ getTabCount('Menunggu Pembayaran') }}
            </p>
            <p class="mt-1 text-[11px] text-[#a16b43]">
              Pesanan belum dibayar
            </p>
          </div>

          <div class="rounded-xl border border-[#eadfd3] bg-white p-4">
            <p class="text-xs text-[#82766c]">Pesanan Selesai</p>
            <p class="mt-2 text-2xl font-bold text-[#3b2416]">
              {{ getTabCount('Selesai') }}
            </p>
            <p class="mt-1 text-[11px] text-[#a16b43]">
              Pesanan telah diterima
            </p>
          </div>
        </div>

        <!-- Filter Tabs -->
        <div>
          <div class="mb-4">
            <h3 class="text-sm font-bold text-[#3b2416]">
              Daftar Pesanan
            </h3>
            <p class="mt-1 text-xs text-[#82766c]">
              Pilih kategori untuk melihat status pesanan.
            </p>
          </div>

          <div class="flex gap-2 overflow-x-auto border-b border-[#eadfd3] pb-3">
            <button
              v-for="tab in tabs"
              :key="tab"
              @click="activeTab = tab"
              class="flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition"
              :class="
                activeTab === tab
                  ? 'bg-[#3b2416] text-white'
                  : 'bg-white text-[#82766c] hover:bg-[#f4ede4]'
              "
            >
              {{ tab }}

              <span
                class="rounded-full px-2 py-0.5 text-[10px]"
                :class="
                  activeTab === tab
                    ? 'bg-white/20 text-white'
                    : 'bg-[#f4ede4] text-[#795238]'
                "
              >
                {{ getTabCount(tab) }}
              </span>
            </button>
          </div>
        </div>

        <!-- Order List -->
        <div v-if="filteredOrders.length" class="space-y-4">
          <article
            v-for="order in filteredOrders"
            :key="order.id"
            class="overflow-hidden rounded-xl border border-[#eadfd3] bg-white transition hover:shadow-sm"
          >
            <!-- Order Header -->
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e8df] bg-[#fffdfa] px-5 py-4 sm:px-6">
              <div>
                <p class="text-[10px] font-semibold uppercase tracking-wider text-[#a16b43]">
                  Nomor Pesanan
                </p>

                <p class="mt-1 text-sm font-bold text-[#3b2416]">
                  {{ order.id }}
                </p>

                <p class="mt-1 text-xs text-[#82766c]">
                  {{ order.date }}
                </p>
              </div>

              <OrderStatusBadge :status="order.status" />
            </div>

            <!-- Order Information -->
            <div class="grid grid-cols-1 gap-5 px-5 py-5 sm:grid-cols-2 sm:px-6">
              <div class="min-w-0">
                <p class="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#a16b43]">
                  Produk Dipesan
                </p>

                <h3 class="text-sm font-bold text-[#3b2416]">
                  {{ order.product }}
                </h3>

                <p class="mt-1 text-xs text-[#82766c]">
                  Grade {{ order.grade }} · {{ order.weight }}
                </p>

                <div class="mt-3">
                  <PaymentStatusBadge :status="order.payment" />
                </div>
              </div>

              <div class="sm:text-right">
                <p class="text-[10px] font-semibold uppercase tracking-wider text-[#a16b43]">
                  Total Pembayaran
                </p>

                <p class="mt-2 text-lg font-bold text-[#795238]">
                  {{ order.total }}
                </p>

                <p class="mt-1 text-[11px] text-[#82766c]">
                  Termasuk rincian pesanan
                </p>
              </div>
            </div>

            <!-- Order Actions -->
            <div class="flex flex-wrap justify-end gap-2 border-t border-[#f0e8df] px-5 py-4 sm:px-6">
              <a
                v-if="order.payment === 'Pending'"
                href="/payment"
                class="inline-flex items-center justify-center rounded-lg bg-[#795238] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#3b2416]"
              >
                Bayar Sekarang
              </a>

              <a
                v-else
                href="/customer/order-detail"
                class="inline-flex items-center justify-center rounded-lg border border-[#d9c5b2] px-5 py-2.5 text-xs font-bold text-[#795238] transition hover:bg-[#f4ede4]"
              >
                Lacak & Detail
              </a>
            </div>
          </article>
        </div>

        <!-- Empty State -->
        <div
          v-else
          class="rounded-xl border border-[#eadfd3] bg-white px-5 py-16 text-center"
        >
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f4ede4]">
            <span class="text-2xl">📦</span>
          </div>

          <h3 class="mt-4 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
            Belum Ada Pesanan
          </h3>

          <p class="mt-2 text-xs text-[#82766c]">
            Tidak ada pesanan pada kategori ini.
          </p>

          <a
            href="/products"
            class="mt-5 inline-flex rounded-lg bg-[#795238] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#3b2416]"
          >
            Lihat Produk
          </a>
        </div>

        <!-- Footer Information -->
        <div class="rounded-lg border border-[#eadfd3] bg-[#f8f2eb] p-4">
          <p class="text-xs leading-relaxed text-[#795238]">
            <span class="font-bold">Informasi:</span>
            Pastikan pembayaran dilakukan sebelum batas waktu yang ditentukan.
            Kamu dapat melihat perkembangan pesanan melalui tombol Lacak & Detail.
          </p>
        </div>

      </div>
    </main>
  </div>
</template>
