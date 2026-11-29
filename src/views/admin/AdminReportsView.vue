<script setup>
import { computed, ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

const activeReportTab = ref('sales') // 'sales' | 'stock' | 'qc'
const periodPreset = ref('Bulanan') // 'Harian' | 'Mingguan' | 'Bulanan' | 'Kustom'
const startDate = ref('2026-11-01')
const endDate = ref('2026-11-30')
const notice = ref('')

// ==========================================
// DATA TAB 1: LAPORAN PENJUALAN (PDF Halaman 14)
// ==========================================
const salesReport = ref([
  {
    productCode: 'PRD-001',
    productName: 'Cocoa Bean A (Fermentasi)',
    grade: 'Grade A',
    completedOrders: 12,
    weightSold: 145,
    pricePerKg: 150000,
    revenue: 21750000
  },
  {
    productCode: 'PRD-002',
    productName: 'Cocoa Bean B (Fermentasi)',
    grade: 'Grade B',
    completedOrders: 9,
    weightSold: 110,
    pricePerKg: 135000,
    revenue: 14850000
  },
  {
    productCode: 'PRD-003',
    productName: 'Cocoa Bean C (Non-Fermentasi)',
    grade: 'Grade C',
    completedOrders: 6,
    weightSold: 65,
    pricePerKg: 115000,
    revenue: 7475000
  }
])

// ==========================================
// DATA TAB 2: LAPORAN STOK & BATCH (PDF Halaman 14)
// ==========================================
const stockBatchReport = ref([
  {
    batchCode: 'BTH-2026-001',
    productName: 'Cocoa Bean A',
    origin: 'Melaya, Jembrana',
    initialStock: 50,
    stockIn: 10,
    stockOut: 52,
    endingStock: 8
  },
  {
    batchCode: 'BTH-2026-002',
    productName: 'Cocoa Bean B',
    origin: 'Pekutatan, Jembrana',
    initialStock: 80,
    stockIn: 0,
    stockOut: 18,
    endingStock: 62
  },
  {
    batchCode: 'BTH-2026-003',
    productName: 'Cocoa Bean C',
    origin: 'Mendoyo, Jembrana',
    initialStock: 40,
    stockIn: 0,
    stockOut: 35,
    endingStock: 5
  },
  {
    batchCode: 'BTH-2026-004',
    productName: 'Cocoa Bean A',
    origin: 'Negara, Jembrana',
    initialStock: 0,
    stockIn: 50,
    stockOut: 0,
    endingStock: 50
  }
])

// ==========================================
// DATA TAB 3: LAPORAN QUALITY CONTROL (PDF Halaman 14)
// ==========================================
const qcReportList = ref([
  {
    batchCode: 'BTH-2026-001',
    productName: 'Cocoa Bean A',
    testDate: '21 Okt 2026',
    moisture: 6.5,
    fermentation: 88,
    defects: 1.8,
    status: 'Lolos Uji'
  },
  {
    batchCode: 'BTH-2026-002',
    productName: 'Cocoa Bean B',
    testDate: '03 Nov 2026',
    moisture: 6.8,
    fermentation: 76,
    defects: 3.2,
    status: 'Lolos Uji'
  },
  {
    batchCode: 'BTH-2026-003',
    productName: 'Cocoa Bean C',
    testDate: '16 Nov 2026',
    moisture: 7.1,
    fermentation: 0,
    defects: 4.5,
    status: 'Lolos Uji'
  },
  {
    batchCode: 'BTH-2026-005',
    productName: 'Cocoa Bean A',
    testDate: '24 Nov 2026',
    moisture: 9.4,
    fermentation: 62,
    defects: 7.8,
    status: 'Tidak Lolos'
  }
])

// Ringkasan Dinamis Sesuai Tab Laporan yang Dipilih
const summaryCards = computed(() => {
  if (activeReportTab.value === 'sales') {
    const totalOrders = salesReport.value.reduce((a, b) => a + b.completedOrders, 0)
    const totalWeight = salesReport.value.reduce((a, b) => a + b.weightSold, 0)
    const totalRevenue = salesReport.value.reduce((a, b) => a + b.revenue, 0)
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0

    return [
      {
        label: 'Total Pendapatan Periode',
        value: formatRupiah(totalRevenue),
        number: '01',
        description: 'Akumulasi penjualan pesanan selesai'
      },
      {
        label: 'Total Berat Terjual',
        value: `${totalWeight} kg`,
        number: '02',
        description: 'Volume biji kakao terkirim ke pembeli'
      },
      {
        label: 'Pesanan Selesai',
        value: `${totalOrders} Order`,
        number: '03',
        description: 'Transaksi tuntas pada periode terpilih'
      },
      {
        label: 'Rata-rata Nilai Pesanan',
        value: formatRupiah(avgOrderValue),
        number: '04',
        description: 'Estimasi nilai rata-rata per transaksi'
      }
    ]
  }

  if (activeReportTab.value === 'stock') {
    const totalInitial = stockBatchReport.value.reduce((a, b) => a + b.initialStock, 0)
    const totalIn = stockBatchReport.value.reduce((a, b) => a + b.stockIn, 0)
    const totalOut = stockBatchReport.value.reduce((a, b) => a + b.stockOut, 0)
    const totalEnding = stockBatchReport.value.reduce((a, b) => a + b.endingStock, 0)

    return [
      {
        label: 'Stok Awal Periode',
        value: `${totalInitial} kg`,
        number: '01',
        description: 'Saldo stok awal seluruh batch'
      },
      {
        label: 'Total Stok Masuk',
        value: `+${totalIn} kg`,
        number: '02',
        description: 'Produksi panen baru & penyesuaian (+)'
      },
      {
        label: 'Total Stok Keluar',
        value: `-${totalOut} kg`,
        number: '03',
        description: 'Alokasi pesanan & susut kadar air'
      },
      {
        label: 'Sisa Stok Akhir',
        value: `${totalEnding} kg`,
        number: '04',
        description: 'Stok aktual tersedia di gudang'
      }
    ]
  }

  // Tab QC
  const passedCount = qcReportList.value.filter((q) => q.status === 'Lolos Uji').length
  const failedCount = qcReportList.value.filter((q) => q.status === 'Tidak Lolos').length
  const avgMoisture = (
    qcReportList.value.reduce((a, b) => a + b.moisture, 0) / qcReportList.value.length
  ).toFixed(1)
  const fermentedOnly = qcReportList.value.filter((q) => q.fermentation > 0)
  const avgFermentation = (
    fermentedOnly.reduce((a, b) => a + b.fermentation, 0) / fermentedOnly.length
  ).toFixed(1)

  return [
    {
      label: 'Batch Lolos Uji (Passed)',
      value: `${passedCount} Batch`,
      number: '01',
      description: 'Memenuhi standar mutu layak jual'
    },
    {
      label: 'Batch Tidak Lolos (Failed)',
      value: `${failedCount} Batch`,
      number: '02',
      description: 'Perlu pengeringan ulang / sortir'
    },
    {
      label: 'Rata-rata Kadar Air',
      value: `${avgMoisture}%`,
      number: '03',
      description: 'Standar ideal ekspor maks. 7.5%'
    },
    {
      label: 'Rata-rata Fermentasi',
      value: `${avgFermentation}%`,
      number: '04',
      description: 'Khusus batch kakao fermentasi'
    }
  ]
})

function applyPreset(preset) {
  periodPreset.value = preset
  if (preset === 'Harian') {
    startDate.value = '2026-11-30'
    endDate.value = '2026-11-30'
  } else if (preset === 'Mingguan') {
    startDate.value = '2026-11-24'
    endDate.value = '2026-11-30'
  } else if (preset === 'Bulanan') {
    startDate.value = '2026-11-01'
    endDate.value = '2026-11-30'
  }
}

function handlePrintReport() {
  window.print()
}

function handleExportCsv() {
  let headers = []
  let rows = []
  let filename = 'laporan-kakao.csv'

  if (activeReportTab.value === 'sales') {
    headers = ['Kode Produk', 'Nama Produk', 'Grade', 'Pesanan Selesai', 'Berat Terjual (kg)', 'Total Pendapatan']
    rows = salesReport.value.map((r) => [
      r.productCode,
      r.productName,
      r.grade,
      r.completedOrders,
      r.weightSold,
      r.revenue
    ])
    filename = `laporan-penjualan-${startDate.value}-sd-${endDate.value}.csv`
  } else if (activeReportTab.value === 'stock') {
    headers = ['Kode Batch', 'Nama Produk', 'Asal Daerah', 'Stok Awal (kg)', 'Masuk (kg)', 'Keluar (kg)', 'Sisa Akhir (kg)']
    rows = stockBatchReport.value.map((r) => [
      r.batchCode,
      r.productName,
      r.origin,
      r.initialStock,
      r.stockIn,
      r.stockOut,
      r.endingStock
    ])
    filename = `laporan-stok-batch-${startDate.value}-sd-${endDate.value}.csv`
  } else {
    headers = ['Kode Batch', 'Nama Produk', 'Tanggal Uji', 'Kadar Air (%)', 'Fermentasi (%)', 'Biji Cacat (%)', 'Hasil Uji']
    rows = qcReportList.value.map((r) => [
      r.batchCode,
      r.productName,
      r.testDate,
      r.moisture,
      r.fermentation,
      r.defects,
      r.status
    ])
    filename = `laporan-qc-${startDate.value}-sd-${endDate.value}.csv`
  }

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  notice.value = `File laporan "${filename}" berhasil diekspor.`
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
    active-menu="reports"
    page-title="Laporan"
    page-subtitle="Rekapitulasi Penjualan, Stok Batch & Quality Control"
  >
    <main class="admin-dashboard-page mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-9">

      <!-- NOTICE -->
      <div
        v-if="notice"
        class="mb-6 flex items-center justify-between gap-4 rounded-xl border border-[#e6d9cb] bg-[#f7f0e5] px-4 py-3 text-sm text-[#715645] print:hidden"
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

      <!-- HEADER & TOMBOL CETAK / EKSPOR (PDF Halaman 14) -->
      <section class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
            REKAPITULASI & EVALUASI
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Laporan Operasional Kakao
          </h1>
          <p class="mt-1.5 max-w-2xl text-xs leading-5 text-[#756356]">
            Periode laporan: <strong class="text-[#3b2416]">{{ startDate }}</strong> s/d <strong class="text-[#3b2416]">{{ endDate }}</strong> ({{ periodPreset }}).
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            class="rounded-xl border border-[#d6c5b3] bg-[#fffdf9] px-4 py-2.5 text-xs font-semibold text-[#3b2416] transition hover:border-[#3b2416] hover:bg-[#f5f1e8]"
            @click="handleExportCsv"
          >
            Ekspor CSV
          </button>

          <button
            type="button"
            class="rounded-xl bg-[#3b2416] px-5 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422]"
            @click="handlePrintReport"
          >
            Cetak / Simpan PDF
          </button>
        </div>
      </section>

      <!-- FILTER PERIODE LAPORAN (Sesuai PDF Halaman 14) -->
      <section class="mb-8 rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 print:hidden">
        <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div class="flex flex-wrap items-center gap-2">
            <span class="mr-1 text-xs font-semibold text-[#756356]">Rentang Periode:</span>
            <button
              v-for="preset in ['Harian', 'Mingguan', 'Bulanan', 'Kustom']"
              :key="preset"
              type="button"
              class="rounded-lg px-3.5 py-2 text-xs font-semibold transition"
              :class="
                periodPreset === preset
                  ? 'bg-[#627447] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="applyPreset(preset)"
            >
              {{ preset }}
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 text-xs">
            <label class="flex items-center gap-2 text-[#756356]">
              <span>Dari:</span>
              <input
                v-model="startDate"
                type="date"
                class="rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
                @change="periodPreset = 'Kustom'"
              />
            </label>

            <label class="flex items-center gap-2 text-[#756356]">
              <span>Sampai:</span>
              <input
                v-model="endDate"
                type="date"
                class="rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
                @change="periodPreset = 'Kustom'"
              />
            </label>
          </div>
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

      <!-- REPORT TABS & TABLES (Sesuai PDF Halaman 14) -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-5 sm:p-6">

        <!-- TAB SWITCHER -->
        <div class="mb-6 flex flex-wrap gap-2 border-b border-[#e6d9cb] pb-4 print:hidden">
          <button
            type="button"
            class="rounded-lg px-4 py-2 text-xs font-semibold transition"
            :class="
              activeReportTab === 'sales'
                ? 'bg-[#3b2416] text-[#fffdf9]'
                : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
            "
            @click="activeReportTab = 'sales'"
          >
            1. Laporan Penjualan
          </button>

          <button
            type="button"
            class="rounded-lg px-4 py-2 text-xs font-semibold transition"
            :class="
              activeReportTab === 'stock'
                ? 'bg-[#3b2416] text-[#fffdf9]'
                : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
            "
            @click="activeReportTab = 'stock'"
          >
            2. Laporan Stok & Batch
          </button>

          <button
            type="button"
            class="rounded-lg px-4 py-2 text-xs font-semibold transition"
            :class="
              activeReportTab === 'qc'
                ? 'bg-[#3b2416] text-[#fffdf9]'
                : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
            "
            @click="activeReportTab = 'qc'"
          >
            3. Laporan Quality Control
          </button>
        </div>

        <!-- TAB 1: LAPORAN PENJUALAN -->
        <div v-if="activeReportTab === 'sales'" class="overflow-x-auto">
          <table class="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Kode Produk</th>
                <th class="px-3 py-4 font-semibold">Nama Produk</th>
                <th class="px-3 py-4 font-semibold">Grade</th>
                <th class="px-3 py-4 font-semibold">Pesanan Selesai</th>
                <th class="px-3 py-4 font-semibold">Berat Terjual (kg)</th>
                <th class="px-3 py-4 font-semibold">Harga / kg</th>
                <th class="px-3 py-4 text-right font-semibold">Total Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in salesReport"
                :key="row.productCode"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-mono text-xs text-[#756356]">
                  {{ row.productCode }}
                </td>
                <td class="px-3 py-4 font-semibold text-[#3b2416]">
                  {{ row.productName }}
                </td>
                <td class="whitespace-nowrap px-3 py-4">
                  <span class="rounded-full bg-[#e9eedf] px-3 py-1 text-[11px] font-medium text-[#627447]">
                    {{ row.grade }}
                  </span>
                </td>
                <td class="whitespace-nowrap px-3 py-4 text-[#756356]">
                  {{ row.completedOrders }} pesanan
                </td>
                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ row.weightSold }} kg
                </td>
                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ formatRupiah(row.pricePerKg) }}
                </td>
                <td class="whitespace-nowrap px-3 py-4 text-right font-semibold text-[#627447]">
                  {{ formatRupiah(row.revenue) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- TAB 2: LAPORAN STOK & BATCH -->
        <div v-else-if="activeReportTab === 'stock'" class="overflow-x-auto">
          <table class="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Kode Batch</th>
                <th class="px-3 py-4 font-semibold">Nama Produk</th>
                <th class="px-3 py-4 font-semibold">Asal Daerah</th>
                <th class="px-3 py-4 font-semibold">Stok Awal</th>
                <th class="px-3 py-4 font-semibold">Stok Masuk</th>
                <th class="px-3 py-4 font-semibold">Stok Keluar</th>
                <th class="px-3 py-4 text-right font-semibold">Sisa Akhir</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in stockBatchReport"
                :key="row.batchCode"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ row.batchCode }}
                </td>
                <td class="px-3 py-4 text-[#3b2416]">
                  {{ row.productName }}
                </td>
                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ row.origin }}
                </td>
                <td class="whitespace-nowrap px-3 py-4 text-[#756356]">
                  {{ row.initialStock }} kg
                </td>
                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#627447]">
                  +{{ row.stockIn }} kg
                </td>
                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#a16038]">
                  -{{ row.stockOut }} kg
                </td>
                <td class="whitespace-nowrap px-3 py-4 text-right font-semibold text-[#3b2416]">
                  {{ row.endingStock }} kg
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- TAB 3: LAPORAN QUALITY CONTROL -->
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Kode Batch</th>
                <th class="px-3 py-4 font-semibold">Nama Produk</th>
                <th class="px-3 py-4 font-semibold">Tanggal Uji</th>
                <th class="px-3 py-4 font-semibold">Kadar Air (%)</th>
                <th class="px-3 py-4 font-semibold">Tingkat Fermentasi (%)</th>
                <th class="px-3 py-4 font-semibold">Biji Cacat (%)</th>
                <th class="px-3 py-4 font-semibold">Hasil Uji</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in qcReportList"
                :key="row.batchCode"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ row.batchCode }}
                </td>
                <td class="px-3 py-4 text-[#3b2416]">
                  {{ row.productName }}
                </td>
                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ row.testDate }}
                </td>
                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ row.moisture }}%
                </td>
                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ row.fermentation }}%
                </td>
                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ row.defects }}%
                </td>
                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="
                      row.status === 'Lolos Uji'
                        ? 'bg-[#e9eedf] text-[#627447]'
                        : 'bg-[#f5d5d0] text-[#9e3c2f]'
                    "
                  >
                    {{ row.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356] print:hidden">
        - Seluruh angka pada halaman laporan ini masih merupakan data simulasi frontend sebelum terhubung ke endpoint laporan pada API Laravel.
      </p>
    </main>
  </AdminLayout>
</template>