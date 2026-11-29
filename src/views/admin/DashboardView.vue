<script setup>
import { ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

// Data contoh frontend — belum terhubung ke API Laravel.
const stats = [
  {
    label: 'Total Pendapatan (Lunas)',
    value: 'Rp8.500.000',
    number: '01',
    description: 'Akumulasi transaksi berstatus lunas'
  },
  {
    label: 'Pesanan Baru / Perlu Diproses',
    value: '3',
    number: '02',
    description: 'Pesanan yang membutuhkan tindakan admin'
  },
  {
    label: 'Transaksi Menunggu Pembayaran',
    value: '2',
    number: '03',
    description: 'Pembayaran yang belum berstatus lunas'
  },
  {
    label: 'Total Stok Kakao Tersedia',
    value: '125 kg',
    number: '04',
    description: 'Akumulasi stok dari seluruh batch'
  }
]

const ordersToProcess = [
  {
    orderNumber: 'ORD-2026-001',
    customer: 'Customer 01',
    product: 'Cocoa Bean A',
    weight: '10 kg',
    total: 'Rp1.500.000',
    paymentStatus: 'Lunas',
    orderStatus: 'Siap Diproses'
  },
  {
    orderNumber: 'ORD-2026-002',
    customer: 'Customer 02',
    product: 'Cocoa Bean B',
    weight: '15 kg',
    total: 'Rp2.250.000',
    paymentStatus: 'Lunas',
    orderStatus: 'Siap Dikirim'
  },
  {
    orderNumber: 'ORD-2026-003',
    customer: 'Customer 03',
    product: 'Cocoa Bean C',
    weight: '5 kg',
    total: 'Rp750.000',
    paymentStatus: 'Lunas',
    orderStatus: 'Siap Diproses'
  }
]

const lowStockBatches = [
  {
    batchCode: 'BTH-2026-001',
    product: 'Cocoa Bean A',
    remainingStock: 8,
    minimumStock: 10
  },
  {
    batchCode: 'BTH-2026-003',
    product: 'Cocoa Bean C',
    remainingStock: 5,
    minimumStock: 10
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
    <main class="mx-auto min-h-full w-full min-w-0 max-w-7xl break-words px-4 py-7 sm:px-8 sm:py-9">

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
          class="text-xl leading-none transition duration-200 hover:text-[#3b2416]"
          @click="notice = ''"
        >
          ×
        </button>
      </div>

      <!-- WELCOME BANNER -->
      <section
        class="relative mb-9 overflow-hidden rounded-2xl bg-[#3b2416] px-6 py-8 text-[#fffdf9] sm:px-9 sm:py-10"
      >
        <div class="relative z-10 max-w-2xl">
          <p class="mb-4 text-[11px] font-semibold tracking-[0.25em] text-[#b9cd8a]">
            DASHBOARD ADMIN
          </p>

          <h2 class="mb-4 font-serif text-3xl leading-tight sm:text-4xl">
            Mengelola kakao,
            <span class="text-[#e4ae7d]">
              lebih terstruktur.
            </span>
          </h2>

          <p class="max-w-xl text-sm leading-7 text-[#e8d8c9]">
            Pantau pendapatan, pesanan, pembayaran, dan ketersediaan
            stok kakao melalui sistem informasi manajemen produsen kakao.
          </p>
        </div>

        <div
          class="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[#b9cd8a]/20"
        ></div>

        <div
          class="pointer-events-none absolute -right-2 -top-10 h-48 w-48 rounded-full border border-[#b9cd8a]/20"
        ></div>

        <div
          class="pointer-events-none absolute -bottom-20 right-28 h-40 w-40 rounded-full bg-[#627447]/30 blur-3xl"
        ></div>
      </section>

      <!-- SUMMARY STATISTICS -->
      <section class="mb-10" aria-label="Ringkasan operasional">
        <div class="mb-5 flex items-end justify-between gap-4">
          <div>
            <p class="mb-1 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
              RINGKASAN OPERASIONAL
            </p>

            <h2 class="font-serif text-2xl text-[#3b2416]">
              Ikhtisar Sistem
            </h2>
          </div>

          <span class="text-xs text-[#756356]">
            Data ringkasan
          </span>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div
            v-for="(item, index) in stats"
            :key="item.label"
            class="group rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 transition duration-200 hover:border-[#c9b49c] hover:bg-[#faf8f1]"
          >
            <div class="mb-6 flex items-start justify-between gap-3">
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

            <p class="mt-3 text-[11px] leading-5 text-[#8a786a]">
              {{ item.description }}
            </p>

            <div class="mt-4 h-px w-full bg-[#ede4d5]">
              <div
                class="h-px w-1/3 bg-[#a8b882] transition-all duration-300 group-hover:w-2/3"
              ></div>
            </div>
          </div>
        </div>
      </section>

      <!-- ORDERS THAT NEED ACTION -->
      <section
        class="mb-8 rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6"
      >
        <div class="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
              TINDAKAN ADMIN
            </p>

            <h2 class="font-serif text-2xl text-[#3b2416]">
              Pesanan Perlu Tindakan
            </h2>

            <p class="mt-1 text-xs leading-5 text-[#756356]">
              Pesanan yang telah lunas dan siap diproses atau dikirim.
            </p>
          </div>

          <a
            href="/admin/orders"
            class="text-sm font-medium text-[#627447] transition duration-200 hover:text-[#3b2416]"
          >
            Lihat Semua Pesanan →
          </a>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 align-middle font-semibold">Nomor Pesanan</th>
                <th class="px-3 py-4 align-middle font-semibold">Pembeli</th>
                <th class="px-3 py-4 align-middle font-semibold">Berat</th>
                <th class="px-3 py-4 align-middle font-semibold">Total Tagihan</th>
                <th class="px-3 py-4 align-middle font-semibold">Pembayaran</th>
                <th class="px-3 py-4 align-middle font-semibold">Status Pesanan</th>
                <th class="px-3 py-4 align-middle font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="order in ordersToProcess"
                :key="order.orderNumber"
                class="border-b border-[#ede4d5] transition duration-200 hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 align-middle font-medium text-[#3b2416]">
                  {{ order.orderNumber }}
                </td>

                <td class="px-3 py-4 align-middle text-[#756356]">
                  {{ order.customer }}
                  <p class="mt-1 text-[11px] text-[#9a887a]">
                    {{ order.product }}
                  </p>
                </td>

                <td class="whitespace-nowrap px-3 py-4 align-middle text-[#756356]">
                  {{ order.weight }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 align-middle text-[#3b2416]">
                  {{ order.total }}
                </td>

                <td class="px-3 py-4 align-middle">
                  <span class="inline-flex items-center rounded-full bg-[#e9eedf] px-3 py-1.5 text-[11px] font-medium text-[#627447]">
                    {{ order.paymentStatus }}
                  </span>
                </td>

                <td class="px-3 py-4 align-middle">
                  <span
                    class="inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium"
                    :class="
                      order.orderStatus === 'Siap Dikirim'
                        ? 'bg-[#f1d59f]/40 text-[#80602e]'
                        : 'bg-[#f5f1e8] text-[#715645]'
                    "
                  >
                    {{ order.orderStatus }}
                  </span>
                </td>

                <td class="px-3 py-4 align-middle">
                  <a
                    href="/admin/orders"
                    class="whitespace-nowrap text-xs font-semibold text-[#627447] transition duration-200 hover:text-[#3b2416]"
                  >
                    Proses Pesanan →
                  </a>
                </td>
              </tr>

              <tr v-if="ordersToProcess.length === 0">
                <td
                  colspan="7"
                  class="px-3 py-8 text-center align-middle text-sm text-[#756356]"
                >
                  Tidak ada pesanan yang memerlukan tindakan.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- LOW STOCK WARNING -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6">
        <div class="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#a16038]">
              PERHATIAN STOK
            </p>

            <h2 class="font-serif text-2xl text-[#3b2416]">
              Peringatan Stok Batch Menipis
            </h2>

            <p class="mt-1 text-xs leading-5 text-[#756356]">
              Batch dengan sisa stok di bawah batas minimum.
            </p>
          </div>

          <a
            href="/admin/batches"
            class="text-sm font-medium text-[#627447] transition duration-200 hover:text-[#3b2416]"
          >
            Lihat Batch & Stok →
          </a>
        </div>

        <div v-if="lowStockBatches.length > 0" class="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div
            v-for="batch in lowStockBatches"
            :key="batch.batchCode"
            class="rounded-lg border border-[#eadfd5] bg-[#faf8f1] p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[10px] font-semibold tracking-wider text-[#a16038]">
                  {{ batch.batchCode }}
                </p>

                <h3 class="mt-2 font-medium text-[#3b2416]">
                  {{ batch.product }}
                </h3>
              </div>

              <span class="rounded-full bg-[#f1d59f]/50 px-3 py-1 text-[10px] font-semibold text-[#80602e]">
                Stok Menipis
              </span>
            </div>

            <div class="mt-5 flex items-end justify-between gap-3">
              <div>
                <p class="text-[11px] text-[#756356]">
                  Sisa stok tersedia
                </p>

                <p class="mt-1 font-serif text-2xl text-[#3b2416]">
                  {{ batch.remainingStock }} kg
                </p>
              </div>

              <p class="text-right text-[11px] leading-5 text-[#756356]">
                Batas minimum
                <span class="block font-semibold text-[#3b2416]">
                  {{ batch.minimumStock }} kg
                </span>
              </p>
            </div>
          </div>
        </div>

        <div v-else class="rounded-lg bg-[#f5f1e8] px-4 py-6 text-center">
          <p class="text-sm text-[#715645]">
            Tidak ada batch dengan stok di bawah batas minimum.
          </p>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356]">
        - Seluruh angka, pesanan, dan data batch pada Dashboard ini masih
        merupakan data contoh frontend. Data belum terhubung ke API Laravel
        dan belum mencerminkan transaksi maupun stok aktual.
      </p>

    </main>
  </AdminLayout>
</template>