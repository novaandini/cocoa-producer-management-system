<script setup>
import { ref, computed } from 'vue'
import AdminLayout from './AdminLayout.vue'

const notice = ref('')
const searchQuery = ref('')
const filterStatus = ref('Semua') // Semua | Menunggu Uji | Lolos Uji | Tidak Lolos

// Data Inspeksi Batch (sesuai PDF halaman 12-13)
const qcRecords = ref([
  {
    id: 1,
    batchCode: 'BTH-2026-001',
    productName: 'Cocoa Bean A',
    testDate: '2026-10-21',
    moistureContent: 6.5,
    fermentationLevel: 88,
    defectBeans: 1.8,
    result: 'Lolos Uji',
    inspector: 'Indah (Admin QC)',
    labNotes: 'Kadar air ideal (<7%), aroma fermentasi optimal, memenuhi standar Grade A.'
  },
  {
    id: 2,
    batchCode: 'BTH-2026-002',
    productName: 'Cocoa Bean B',
    testDate: '2026-11-03',
    moistureContent: 6.8,
    fermentationLevel: 76,
    defectBeans: 3.2,
    result: 'Lolos Uji',
    inspector: 'Indah (Admin QC)',
    labNotes: 'Lolos standar Grade B, tingkat slaty dalam batas toleransi.'
  },
  {
    id: 3,
    batchCode: 'BTH-2026-003',
    productName: 'Cocoa Bean C',
    testDate: '2026-11-16',
    moistureContent: 7.1,
    fermentationLevel: 0,
    defectBeans: 4.5,
    result: 'Lolos Uji',
    inspector: 'Indah (Admin QC)',
    labNotes: 'Biji non-fermentasi kering matahari, memenuhi kriteria Grade C.'
  },
  {
    id: 4,
    batchCode: 'BTH-2026-004',
    productName: 'Cocoa Bean A',
    testDate: '',
    moistureContent: null,
    fermentationLevel: null,
    defectBeans: null,
    result: 'Menunggu Uji',
    inspector: '-',
    labNotes: 'Sampel batch baru dari Negara menunggu pengujian kadar air & cut-test.'
  },
  {
    id: 5,
    batchCode: 'BTH-2026-005',
    productName: 'Cocoa Bean A',
    testDate: '2026-11-24',
    moistureContent: 9.4,
    fermentationLevel: 62,
    defectBeans: 7.8,
    result: 'Tidak Lolos',
    inspector: 'Indah (Admin QC)',
    labNotes: 'Kadar air melebihi batas maksimal 7.5% dan ditemukan biji berjamur. Perlu pengeringan ulang.'
  }
])

// Ringkasan Statistik QC
const summaryCards = computed(() => {
  const total = qcRecords.value.length
  const pending = qcRecords.value.filter(r => r.result === 'Menunggu Uji').length
  const passed = qcRecords.value.filter(r => r.result === 'Lolos Uji').length
  const failed = qcRecords.value.filter(r => r.result === 'Tidak Lolos').length

  return [
    {
      label: 'Total Inspeksi Batch',
      value: total.toString(),
      number: '01',
      description: 'Seluruh batch yang terdaftar uji lab'
    },
    {
      label: 'Menunggu Uji (Pending)',
      value: pending.toString(),
      number: '02',
      description: 'Batch baru belum memiliki hasil lab'
    },
    {
      label: 'Lolos Uji (Passed)',
      value: passed.toString(),
      number: '03',
      description: 'Memenuhi standar mutu & siap jual'
    },
    {
      label: 'Tidak Lolos (Failed)',
      value: failed.toString(),
      number: '04',
      description: 'Perlu sortir ulang atau pengeringan'
    }
  ]
})

// Filter & Pencarian
const filteredRecords = computed(() => {
  return qcRecords.value.filter((item) => {
    const matchesSearch =
      item.batchCode.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      item.productName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      item.inspector.toLowerCase().includes(searchQuery.value.toLowerCase())

    const matchesStatus =
      filterStatus.value === 'Semua' || item.result === filterStatus.value

    return matchesSearch && matchesStatus
  })
})

// ==========================================
// MODAL: INPUT / EDIT HASIL QC
// ==========================================
const showQcModal = ref(false)
const qcForm = ref({
  selectedBatchCode: '',
  testDate: '',
  moistureContent: '',
  fermentationLevel: '',
  defectBeans: '',
  result: 'Lolos Uji',
  labNotes: ''
})

// Buka modal dari tombol header (pilih batch dari dropdown) atau dari baris tabel tertentu
function openQcModal(record = null) {
  const target = record || qcRecords.value.find(r => r.result === 'Menunggu Uji') || qcRecords.value[0]

  qcForm.value = {
    selectedBatchCode: target.batchCode,
    testDate: target.testDate || '2026-11-30',
    moistureContent: target.moistureContent ?? '',
    fermentationLevel: target.fermentationLevel ?? '',
    defectBeans: target.defectBeans ?? '',
    result: target.result === 'Menunggu Uji' ? 'Lolos Uji' : target.result,
    labNotes: target.labNotes || ''
  }
  showQcModal.value = true
}

// Saat user mengganti pilihan batch di dalam dropdown modal
function handleBatchChange() {
  const found = qcRecords.value.find(r => r.batchCode === qcForm.value.selectedBatchCode)
  if (found) {
    qcForm.value.testDate = found.testDate || '2026-11-30'
    qcForm.value.moistureContent = found.moistureContent ?? ''
    qcForm.value.fermentationLevel = found.fermentationLevel ?? ''
    qcForm.value.defectBeans = found.defectBeans ?? ''
    qcForm.value.result = found.result === 'Menunggu Uji' ? 'Lolos Uji' : found.result
    qcForm.value.labNotes = found.labNotes || ''
  }
}

function submitQcForm() {
  const index = qcRecords.value.findIndex(r => r.batchCode === qcForm.value.selectedBatchCode)
  if (index === -1) return

  const isPending = qcForm.value.result === 'Menunggu Uji'

  qcRecords.value[index] = {
    ...qcRecords.value[index],
    testDate: isPending ? '' : (qcForm.value.testDate || '2026-11-30'),
    moistureContent: isPending || qcForm.value.moistureContent === '' ? null : Number(qcForm.value.moistureContent),
    fermentationLevel: isPending || qcForm.value.fermentationLevel === '' ? null : Number(qcForm.value.fermentationLevel),
    defectBeans: isPending || qcForm.value.defectBeans === '' ? null : Number(qcForm.value.defectBeans),
    result: qcForm.value.result,
    inspector: isPending ? '-' : 'Indah (Admin QC)',
    labNotes: qcForm.value.labNotes || '-'
  }

  showQcModal.value = false
  notice.value = `Hasil Quality Control untuk batch ${qcForm.value.selectedBatchCode} berhasil disimpan (${qcForm.value.result}).`
}

function formatDate(dateStr) {
  if (!dateStr) return 'Belum diuji'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<template>
  <AdminLayout
    active-menu="qc"
    page-title="Quality Control"
    page-subtitle="Inspeksi Standar Mutu & Uji Laboratorium Batch Kakao"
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
            JAMINAN MUTU PRODUK
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Manajemen Quality Control (QC)
          </h1>
          <p class="mt-1.5 max-w-2xl text-xs leading-5 text-[#756356]">
            Catat dan pantau hasil pengujian kadar air, tingkat fermentasi, serta persentase biji cacat untuk memastikan transparansi mutu setiap batch.
          </p>
        </div>

        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-xl bg-[#3b2416] px-5 py-3 text-xs font-semibold tracking-wide text-[#fffdf9] transition hover:bg-[#523422]"
          @click="openQcModal()"
        >
          <span class="text-base leading-none">+</span>
          Input Hasil QC
        </button>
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
            :class="
              index === 2
                ? 'text-[#627447]'
                : index === 3 && Number(item.value) > 0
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

        <!-- FILTER TABS & SEARCH (Sesuai PDF Halaman 12: Semua, Menunggu Uji, Lolos Uji, Tidak Lolos) -->
        <div class="mb-6 flex flex-col justify-between gap-4 border-b border-[#e6d9cb] pb-4 lg:flex-row lg:items-center">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="tab in ['Semua', 'Menunggu Uji', 'Lolos Uji', 'Tidak Lolos']"
              :key="tab"
              type="button"
              class="rounded-lg px-4 py-2 text-xs font-semibold transition"
              :class="
                filterStatus === tab
                  ? 'bg-[#3b2416] text-[#fffdf9]'
                  : 'bg-[#f5f1e8] text-[#715645] hover:bg-[#ebe3d3]'
              "
              @click="filterStatus = tab"
            >
              {{ tab }}
            </button>
          </div>

          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari kode batch, produk, petugas..."
            class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none lg:w-64"
          />
        </div>

        <!-- TABEL INSPEKSI BATCH (Sesuai PDF Halaman 12-13) -->
        <div class="overflow-x-auto">
          <table class="w-full min-w-[940px] text-left text-sm">
            <thead>
              <tr class="border-y border-[#e6d9cb] text-[10px] uppercase tracking-wider text-[#756356]">
                <th class="px-3 py-4 font-semibold">Kode Batch</th>
                <th class="px-3 py-4 font-semibold">Nama Produk</th>
                <th class="px-3 py-4 font-semibold">Tanggal Uji</th>
                <th class="px-3 py-4 font-semibold">Kadar Air (%)</th>
                <th class="px-3 py-4 font-semibold">Fermentasi (%)</th>
                <th class="px-3 py-4 font-semibold">Biji Cacat (%)</th>
                <th class="px-3 py-4 font-semibold">Hasil Uji</th>
                <th class="px-3 py-4 font-semibold">Petugas</th>
                <th class="px-3 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="item in filteredRecords"
                :key="item.id"
                class="border-b border-[#ede4d5] transition hover:bg-[#faf8f1]"
              >
                <td class="whitespace-nowrap px-3 py-4 font-semibold text-[#3b2416]">
                  {{ item.batchCode }}
                </td>

                <td class="px-3 py-4 text-[#3b2416]">
                  {{ item.productName }}
                  <p v-if="item.labNotes" class="mt-0.5 max-w-[210px] truncate text-[11px] text-[#9a887a]" :title="item.labNotes">
                    {{ item.labNotes }}
                  </p>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ formatDate(item.testDate) }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ item.moistureContent !== null ? `${item.moistureContent}%` : '-' }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ item.fermentationLevel !== null ? `${item.fermentationLevel}%` : '-' }}
                </td>

                <td class="whitespace-nowrap px-3 py-4 font-medium text-[#3b2416]">
                  {{ item.defectBeans !== null ? `${item.defectBeans}%` : '-' }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <span
                    class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium"
                    :class="{
                      'bg-[#e9eedf] text-[#627447]': item.result === 'Lolos Uji',
                      'bg-[#f1d59f]/40 text-[#80602e]': item.result === 'Menunggu Uji',
                      'bg-[#f5d5d0] text-[#9e3c2f]': item.result === 'Tidak Lolos'
                    }"
                  >
                    {{ item.result }}
                  </span>
                </td>

                <td class="whitespace-nowrap px-3 py-4 text-xs text-[#756356]">
                  {{ item.inspector }}
                </td>

                <td class="whitespace-nowrap px-3 py-4">
                  <button
                    type="button"
                    class="rounded-lg border border-[#d6c5b3] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#3b2416] transition hover:border-[#3b2416] hover:bg-[#f5f1e8]"
                    @click="openQcModal(item)"
                  >
                    Input / Edit Hasil QC
                  </button>
                </td>
              </tr>

              <tr v-if="filteredRecords.length === 0">
                <td colspan="9" class="px-3 py-8 text-center text-sm text-[#756356]">
                  Tidak ada data inspeksi batch yang sesuai dengan filter.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- DEMO NOTE -->
      <p class="mt-7 border-t border-[#e6d9cb] pt-4 text-[11px] leading-5 text-[#756356]">
        - Hasil uji kualitas yang berstatus "Lolos Uji" akan ditampilkan secara transparan pada halaman Detail Produk pembeli sebagai jaminan traceability batch.
      </p>
    </main>

    <!-- ========================================================== -->
    <!-- MODAL: FORM INPUT / EDIT HASIL QC (Sesuai PDF Halaman 13)  -->
    <!-- ========================================================== -->
    <div
      v-if="showQcModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#3b2416]/50 p-4 backdrop-blur-xs"
    >
      <div class="w-full max-w-lg rounded-2xl border border-[#e6d9cb] bg-[#fffdf9] p-6 shadow-xl">
        <div class="mb-5 flex items-start justify-between border-b border-[#ede4d5] pb-4">
          <div>
            <p class="text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
              LABORATORIUM MUTU
            </p>
            <h3 class="mt-1 font-serif text-2xl text-[#3b2416]">
              Input / Edit Hasil QC
            </h3>
          </div>
          <button
            type="button"
            class="text-2xl leading-none text-[#756356] hover:text-[#3b2416]"
            @click="showQcModal = false"
          >
            ×
          </button>
        </div>

        <form class="space-y-4" @submit.prevent="submitQcForm">
          <!-- Pilih Batch -->
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Pilih Batch *
              </label>
              <select
                v-model="qcForm.selectedBatchCode"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
                @change="handleBatchChange"
              >
                <option
                  v-for="rec in qcRecords"
                  :key="rec.batchCode"
                  :value="rec.batchCode"
                >
                  {{ rec.batchCode }} — {{ rec.productName }}
                </option>
              </select>
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Hasil Uji *
              </label>
              <select
                v-model="qcForm.result"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              >
                <option value="Lolos Uji">Lolos Uji (Passed)</option>
                <option value="Tidak Lolos">Tidak Lolos (Failed)</option>
                <option value="Menunggu Uji">Pending / Menunggu Uji</option>
              </select>
            </div>
          </div>

          <!-- Parameter Uji Lab -->
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Kadar Air (%) *
              </label>
              <input
                v-model="qcForm.moistureContent"
                type="number"
                step="0.1"
                min="0"
                max="100"
                :required="qcForm.result !== 'Menunggu Uji'"
                placeholder="Contoh: 6.5"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Fermentasi (%) *
              </label>
              <input
                v-model="qcForm.fermentationLevel"
                type="number"
                step="0.1"
                min="0"
                max="100"
                :required="qcForm.result !== 'Menunggu Uji'"
                placeholder="Contoh: 85"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Biji Cacat (%) *
              </label>
              <input
                v-model="qcForm.defectBeans"
                type="number"
                step="0.1"
                min="0"
                max="100"
                :required="qcForm.result !== 'Menunggu Uji'"
                placeholder="Contoh: 2.0"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Tanggal Pengujian
            </label>
            <input
              v-model="qcForm.testDate"
              type="date"
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Catatan Lab *
            </label>
            <textarea
              v-model="qcForm.labNotes"
              rows="3"
              required
              placeholder="Catatan hasil cut-test, aroma, kadar jamur, atau rekomendasi tindak lanjut..."
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            ></textarea>
          </div>

          <div class="flex justify-end gap-3 border-t border-[#ede4d5] pt-4">
            <button
              type="button"
              class="rounded-xl border border-[#e6d9cb] px-4 py-2.5 text-xs font-semibold text-[#756356] transition hover:bg-[#f5f1e8]"
              @click="showQcModal = false"
            >
              Batal
            </button>
            <button
              type="submit"
              class="rounded-xl bg-[#3b2416] px-5 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422]"
            >
              Simpan Hasil QC
            </button>
          </div>
        </form>
      </div>
    </div>
  </AdminLayout>
</template>