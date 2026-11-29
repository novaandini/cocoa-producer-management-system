
<script setup>
import { ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

const stats = [
  { label: 'Total Produk', value: '12' },
  { label: 'Total Pesanan', value: '28' },
  { label: 'Customer', value: '18' },
  { label: 'Total Penjualan', value: '8,5 Juta' }
]

const latestOrders = [
  {
    customer: 'Customer 01',
    product: 'Cocoa Bean A',
    status: 'Diproses',
    statusClass: 'process'
  },
  {
    customer: 'Customer 02',
    product: 'Cocoa Bean B',
    status: 'Selesai',
    statusClass: 'done'
  },
  {
    customer: 'Customer 03',
    product: 'Cocoa Bean C',
    status: 'Diproses',
    statusClass: 'process'
  }
]

const notice = ref('')
</script>

<template>
  <AdminLayout
    active-menu="dashboard"
    page-title="Dashboard"
    page-subtitle="Administrator"
  >
    <main class="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
      <!-- NOTICE -->
      <div
        v-if="notice"
        class="mb-6 flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        role="status"
      >
        <span>{{ notice }}</span>

        <button
          type="button"
          aria-label="Tutup pemberitahuan"
          class="text-xl leading-none hover:text-amber-950"
          @click="notice = ''"
        >
          ×
        </button>
      </div>

      <!-- WELCOME -->
      <section class="mb-8 rounded-2xl border border-[#173f35]/10 bg-gradient-to-r from-[#173f35] to-[#28634f] p-6 text-white shadow-sm sm:p-8">
        <p class="mb-2 text-xs font-semibold tracking-[0.2em] text-[#d5a85b]">
          DASHBOARD ADMIN
        </p>

        <h2 class="mb-3 text-2xl font-bold leading-snug sm:text-3xl">
          Kelola data kakao
          <span class="text-[#d5a85b]">
            lebih terstruktur.
          </span>
        </h2>

        <p class="max-w-2xl text-sm leading-6 text-white/80">
          Pantau produk, pesanan, dan data customer
          melalui sistem informasi manajemen produsen kakao.
        </p>
      </section>

      <!-- STATISTICS -->
      <section
        class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Statistik Dashboard"
      >
        <div
          v-for="(item, index) in stats"
          :key="item.label"
          class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <p class="mb-3 text-sm text-gray-500">
            {{ item.label }}
          </p>

          <h3
            class="text-2xl font-bold sm:text-3xl"
            :class="index === 3 ? 'text-[#28634f]' : 'text-[#173f35]'"
          >
            {{ item.value }}
          </h3>
        </div>
      </section>

      <!-- DASHBOARD CONTENT -->
      <section class="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <!-- LATEST ORDERS -->
        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div class="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p class="mb-1 text-xs font-semibold tracking-[0.2em] text-[#688477]">
                PESANAN
              </p>

              <h2 class="text-xl font-bold text-[#173f35]">
                Pesanan Terbaru
              </h2>
            </div>

            <a
              href="/admin/orders"
              class="text-sm font-semibold text-[#28634f] transition hover:text-[#173f35]"
            >
              Lihat Semua →
            </a>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-[500px] text-left text-sm">
              <thead>
                <tr class="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-500">
                  <th class="px-3 py-3 font-semibold">Customer</th>
                  <th class="px-3 py-3 font-semibold">Produk</th>
                  <th class="px-3 py-3 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody class="divide-y divide-gray-100">
                <tr
                  v-for="order in latestOrders"
                  :key="order.customer"
                  class="transition hover:bg-gray-50/70"
                >
                  <td class="px-3 py-4 font-medium text-gray-800">
                    {{ order.customer }}
                  </td>

                  <td class="px-3 py-4 text-gray-600">
                    {{ order.product }}
                  </td>

                  <td class="px-3 py-4">
                    <span
                      class="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                      :class="
                        order.statusClass === 'process'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-green-100 text-green-700'
                      "
                    >
                      {{ order.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- QUICK MENU -->
        <div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <p class="mb-1 text-xs font-semibold tracking-[0.2em] text-[#688477]">
            MENU
          </p>

          <h2 class="mb-5 text-xl font-bold text-[#173f35]">
            Akses Cepat
          </h2>

          <div class="flex flex-col">
            <a
              href="/admin/products/form"
              class="flex items-center justify-between border-b border-gray-100 py-4 text-sm font-medium text-gray-700 transition hover:text-[#28634f]"
            >
              <span>
                <span class="mr-3 text-xs text-gray-400">01</span>
                Tambah Produk
              </span>
              <span>→</span>
            </a>

            <a
              href="/admin/products"
              class="flex items-center justify-between border-b border-gray-100 py-4 text-sm font-medium text-gray-700 transition hover:text-[#28634f]"
            >
              <span>
                <span class="mr-3 text-xs text-gray-400">02</span>
                Lihat Produk
              </span>
              <span>→</span>
            </a>

            <a
              href="/admin/orders"
              class="flex items-center justify-between py-4 text-sm font-medium text-gray-700 transition hover:text-[#28634f]"
            >
              <span>
                <span class="mr-3 text-xs text-gray-400">03</span>
                Lihat Pesanan
              </span>
              <span>→</span>
            </a>
          </div>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-6 text-xs leading-5 text-gray-500">
        * Statistik dan pesanan di atas masih menggunakan data contoh frontend, belum terhubung ke API Laravel.
      </p>
    </main>
  </AdminLayout>
</template>
