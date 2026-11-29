<script setup>
import { ref, computed } from 'vue'
import AdminLayout from './AdminLayout.vue'

// State Tab Aktif ('batches' | 'movements')
const activeTab = ref('batches')
const notice = ref('')

// State Filter & Pencarian
const searchQuery = ref('')
const filterQcStatus = ref('Semua')
const filterMovementType = ref('Semua')

// Data Master Produk (untuk pilihan dropdown di form tambah batch)
const availableProducts = [
  { id: 'PRD-01', name: 'Cocoa Bean A (Fermentasi - Grade A)' },
  { id: 'PRD-02', name: 'Cocoa Bean B (Fermentasi - Grade B)' },
  { id: 'PRD-03', name: 'Cocoa Bean C (Non-Fermentasi - Grade C)' }
]

// Data Contoh Tab 1: Daftar Batch Produksi (sesuai PDF halaman 12)
const batches = ref([
  {
    id: 1,
    batchCode: 'BTH-2026-001',
    productName: 'Cocoa Bean A',
    origin: 'Melaya, Jembrana',
    harvestDate: '2026-10-12',
    productionDate: '2026-10-20',
    initialStock: 50,
    remainingStock: 8,
    minimumStock: 10,
    qcStatus: 'Lolos Uji',
    notes: 'Fermentasi 5 hari, pengeringan matahari penuh.'
  },
  {
    id: 2,
    batchCode: 'BTH-2026-002',
    productName: 'Cocoa Bean B',
    origin: 'Pekutatan, Jembrana',
    harvestDate: '2026-10-25',
    productionDate: '2026-11-02',
    initialStock: 80,
    remainingStock: 62,
    minimumStock: 15,
    qcStatus: 'Lolos Uji',
    notes: 'Kadar air stabil di 6.8%.'
  },
  {
    id: 3,
    batchCode: 'BTH-2026-003',
    productName: 'Cocoa Bean C',
    origin: 'Mendoyo, Jembrana',
    harvestDate: '2026-11-10',
    productionDate: '2026-11-15',
    initialStock: 40,
    remainingStock: 5,
    minimumStock: 10,
    qcStatus: 'Lolos Uji',
    notes: 'Non-fermentasi, siap kirim.'
  },
  {
    id: 4,
    batchCode: 'BTH-2026-004',
    productName: 'Cocoa Bean A',
    origin: 'Negara, Jembrana',
    harvestDate: '2026-11-22',
    productionDate: '2026-11-29',
    initialStock: 50,
    remainingStock: 50,
    minimumStock: 10,
    qcStatus: 'Menunggu Uji',
    notes: 'Baru masuk gudang produksi, menunggu sampel lab QC.'
  }
])

// Data Contoh Tab 2: Riwayat Pergerakan Stok (sesuai PDF halaman 12)
const stockMovements = ref([
  {
    id: 101,
    date: '29 Nov 2026, 14:20',
    batchCode: 'BTH-2026-004',
    type: 'Stok Masuk',
    amount: 50,
    orderNumber: '-',
    officer: 'Indah (Admin)',
    notes: 'Pencatatan produksi batch panen baru dari Negara.'
  },
  {
    id: 102,
    date: '28 Nov 2026, 10:15',
    batchCode: 'BTH-2026-001',
    type: 'Stok Keluar Pesanan',
    amount: 10,
    orderNumber: 'ORD-2026-001',
    officer: 'Sistem Otomatis',
    notes: 'Alokasi pesanan lunas Customer 01.'
  },
  {
    id: 103,
    date: '27 Nov 2026, 16:40',
    batchCode: 'BTH-2026-002',
    type: 'Stok Keluar Pesanan',
    amount: 15,
    orderNumber: 'ORD-2026-002',
    officer: 'Sistem Otomatis',
    notes: 'Alokasi pesanan lunas Customer 02.'
  },
  {
    id: 104,
    date: '25 Nov 2026, 09:05',
    batchCode: 'BTH-2026-002',
    type: 'Penyesuaian',
    amount: -3,
    orderNumber: '-',
    officer: 'Indah (Admin)',
    notes: 'Penyusutan susut kadar air & sampel uji kualitas.'
  }
])

// Ringkasan Statistik Singkat di Atas
const summaryCards = computed(() => {
  const totalStock = batches.value.reduce((acc, item) => acc + item.remainingStock, 0)
  const lowStockCount = batches.value.filter(item => item.remainingStock < item.minimumStock).length
  const pendingQcCount = batches.value.filter(item => item.qcStatus === 'Menunggu Uji').length

  return [
    {
      label: 'Total Stok Tersedia',
      value: `${totalStock} kg`,
      number: '01',
      description: 'Akumulasi sisa stok dari seluruh batch'
    },
    {
      label: 'Total Batch Aktif',
      value: batches.value.length.toString(),
      number: '02',
      description: 'Batch produksi tercatat di sistem'
    },
    {
      label: 'Batch Stok Menipis',
      value: lowStockCount.toString(),
      number: '03',
      description: 'Sisa stok di bawah batas minimum'
    },
    {
      label: 'Menunggu Uji QC',
      value: pendingQcCount.toString(),
      number: '04',
      description: 'Batch baru belum diverifikasi lab'
    }
  ]
})

// Filtered Batches
const filteredBatches = computed(() => {
  return batches.value.filter((b) => {
    const matchesSearch =
      b.batchCode.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      b.productName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      b.origin.toLowerCase().includes(searchQuery.value.toLowerCase())

    const matchesQc =
      filterQcStatus.value === 'Semua' || b.qcStatus === filterQcStatus.value

    return matchesSearch && matchesQc
  })
})

// Filtered Movements
const filteredMovements = computed(() => {
  return stockMovements.value.filter((m) => {
    const matchesSearch =
      m.batchCode.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      m.orderNumber.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      m.notes.toLowerCase().includes(searchQuery.value.toLowerCase())

    const matchesType =
      filterMovementType.value === 'Semua' || m.type === filterMovementType.value

    return matchesSearch && matchesType
  })
})

// ==========================================
// MODAL 1: TAMBAH BATCH BARU
// ==========================================
const showAddBatchModal = ref(false)
const newBatchForm = ref({
  productName: 'Cocoa Bean A',
  batchCode: '',
  origin: '',
  harvestDate: '',
  productionDate: '',
  initialStock: '',
  minimumStock: 10,
  notes: ''
})

function openAddBatchModal() {
  const nextNum = String(batches.value.length + 1).padStart(3, '0')
  newBatchForm.value = {
    productName: 'Cocoa Bean A',
    batchCode: `BTH-2026-${nextNum}`,
    origin: '',
    harvestDate: '',
    productionDate: '',
    initialStock: '',
    minimumStock: 10,
    notes: ''
  }
  showAddBatchModal.value = true
}

function submitNewBatch() {
  const stockNum = Number(newBatchForm.value.initialStock)
  if (!newBatchForm.value.batchCode || !newBatchForm.value.origin || !stockNum || stockNum <= 0) {
    return
  }

  batches.value.unshift({
    id: Date.now(),
    batchCode: newBatchForm.value.batchCode,
    productName: newBatchForm.value.productName,
    origin: newBatchForm.value.origin,
    harvestDate: newBatchForm.value.harvestDate || '2026-11-30',
    productionDate: newBatchForm.value.productionDate || '2026-11-30',
    initialStock: stockNum,
    remainingStock: stockNum,
    minimumStock: Number(newBatchForm.value.minimumStock) || 10,
    qcStatus: 'Menunggu Uji',
    notes: newBatchForm.value.notes || '-'
  })

  // Otomatis catat ke Riwayat Pergerakan Stok
  stockMovements.value.unshift({
    id: Date.now() + 1,
    date: '30 Nov 2026, 06:33',
    batchCode: newBatchForm.value.batchCode,
    type: 'Stok Masuk',
    amount: stockNum,
    orderNumber: '-',
    officer: 'Indah (Admin)',
    notes: newBatchForm.value.notes || 'Penambahan batch produksi baru.'
  })

  showAddBatchModal.value = false
  notice.value = `Batch baru ${newBatchForm.value.batchCode} (${stockNum} kg) berhasil ditambahkan dan tercatat di riwayat stok.`
}

// ==========================================
// MODAL 2: SESUAIKAN STOK (STOCK ADJUSTMENT)
// ==========================================
const showAdjustModal = ref(false)
const selectedBatchForAdjust = ref(null)
const adjustForm = ref({
  adjustmentType: 'Penambahan (+)',
  amount: '',
  notes: ''
})

function openAdjustModal(batch) {
  selectedBatchForAdjust.value = batch
  adjustForm.value = {
    adjustmentType: 'Penambahan (+)',
    amount: '',
    notes: ''
  }
  showAdjustModal.value = true
}

function submitStockAdjustment() {
  const qty = Number(adjustForm.value.amount)
  if (!selectedBatchForAdjust.value || !qty || qty <= 0) return

  const isAddition = adjustForm.value.adjustmentType === 'Penambahan (+)'
  const delta = isAddition ? qty : -qty

  // Cegah stok menjadi negatif
  if (!isAddition && selectedBatchForAdjust.value.remainingStock - qty < 0) {
    alert('Jumlah pengurangan melebihi sisa stok tersedia!')
    return
  }

  selectedBatchForAdjust.value.remainingStock += delta

  // Catat log ke Riwayat Pergerakan Stok
  stockMovements.value.unshift({
    id: Date.now(),
    date: '30 Nov 2026, 06:33',
    batchCode: selectedBatchForAdjust.value.batchCode,
    type: 'Penyesuaian',
    amount: delta,
    orderNumber: '-',
    officer: 'Indah (Admin)',
    notes: adjustForm.value.notes || `Penyesuaian stok manual (${adjustForm.value.adjustmentType}).`
  })

  const batchCode = selectedBatchForAdjust.value.batchCode
  showAdjustModal.value = false
  notice.value = `Stok untuk batch ${batchCode} berhasil disesuaikan (${delta > 0 ? '+' + delta : delta} kg).`
}

// Helper format tanggal
function formatDate(dateStr) {
  if (!dateStr) return '-'
  const options = { day: '2-digit', month: 'short', year: 'numeric' }
  return new Date(dateStr).toLocaleDateString('id-ID', options)
}
</script>

<template>
  <AdminLayout
    active-menu="batches"
    page-title="Batch & Stok"
    page-subtitle="Manajemen Traceability & Pergerakan Stok Kakao"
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
            INVENTARIS & TRACEABILITY
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Manajemen Batch & Pergerakan Stok
          </h1>
          <p class="mt-1.5 max-w-2xl text-xs leading-5 text-[#756356]">
            Kelola batch hasil panen, pantau ketersediaan stok per batch, serta lacak riwayat keluar-masuk biji kakao secara transparan.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl bg-[#3b2416] px-5 py-3 text-xs font-semibold tracking-wide text-[#fffdf9] transition hover:bg-[#523422]"
            @click="openAddBatchModal"
          >
            <span class="text-base leading-none">+</span>
            Tambah Batch Baru
          </button>
        </div>
      </section>

      <!-- SUMMARY CARDS -->
      <section class="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div
          v-for="(item, index) in summaryCards"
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
            :class="index === 0 ? 'text-[#627447]' : index === 2 && Number(item.value) > 0 ? 'text-[#a16038]' : 'text-[#3b2416]'"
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

      <!-- MAIN CONTENT CARD WITH TABS -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6">

        <!-- TAB NAVIGATION -->
        <div class="mb-6 flex flex-col justify-between gap-4 border-b border-[#e6d9cb] pb-4 md:flex-row md:items-center">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="rounded-lg px-4 py-2 text-xs font-semibold transition"
              :class="
                activeTab === 'batches'
                  ? 'bg-[#3b2416] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="activeTab = 'batches'"
            >
              Daftar Batch Produksi ({{ batches.length }})
            </button>

            <button
              type="button"
              class="rounded-lg px-4 py-2 text-xs font-semibold transition"
              :class="
                activeTab === 'movements'
                  ? 'bg-[#3b2416] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="activeTab = 'movements'"
            >
              Riwayat Pergerakan Stok ({{ stockMovements.length }})
            </button>
          </div>

          <!-- SEARCH & FILTER BAR -->
          <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="activeTab === 'batches' ? 'Cari kode batch, produk, asal...' : 'Cari batch, no pesanan, catatan...'"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none sm:w-60"
            />

            <!-- Filter khusus Tab 1 -->
            <select
              v-if="activeTab === 'batches'"
              v-model="filterQcStatus"
              class="rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            >
              <option value="Semua">Semua Status QC</option>
              <option value="Lolos Uji">Lolos Uji</option>
              <option value="Menunggu Uji">Menunggu Uji</option>
              <option value="Tidak Lolos">Tidak Lolos</option>
            </select>

            <!-- Filter khusus Tab 2 -->
            <select
              v-else
              v-model="filterMovementType"
              class="rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            >
              <option value="Semua">Semua Pergerakan</option>
              <option value="Stok Masuk">Stok Masuk</option>
              <option value="Stok Keluar Pesanan">Stok Keluar Pesanan</option>
              <option value="Penyesuaian">Penyesuaian</option>
            </select>
          </div>
        </div>

        <!-- ========================================== -->
        <!-- TAB 1: DAFTAR BATCH PRODUKSI               -->
        <!-- ========================================== -->
        <div v-if="activeTab === 'batches'" class="overflow-x-auto">
          <table class="w-full min-w-[920px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Kode Batch</th>
                <th class="px-3 py-4 font-semibold">Nama Produk</th>
                <th class="px-3 py-4 font-semibold">Asal Daerah</th>
                <th class="px-3 py-4 font-semibold">Tgl Panen & Produksi</th>
                <th class="px-3 py-4 font-semibold">Stok Awal</th>
                <th class="px-3 py-4 font-semibold">Sisa Stok</th>
                <th class="px-3 py-4 font-semibold">Status QC</th>
                <th class="px-3 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="batch in filteredBatches"
                :key="batch.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ batch.batchCode }}
                </td>

                <td class="px-3 py-4 text-[#3b2416]">
                  {{ batch.productName }}
                  <p v-if="batch.notes" class="mt-0.5 max-w-[200px] truncate text-[11px] text-[#9a887a]">
                    {{ batch.notes }}
                  </p>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-[#756356]">
                  {{ batch.origin }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  <div>Panen: <span class="text-[#3b2416]">{{ formatDate(batch.harvestDate) }}</span></div>
                  <div class="mt-0.5">Produksi: <span class="text-[#3b2416]">{{ formatDate(batch.productionDate) }}</span></div>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-[#756356]">
                  {{ batch.initialStock }} kg
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="font-semibold"
                    :class="batch.remainingStock < batch.minimumStock ? 'text-[#a16038]' : 'text-[#3b2416]'"
                  >
                    {{ batch.remainingStock }} kg
                  </span>
                  <span
                    v-if="batch.remainingStock < batch.minimumStock"
                    class="ml-2 inline-flex rounded-full bg-[#f1d59f]/50 px-2 py-0.5 text-[10px] font-semibold text-[#80602e]"
                  >
                    Menipis
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="{
                      'bg-[#e9eedf] text-[#627447]': batch.qcStatus === 'Lolos Uji',
                      'bg-[#f1d59f]/40 text-[#80602e]': batch.qcStatus === 'Menunggu Uji',
                      'bg-[#f5d5d0] text-[#9e3c2f]': batch.qcStatus === 'Tidak Lolos'
                    }"
                  >
                    {{ batch.qcStatus }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <button
                    type="button"
                    class="rounded-lg border border-[#d6c5b3] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#3b2416] transition hover:border-[#3b2416] hover:bg-[#f5f1e8]"
                    @click="openAdjustModal(batch)"
                  >
                    Sesuaikan Stok
                  </button>
                </td>
              </tr>

              <tr v-if="filteredBatches.length === 0">
                <td colspan="8" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ditemukan data batch yang sesuai dengan filter pencarian.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ========================================== -->
        <!-- TAB 2: RIWAYAT PERGERAKAN STOK             -->
        <!-- ========================================== -->
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[880px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Tanggal & Waktu</th>
                <th class="px-3 py-4 font-semibold">Kode Batch</th>
                <th class="px-3 py-4 font-semibold">Jenis Pergerakan</th>
                <th class="px-3 py-4 font-semibold">Jumlah (kg)</th>
                <th class="px-3 py-4 font-semibold">Nomor Pesanan</th>
                <th class="px-3 py-4 font-semibold">Petugas Pencatat</th>
                <th class="px-3 py-4 font-semibold">Catatan</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="log in filteredMovements"
                :key="log.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ log.date }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ log.batchCode }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="{
                      'bg-[#e9eedf] text-[#627447]': log.type === 'Stok Masuk',
                      'bg-[#f1d59f]/40 text-[#80602e]': log.type === 'Stok Keluar Pesanan',
                      'bg-[#f5f1e8] text-[#715645]': log.type === 'Penyesuaian'
                    }"
                  >
                    {{ log.type }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-semibold">
                  <span
                    v-if="log.type === 'Stok Masuk'"
                    class="text-[#627447]"
                  >
                    +{{ log.amount }} kg
                  </span>
                  <span
                    v-else-if="log.type === 'Stok Keluar Pesanan'"
                    class="text-[#a16038]"
                  >
                    -{{ log.amount }} kg
                  </span>
                  <span
                    v-else
                    :class="log.amount >= 0 ? 'text-[#627447]' : 'text-[#a16038]'"
                  >
                    {{ log.amount > 0 ? `+${log.amount}` : log.amount }} kg
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs font-medium text-[#3b2416]">
                  {{ log.orderNumber }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ log.officer }}
                </td>

                <td class="px-3 py-4 text-xs text-[#756356]">
                  {{ log.notes }}
                </td>
              </tr>

              <tr v-if="filteredMovements.length === 0">
                <td colspan="7" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ada log pergerakan stok yang sesuai.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356]">
        - Seluruh data batch dan riwayat pergerakan stok pada halaman ini masih merupakan data simulasi frontend sebelum terhubung ke API Laravel.
      </p>
    </main>

    <!-- ========================================================== -->
    <!-- MODAL 1: FORM TAMBAH BATCH BARU (Sesuai PDF Halaman 12)    -->
    <!-- ========================================================== -->
    <div
      v-if="showAddBatchModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#3b2416]/50 p-4 backdrop-blur-xs"
    >
      <div class="w-full max-w-lg rounded-2xl border border-[#e6d9cb] bg-[#fffdf9] p-6 shadow-xl">
        <div class="mb-5 flex items-start justify-between border-b border-[#ede4d5] pb-4">
          <div>
            <p class="text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
              PRODUKSI KAKAO
            </p>
            <h3 class="mt-1 font-serif text-2xl text-[#3b2416]">
              Tambah Batch Baru
            </h3>
          </div>
          <button
            type="button"
            class="text-2xl leading-none text-[#756356] hover:text-[#3b2416]"
            @click="showAddBatchModal = false"
          >
            ×
          </button>
        </div>

        <form class="space-y-4" @submit.prevent="submitNewBatch">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Kode Batch *
              </label>
              <input
                v-model="newBatchForm.batchCode"
                type="text"
                required
                placeholder="Contoh: BTH-2026-005"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Pilih Produk Kakao *
              </label>
              <select
                v-model="newBatchForm.productName"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              >
                <option
                  v-for="prod in availableProducts"
                  :key="prod.id"
                  :value="prod.name.split(' (')[0]"
                >
                  {{ prod.name }}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Asal Daerah Panen *
            </label>
            <input
              v-model="newBatchForm.origin"
              type="text"
              required
              placeholder="Contoh: Melaya, Jembrana"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            />
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Tanggal Panen *
              </label>
              <input
                v-model="newBatchForm.harvestDate"
                type="date"
                required
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Tanggal Produksi *
              </label>
              <input
                v-model="newBatchForm.productionDate"
                type="date"
                required
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Stok Awal (kg) *
              </label>
              <input
                v-model="newBatchForm.initialStock"
                type="number"
                min="1"
                required
                placeholder="Contoh: 50"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Batas Minimum Stok (kg)
              </label>
              <input
                v-model="newBatchForm.minimumStock"
                type="number"
                min="1"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Catatan Batch (Opsional)
            </label>
            <textarea
              v-model="newBatchForm.notes"
              rows="2"
              placeholder="Catatan proses fermentasi, pengeringan, atau kondisi gudang..."
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            ></textarea>
          </div>

          <div class="flex justify-end gap-3 border-t border-[#ede4d5] pt-4">
            <button
              type="button"
              class="rounded-xl border border-[#e6d9cb] px-4 py-2.5 text-xs font-semibold text-[#756356] transition hover:bg-[#f5f1e8]"
              @click="showAddBatchModal = false"
            >
              Batal
            </button>
            <button
              type="submit"
              class="rounded-xl bg-[#3b2416] px-5 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422]"
            >
              Simpan Batch
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ========================================================== -->
    <!-- MODAL 2: FORM SESUAIKAN STOK BATCH                         -->
    <!-- ========================================================== -->
    <div
      v-if="showAdjustModal && selectedBatchForAdjust"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#3b2416]/50 p-4 backdrop-blur-xs"
    >
      <div class="w-full max-w-md rounded-2xl border border-[#e6d9cb] bg-[#fffdf9] p-6 shadow-xl">
        <div class="mb-5 flex items-start justify-between border-b border-[#ede4d5] pb-4">
          <div>
            <p class="text-[10px] font-semibold tracking-[0.22em] text-[#a16038]">
              PENYESUAIAN STOK
            </p>
            <h3 class="mt-1 font-serif text-2xl text-[#3b2416]">
              {{ selectedBatchForAdjust.batchCode }}
            </h3>
            <p class="mt-0.5 text-xs text-[#756356]">
              {{ selectedBatchForAdjust.productName }} • Sisa saat ini:
              <strong class="text-[#3b2416]">{{ selectedBatchForAdjust.remainingStock }} kg</strong>
            </p>
          </div>
          <button
            type="button"
            class="text-2xl leading-none text-[#756356] hover:text-[#3b2416]"
            @click="showAdjustModal = false"
          >
            ×
          </button>
        </div>

        <form class="space-y-4" @submit.prevent="submitStockAdjustment">
          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Jenis Penyesuaian *
            </label>
            <select
              v-model="adjustForm.adjustmentType"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            >
              <option value="Penambahan (+)">Penambahan Stok (+)</option>
              <option value="Pengurangan (-)">Pengurangan / Susut Stok (-)</option>
            </select>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Jumlah Berat (kg) *
            </label>
            <input
              v-model="adjustForm.amount"
              type="number"
              min="1"
              required
              placeholder="Masukkan jumlah kg"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Alasan / Catatan Penyesuaian *
            </label>
            <textarea
              v-model="adjustForm.notes"
              rows="2"
              required
              placeholder="Contoh: Penyusutan kadar air, sampel lab QC, atau koreksi opname gudang..."
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            ></textarea>
          </div>

          <div class="flex justify-end gap-3 border-t border-[#ede4d5] pt-4">
            <button
              type="button"
              class="rounded-xl border border-[#e6d9cb] px-4 py-2.5 text-xs font-semibold text-[#756356] transition hover:bg-[#f5f1e8]"
              @click="showAdjustModal = false"
            >
              Batal
            </button>
            <button
              type="submit"
              class="rounded-xl bg-[#3b2416] px-5 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422]"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  </AdminLayout>
</template>