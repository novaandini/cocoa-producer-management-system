<script setup>
import { computed, ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

const STORAGE_KEY = 'kakao_admin_shipments_v1'

const statusTabs = [
  'Semua',
  'Menunggu Dikemas',
  'Dikemas',
  'Dikirim',
  'Dalam Perjalanan',
  'Terkirim',
  'Gagal / Retur'
]

const initialShipments = [
  {
    id: 1,
    orderNumber: 'ORD-2026-001',
    customerName: 'Budi Santoso',
    companyName: 'PT Cokelat Nusantara Jaya',
    destinationAddress: 'Jl. Raya Puputan No. 112, Renon, Denpasar Selatan, Bali 80234',
    courier: 'JNE Trucking (JTR)',
    trackingNumber: 'JTR9981204412',
    estimatedArrival: '2026-12-01',
    status: 'Dikirim',
    notes: 'Paket karung goni 10 kg sudah diserahkan ke agen JNE Denpasar.'
  },
  {
    id: 2,
    orderNumber: 'ORD-2026-002',
    customerName: 'Siti Rahmawati',
    companyName: 'Artisan Bean Roastery',
    destinationAddress: 'Jl. Sunset Road No. 88, Seminyak, Kuta, Badung, Bali 80361',
    courier: 'Armada Internal Produsen',
    trackingNumber: 'INT-2026-002',
    estimatedArrival: '2026-11-30',
    status: 'Dalam Perjalanan',
    notes: 'Diantar langsung oleh kurir gudang Jembrana menuju Badung.'
  },
  {
    id: 3,
    orderNumber: 'ORD-2026-003',
    customerName: 'Made Wirawan',
    companyName: '',
    destinationAddress: 'Br. Tengah, Desa Mendoyo Dangin Tukad, Jembrana, Bali 82261',
    courier: '',
    trackingNumber: '',
    estimatedArrival: '',
    status: 'Menunggu Dikemas',
    notes: 'Pesanan baru lunas, menunggu proses penimbangan dan pengemasan.'
  },
  {
    id: 4,
    orderNumber: 'ORD-2026-005',
    customerName: 'Rina Kusuma',
    companyName: 'Kopi & Cokelat Kita',
    destinationAddress: 'Jl. Gatot Subroto Barat No. 201, Denpasar, Bali 80117',
    courier: 'SiCepat Gokil',
    trackingNumber: '004129881234',
    estimatedArrival: '2026-11-27',
    status: 'Terkirim',
    notes: 'Diterima oleh staf penerima gudang pembeli.'
  },
  {
    id: 5,
    orderNumber: 'ORD-2026-009',
    customerName: 'Agus Setiawan',
    companyName: 'CV Bali Cokelat Mandiri',
    destinationAddress: 'Jl. Raya Ubud No. 54, Gianyar, Bali 80571',
    courier: 'J&T Cargo',
    trackingNumber: 'JTC882100991',
    estimatedArrival: '2026-11-28',
    status: 'Gagal / Retur',
    notes: 'Alamat gudang tutup saat kurir tiba, dijadwalkan pengantaran ulang.'
  }
]

function loadShipments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialShipments))
      return initialShipments
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : initialShipments
  } catch {
    return initialShipments
  }
}

const shipments = ref(loadShipments())
const activeStatusFilter = ref('Semua')
const searchQuery = ref('')

// Ringkasan Statistik Pengiriman
const stats = computed(() => [
  {
    label: 'Menunggu & Dikemas',
    value: shipments.value.filter((s) =>
      ['Menunggu Dikemas', 'Dikemas'].includes(s.status)
    ).length,
    number: '01',
    description: 'Pesanan siap diatur jadwal pengirimannya'
  },
  {
    label: 'Dikirim / Dalam Perjalanan',
    value: shipments.value.filter((s) =>
      ['Dikirim', 'Dalam Perjalanan'].includes(s.status)
    ).length,
    number: '02',
    description: 'Paket sedang dalam proses distribusi kurir'
  },
  {
    label: 'Paket Terkirim',
    value: shipments.value.filter((s) => s.status === 'Terkirim').length,
    number: '03',
    description: 'Pengiriman berhasil sampai di tujuan'
  },
  {
    label: 'Gagal / Retur',
    value: shipments.value.filter((s) => s.status === 'Gagal / Retur').length,
    number: '04',
    description: 'Memerlukan koordinasi ulang pengiriman'
  }
])

// Filter Status & Pencarian
const filteredShipments = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  return shipments.value.filter((item) => {
    const matchesSearch =
      !keyword ||
      item.orderNumber.toLowerCase().includes(keyword) ||
      item.customerName.toLowerCase().includes(keyword) ||
      item.destinationAddress.toLowerCase().includes(keyword) ||
      (item.trackingNumber && item.trackingNumber.toLowerCase().includes(keyword)) ||
      (item.courier && item.courier.toLowerCase().includes(keyword))

    const matchesStatus =
      activeStatusFilter.value === 'Semua' ||
      item.status === activeStatusFilter.value

    return matchesSearch && matchesStatus
  })
})

function formatDate(dateStr) {
  if (!dateStr) return 'Belum dijadwalkan'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<template>
  <AdminLayout
    active-menu="shipping"
    page-title="Pengiriman"
    page-subtitle="Manajemen Ekspedisi, Resi & Pelacakan Distribusi"
  >
    <main class="admin-dashboard-page mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-9">

      <!-- HEADER SECTION -->
      <section class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
            LOGISTIK & DISTRIBUSI
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Manajemen Pengiriman
          </h1>
          <p class="mt-1.5 max-w-2xl text-xs leading-5 text-[#756356]">
            Atur ekspedisi atau armada pengiriman, perbarui nomor resi, estimasi tanggal tiba, serta pantau status pengiriman pesanan pembeli.
          </p>
        </div>

        <a
          href="/admin/orders"
          class="text-sm font-medium text-[#627447] transition hover:text-[#3b2416]"
        >
          Lihat Daftar Pesanan →
        </a>
      </section>

      <!-- SUMMARY STATISTICS -->
      <section class="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistik pengiriman">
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
            :class="
              index === 2
                ? 'text-[#627447]'
                : index === 3 && item.value > 0
                  ? 'text-[#9e3c2f]'
                  : 'text-[#3b2416]'
            "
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

      <!-- MAIN TABLE SECTION -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6">

        <!-- FILTER STATUS PENGIRIMAN & SEARCH (Sesuai PDF Halaman 13) -->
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
              placeholder="Cari nomor pesanan, pembeli, resi, ekspedisi..."
              aria-label="Cari pengiriman"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none sm:w-80"
            />
          </div>
        </div>

        <!-- TABEL DAFTAR PENGIRIMAN (Sesuai PDF Halaman 14) -->
        <div class="overflow-x-auto">
          <table class="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Nomor Pesanan</th>
                <th class="px-3 py-4 font-semibold">Nama Pembeli</th>
                <th class="px-3 py-4 font-semibold">Alamat Tujuan</th>
                <th class="px-3 py-4 font-semibold">Ekspedisi / Kurir</th>
                <th class="px-3 py-4 font-semibold">Nomor Resi</th>
                <th class="px-3 py-4 font-semibold">Estimasi Tiba</th>
                <th class="px-3 py-4 font-semibold">Status Pengiriman</th>
                <th class="px-3 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="ship in filteredShipments"
                :key="ship.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ ship.orderNumber }}
                </td>

                <td class="px-3 py-4">
                  <div class="font-medium text-[#3b2416]">{{ ship.customerName }}</div>
                  <div v-if="ship.companyName" class="mt-0.5 text-[11px] text-[#8a786a]">
                    {{ ship.companyName }}
                  </div>
                </td>

                <td class="max-w-[230px] px-3 py-4 text-xs leading-5 text-[#756356]">
                  {{ ship.destinationAddress }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs font-medium text-[#3b2416]">
                  {{ ship.courier || 'Belum ditentukan' }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-mono text-xs text-[#627447]">
                  {{ ship.trackingNumber || '-' }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ formatDate(ship.estimatedArrival) }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="{
                      'bg-[#e9eedf] text-[#627447]': ship.status === 'Terkirim',
                      'bg-[#f1d59f]/50 text-[#80602e]': ['Dikirim', 'Dalam Perjalanan'].includes(ship.status),
                      'bg-[#f5d5d0] text-[#9e3c2f]': ship.status === 'Gagal / Retur',
                      'bg-[#f5f1e8] text-[#715645]': ['Menunggu Dikemas', 'Dikemas'].includes(ship.status)
                    }"
                  >
                    {{ ship.status }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <a
                    :href="`/admin/shipping/form?order=${ship.orderNumber}`"
                    class="inline-block rounded-lg border border-[#d6c5b3] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#3b2416] transition hover:border-[#3b2416] hover:bg-[#f5f1e8]"
                  >
                    Atur Pengiriman
                  </a>
                </td>
              </tr>

              <tr v-if="filteredShipments.length === 0">
                <td colspan="8" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ada data pengiriman yang sesuai dengan filter.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356]">
        - Sesuai scope proyek, sistem tidak terintegrasi langsung dengan API pihak ekspedisi. Admin menginputkan nama ekspedisi dan nomor resi secara manual agar dapat dipantau oleh pembeli.
      </p>
    </main>
  </AdminLayout>
</template>