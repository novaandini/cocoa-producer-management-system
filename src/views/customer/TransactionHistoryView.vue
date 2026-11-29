
<script setup>
import { computed, ref } from 'vue'
import CustomerSidebar from '../../components/customer/CustomerSidebar.vue'
import CustomerHeader from '../../components/customer/CustomerHeader.vue'
import PaymentStatusBadge from '../../components/customer/PaymentStatusBadge.vue'

const selectedStatus = ref('Semua')
const startDate = ref('')
const endDate = ref('')

const statuses = [
  'Semua',
  'Paid',
  'Pending',
  'Expired',
  'Failed',
  'Refund'
]

const transactions = [
  {
    id: 'TRX-001',
    order: 'ORD-2026-001',
    date: '2026-11-25',
    method: 'Transfer Bank',
    amount: 'Rp2.525.000',
    status: 'Paid'
  },
  {
    id: 'TRX-002',
    order: 'ORD-2026-002',
    date: '2026-11-24',
    method: 'QRIS',
    amount: 'Rp1.825.000',
    status: 'Pending'
  },
  {
    id: 'TRX-003',
    order: 'ORD-2026-003',
    date: '2026-11-20',
    method: 'Virtual Account',
    amount: 'Rp3.025.000',
    status: 'Paid'
  },
  {
    id: 'TRX-004',
    order: 'ORD-2026-004',
    date: '2026-11-18',
    method: 'QRIS',
    amount: 'Rp925.000',
    status: 'Expired'
  }
]

const filteredTransactions = computed(() => {
  return transactions.filter(item => {
    const matchesStatus =
      selectedStatus.value === 'Semua' ||
      item.status === selectedStatus.value

    const matchesStartDate =
      !startDate.value || item.date >= startDate.value

    const matchesEndDate =
      !endDate.value || item.date <= endDate.value

    return matchesStatus && matchesStartDate && matchesEndDate
  })
})

const totalTransactions = computed(() => transactions.length)

const paidTransactions = computed(() =>
  transactions.filter(item => item.status === 'Paid').length
)

const pendingTransactions = computed(() =>
  transactions.filter(item => item.status === 'Pending').length
)

const formatDate = (date) => {
  return new Date(date + 'T00:00:00').toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

const statusLabel = (status) => {
  const labels = {
    Semua: 'Semua',
    Paid: 'Lunas',
    Pending: 'Menunggu',
    Expired: 'Kedaluwarsa',
    Failed: 'Gagal',
    Refund: 'Refund'
  }

  return labels[status] || status
}

const printInvoice = (trx) => {
  window.print()
}
</script>

<template>
  <div class="min-h-screen bg-[#fffdf9] md:flex">
    <CustomerSidebar active-menu="transactions" />

    <main class="min-w-0 flex-1">
      <CustomerHeader />

      <div class="space-y-7 p-5 sm:p-8 lg:p-10">

        <!-- Page Heading -->
        <div>
          <p class="text-xs font-semibold uppercase tracking-[2px] text-[#a16b43]">
            Catatan Pembayaran
          </p>

          <h2 class="mt-2 font-[Georgia,serif] text-2xl font-bold text-[#3b2416] sm:text-3xl">
            Riwayat Transaksi
          </h2>

          <p class="mt-2 text-sm text-[#82766c]">
            Periksa seluruh transaksi pembayaran pesanan kamu.
          </p>
        </div>

        <!-- Transaction Statistics -->
        <div class="grid gap-4 sm:grid-cols-3">

          <div class="rounded-xl border border-[#eadfd3] bg-white p-5">
            <p class="text-xs text-[#82766c]">
              Total Transaksi
            </p>

            <p class="mt-2 text-2xl font-bold text-[#3b2416]">
              {{ totalTransactions }}
            </p>

            <p class="mt-1 text-[11px] text-[#a16b43]">
              Seluruh pembayaran
            </p>
          </div>

          <div class="rounded-xl border border-[#eadfd3] bg-white p-5">
            <p class="text-xs text-[#82766c]">
              Transaksi Lunas
            </p>

            <p class="mt-2 text-2xl font-bold text-[#3b2416]">
              {{ paidTransactions }}
            </p>

            <p class="mt-1 text-[11px] text-[#a16b43]">
              Pembayaran berhasil
            </p>
          </div>

          <div class="rounded-xl border border-[#eadfd3] bg-white p-5">
            <p class="text-xs text-[#82766c]">
              Menunggu Pembayaran
            </p>

            <p class="mt-2 text-2xl font-bold text-[#3b2416]">
              {{ pendingTransactions }}
            </p>

            <p class="mt-1 text-[11px] text-[#a16b43]">
              Belum diselesaikan
            </p>
          </div>
        </div>

        <!-- Filter Section -->
        <section class="rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-6">
          <div>
            <h3 class="font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
              Filter Transaksi
            </h3>

            <p class="mt-1 text-xs text-[#82766c]">
              Pilih periode dan status pembayaran yang ingin ditampilkan.
            </p>
          </div>

          <!-- Date Filter -->
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-2 block text-xs font-semibold text-[#3b2416]">
                Dari Tanggal
              </label>

              <input
                v-model="startDate"
                type="date"
                class="w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-3 py-3 text-xs text-[#3b2416] outline-none transition focus:border-[#98633e]"
              />
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-[#3b2416]">
                Sampai Tanggal
              </label>

              <input
                v-model="endDate"
                type="date"
                :min="startDate || undefined"
                class="w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-3 py-3 text-xs text-[#3b2416] outline-none transition focus:border-[#98633e]"
              />
            </div>
          </div>

          <!-- Status Filter -->
          <div class="mt-5">
            <p class="mb-3 text-xs font-semibold text-[#3b2416]">
              Status Pembayaran
            </p>

            <div class="flex flex-wrap gap-2">
              <button
                v-for="status in statuses"
                :key="status"
                @click="selectedStatus = status"
                class="rounded-lg px-4 py-2.5 text-xs font-semibold transition"
                :class="
                  selectedStatus === status
                    ? 'bg-[#3b2416] text-white'
                    : 'border border-[#eadfd3] text-[#795238] hover:bg-[#f4ede4]'
                "
              >
                {{ statusLabel(status) }}
              </button>
            </div>
          </div>

          <div class="mt-5 flex justify-end">
            <button
              @click="startDate = ''; endDate = ''; selectedStatus = 'Semua'"
              class="rounded-lg border border-[#eadfd3] px-4 py-2.5 text-xs font-semibold text-[#795238] transition hover:bg-[#f4ede4]"
            >
              Reset Filter
            </button>
          </div>
        </section>

        <!-- Transaction Table -->
        <section class="overflow-hidden rounded-xl border border-[#eadfd3] bg-white">

          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#eadfd3] p-5">
            <div>
              <h3 class="font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
                Daftar Transaksi
              </h3>

              <p class="mt-1 text-xs text-[#82766c]">
                Menampilkan {{ filteredTransactions.length }} transaksi.
              </p>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-237.5 text-left">
              <thead class="bg-[#faf6f1] text-[10px] uppercase tracking-wider text-[#82766c]">
                <tr>
                  <th class="px-5 py-4 font-semibold">ID Transaksi</th>
                  <th class="px-5 py-4 font-semibold">Nomor Pesanan</th>
                  <th class="px-5 py-4 font-semibold">Tanggal</th>
                  <th class="px-5 py-4 font-semibold">Metode</th>
                  <th class="px-5 py-4 text-right font-semibold">Jumlah</th>
                  <th class="px-5 py-4 font-semibold">Status</th>
                  <th class="px-5 py-4 text-center font-semibold">Aksi</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="trx in filteredTransactions"
                  :key="trx.id"
                  class="border-t border-[#f0e8df] text-xs transition hover:bg-[#fffdfa]"
                >
                  <td class="px-5 py-4 font-bold text-[#795238]">
                    {{ trx.id }}
                  </td>

                  <td class="px-5 py-4 font-medium text-[#3b2416]">
                    {{ trx.order }}
                  </td>

                  <td class="px-5 py-4 text-[#82766c]">
                    {{ formatDate(trx.date) }}
                  </td>

                  <td class="px-5 py-4 text-[#3b2416]">
                    {{ trx.method }}
                  </td>

                  <td class="px-5 py-4 text-right font-bold text-[#3b2416]">
                    {{ trx.amount }}
                  </td>

                  <td class="px-5 py-4">
                    <PaymentStatusBadge :status="trx.status" />
                  </td>

                  <td class="px-5 py-4">
                    <div class="flex items-center justify-center gap-3">
                      <a
                        href="/customer/order-detail"
                        class="whitespace-nowrap font-bold text-[#98633e] hover:underline"
                      >
                        Lihat Pesanan
                      </a>

                      <button
                        type="button"
                        @click="printInvoice(trx)"
                        class="whitespace-nowrap font-bold text-[#795238] hover:underline"
                      >
                        Cetak Invoice
                      </button>
                    </div>
                  </td>
                </tr>

                <!-- Empty State -->
                <tr v-if="filteredTransactions.length === 0">
                  <td
                    colspan="7"
                    class="px-5 py-14 text-center"
                  >
                    <p class="font-[Georgia,serif] text-base font-bold text-[#3b2416]">
                      Transaksi Tidak Ditemukan
                    </p>

                    <p class="mt-2 text-xs text-[#82766c]">
                      Tidak ada transaksi yang sesuai dengan filter pilihanmu.
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="border-t border-[#eadfd3] bg-[#fffdfa] px-5 py-4">
            <p class="text-[11px] text-[#82766c]">
              Data transaksi pada halaman ini masih berupa data contoh untuk tampilan frontend.
            </p>
          </div>
        </section>

      </div>
    </main>
  </div>
</template>
