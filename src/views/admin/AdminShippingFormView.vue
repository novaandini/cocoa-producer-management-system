<script setup>
import { onMounted, ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

const STORAGE_KEY = 'kakao_admin_shipments_v1'

const shipmentStatuses = [
  'Menunggu Dikemas',
  'Dikemas',
  'Dikirim',
  'Dalam Perjalanan',
  'Terkirim',
  'Gagal / Retur'
]

const shipments = ref([])
const selectedOrderNumber = ref('')
const notice = ref('')

// Form Input & Update Pengiriman (sesuai PDF halaman 14)
const form = ref({
  courier: '',
  trackingNumber: '',
  estimatedArrival: '',
  status: 'Dikirim',
  notes: ''
})

const currentOrderInfo = ref(null)

function loadShipments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    shipments.value = Array.isArray(parsed) ? parsed : []
  } catch {
    shipments.value = []
  }
}

function populateForm(orderNum) {
  const found = shipments.value.find((s) => s.orderNumber === orderNum)
  if (!found) return

  currentOrderInfo.value = found
  selectedOrderNumber.value = found.orderNumber
  form.value = {
    courier: found.courier || '',
    trackingNumber: found.trackingNumber || '',
    estimatedArrival: found.estimatedArrival || '',
    status: found.status || 'Dikirim',
    notes: found.notes || ''
  }
}

onMounted(() => {
  loadShipments()
  const params = new URLSearchParams(window.location.search)
  const orderFromQuery = params.get('order')

  if (orderFromQuery && shipments.value.some((s) => s.orderNumber === orderFromQuery)) {
    populateForm(orderFromQuery)
  } else if (shipments.value.length > 0) {
    populateForm(shipments.value[0].orderNumber)
  }
})

function handleOrderChange() {
  populateForm(selectedOrderNumber.value)
}

function saveShipping() {
  const idx = shipments.value.findIndex(
    (s) => s.orderNumber === selectedOrderNumber.value
  )
  if (idx === -1) return

  shipments.value[idx] = {
    ...shipments.value[idx],
    courier: form.value.courier.trim(),
    trackingNumber: form.value.trackingNumber.trim(),
    estimatedArrival: form.value.estimatedArrival,
    status: form.value.status,
    notes: form.value.notes.trim()
  }

  currentOrderInfo.value = shipments.value[idx]

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shipments.value))
  } catch {
    // Abaikan jika localStorage penuh
  }

  notice.value = `Data pengiriman untuk pesanan ${selectedOrderNumber.value} berhasil disimpan.`
}
</script>

<template>
  <AdminLayout
    active-menu="shipping"
    page-title="Atur Pengiriman"
    page-subtitle="Input Ekspedisi, Nomor Resi & Status Distribusi"
  >
    <main class="admin-dashboard-page mx-auto max-w-4xl px-4 py-7 sm:px-8 sm:py-9">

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

      <!-- HEADER -->
      <section class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
            FORMULIR LOGISTIK
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            Input & Update Pengiriman
          </h1>
          <p class="mt-1.5 text-xs leading-5 text-[#756356]">
            Lengkapi informasi ekspedisi, nomor resi, dan estimasi waktu tiba agar pembeli dapat melacak paketnya.
          </p>
        </div>

        <a
          href="/admin/shipping"
          class="text-sm font-medium text-[#627447] transition hover:text-[#3b2416]"
        >
          ← Kembali ke Daftar Pengiriman
        </a>
      </section>

      <!-- RINGKASAN TUJUAN PESANAN -->
      <section
        v-if="currentOrderInfo"
        class="mb-6 rounded-xl border border-[#eadfd5] bg-[#faf8f1] p-5"
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p class="text-[10px] font-semibold uppercase tracking-wider text-[#756356]">
              Penerima Paket
            </p>
            <p class="mt-1 text-sm font-semibold text-[#3b2416]">
              {{ currentOrderInfo.customerName }}
            </p>
            <p v-if="currentOrderInfo.companyName" class="text-xs text-[#627447]">
              {{ currentOrderInfo.companyName }}
            </p>
          </div>

          <div>
            <p class="text-[10px] font-semibold uppercase tracking-wider text-[#756356]">
              Alamat Tujuan Pengiriman
            </p>
            <p class="mt-1 text-xs leading-5 text-[#3b2416]">
              {{ currentOrderInfo.destinationAddress }}
            </p>
          </div>
        </div>
      </section>

      <!-- FORM PENGIRIMAN (Sesuai PDF Halaman 14) -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-6 sm:p-8">
        <form class="space-y-5" @submit.prevent="saveShipping">
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Nomor Pesanan *
              </label>
              <select
                v-model="selectedOrderNumber"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
                @change="handleOrderChange"
              >
                <option
                  v-for="item in shipments"
                  :key="item.orderNumber"
                  :value="item.orderNumber"
                >
                  {{ item.orderNumber }} — {{ item.customerName }}
                </option>
              </select>
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Status Pengiriman *
              </label>
              <select
                v-model="form.status"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              >
                <option
                  v-for="st in shipmentStatuses"
                  :key="st"
                  :value="st"
                >
                  {{ st }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Nama Ekspedisi / Kurir *
              </label>
              <input
                v-model="form.courier"
                type="text"
                required
                placeholder="Contoh: JNE Trucking, J&T Cargo, Armada Internal"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Nomor Resi / Surat Jalan *
              </label>
              <input
                v-model="form.trackingNumber"
                type="text"
                required
                placeholder="Contoh: JTR9981204412"
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 font-mono text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Estimasi Tanggal Tiba *
            </label>
            <input
              v-model="form.estimatedArrival"
              type="date"
              required
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none sm:w-64"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
              Catatan Pengiriman
            </label>
            <textarea
              v-model="form.notes"
              rows="3"
              placeholder="Catatan tambahan terkait kemasan karung, jadwal pickup kurir, atau instruksi pengantaran..."
              class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-3 border-t border-[#ede4d5] pt-5">
            <a
              href="/admin/shipping"
              class="rounded-xl border border-[#e6d9cb] px-5 py-2.5 text-xs font-semibold text-[#756356] transition hover:bg-[#f5f1e8]"
            >
              Batal
            </a>
            <button
              type="submit"
              class="rounded-xl bg-[#3b2416] px-6 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422]"
            >
              Simpan Data Pengiriman
            </button>
          </div>
        </form>
      </section>
    </main>
  </AdminLayout>
</template>