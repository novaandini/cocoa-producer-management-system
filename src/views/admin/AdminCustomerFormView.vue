<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

const STORAGE_KEY = 'kakao_admin_customers_v2'
const params = new URLSearchParams(window.location.search)
const customerId = params.get('id')

const isEditMode = computed(() => Boolean(customerId))
const pageTitle = computed(() =>
  isEditMode.value ? 'Edit Data Pembeli & Akun' : 'Tambah Pembeli & Akun Baru'
)

const form = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  role: 'Customer',
  companyName: '',
  npwp: '',
  partnerPublishAllowed: false,
  isActive: true
})

const initialForm = ref(null)
const existingRecord = ref(null)
const message = ref('')
const error = ref('')
const saving = ref(false)

function getStoredCustomers() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return []
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed)) {
    throw new Error('Format data pembeli di browser tidak sesuai.')
  }
  return parsed
}

onMounted(() => {
  if (!isEditMode.value) return

  try {
    const found = getStoredCustomers().find((item) => String(item.id) === customerId)
    if (!found) {
      error.value = 'Data pembeli yang ingin diedit tidak ditemukan. Silakan kembali ke daftar.'
      return
    }

    existingRecord.value = found
    form.name = found.name ?? ''
    form.email = found.email ?? ''
    form.phone = found.phone ?? ''
    form.address = found.address ?? ''
    form.role = found.role ?? 'Customer'
    form.companyName = found.companyName ?? ''
    form.npwp = found.npwp === '-' ? '' : (found.npwp ?? '')
    form.partnerPublishAllowed = Boolean(found.partnerPublishAllowed)
    form.isActive = found.isActive !== undefined ? Boolean(found.isActive) : true

    initialForm.value = { ...form }
  } catch {
    error.value = 'Gagal membaca data pembeli dari penyimpanan browser.'
  }
})

function resetForm() {
  const original = initialForm.value ?? {
    name: '',
    email: '',
    phone: '',
    address: '',
    role: 'Customer',
    companyName: '',
    npwp: '',
    partnerPublishAllowed: false,
    isActive: true
  }

  Object.assign(form, original)
  message.value = ''
  if (!isEditMode.value || existingRecord.value) {
    error.value = ''
  }
}

function saveCustomer() {
  if (saving.value) return

  error.value = ''
  message.value = ''

  const name = form.name.trim()
  const email = form.email.trim().toLowerCase()
  const phone = form.phone.trim()
  const address = form.address.trim()
  const companyName = form.companyName.trim()
  const npwp = form.npwp.trim()

  if (!name || !email || !phone || !address) {
    error.value = 'Nama lengkap, email, nomor telepon/WhatsApp, dan alamat wajib diisi.'
    return
  }

  if (isEditMode.value && !existingRecord.value) {
    error.value = 'Data pembeli yang ingin diedit tidak ditemukan.'
    return
  }

  saving.value = true

  try {
    const list = getStoredCustomers()

    const duplicated = list.find(
      (item) =>
        String(item.id) !== customerId &&
        String(item.email ?? '').toLowerCase() === email
    )

    if (duplicated) {
      throw new Error('Alamat email sudah terdaftar pada akun pembeli lain.')
    }

    const payload = {
      name,
      email,
      phone,
      address,
      role: form.role,
      companyName,
      npwp: npwp || '-',
      partnerPublishAllowed: companyName ? Boolean(form.partnerPublishAllowed) : false,
      isActive: Boolean(form.isActive)
    }

    if (isEditMode.value) {
      const index = list.findIndex((item) => String(item.id) === customerId)
      if (index === -1) {
        throw new Error('Data tidak ditemukan. Mungkin sudah dihapus.')
      }
      list[index] = {
        ...list[index],
        ...payload
      }
    } else {
      list.unshift({
        id: Date.now(),
        ...payload,
        totalOrders: 0,
        totalSpent: 0,
        orderHistory: []
      })
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    window.location.href = '/admin/customers'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Data gagal disimpan.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AdminLayout
    active-menu="customers"
    :page-title="pageTitle"
    page-subtitle="Formulir Manajemen Pembeli & Akun"
  >
    <main class="admin-dashboard-page mx-auto max-w-4xl px-4 py-7 sm:px-8 sm:py-9">

      <!-- HEADER -->
      <section class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#627447]">
            ADMIN › DATA PEMBELI
          </p>
          <h1 class="font-serif text-3xl text-[#3b2416]">
            {{ pageTitle }}
          </h1>
          <p class="mt-1.5 text-xs leading-5 text-[#756356]">
            Lengkapi data akun pembeli individu maupun badan usaha/perusahaan beserta informasi kontak dan izin publikasi mitra.
          </p>
        </div>

        <a
          href="/admin/customers"
          class="text-sm font-medium text-[#627447] transition hover:text-[#3b2416]"
        >
          ← Kembali ke Daftar Pembeli
        </a>
      </section>

      <!-- DEMO NOTICE -->
      <div class="mb-6 rounded-xl border border-[#e6d9cb] bg-[#f7f0e5] px-4 py-3 text-xs leading-5 text-[#715645]">
        Mode simulasi frontend: perubahan data akun pembeli disimpan sementara di browser sebelum terhubung ke API Laravel.
      </div>

      <!-- ERROR MESSAGE -->
      <div
        v-if="error"
        class="mb-6 rounded-xl border border-[#e5b5ae] bg-[#f5d5d0] px-4 py-3 text-xs font-medium text-[#9e3c2f]"
        role="alert"
      >
        {{ error }}
      </div>

      <!-- SUCCESS MESSAGE -->
      <div
        v-if="message"
        class="mb-6 rounded-xl border border-[#c5d4ac] bg-[#e9eedf] px-4 py-3 text-xs font-medium text-[#627447]"
        role="status"
      >
        {{ message }}
      </div>

      <!-- FORM CARD -->
      <section class="rounded-xl border border-[#e6d9cb] bg-[#fffdf9] p-6 sm:p-8">
        <form
          id="customerForm"
          class="space-y-6"
          @submit.prevent="saveCustomer"
          @reset.prevent="resetForm"
        >
          <!-- BAGIAN 1: DATA AKUN & KONTAK UTAMA -->
          <div>
            <h2 class="mb-4 border-b border-[#ede4d5] pb-2.5 font-serif text-xl text-[#3b2416]">
              1. Data Pribadi / PIC & Akun
            </h2>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label for="name" class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                  Nama Lengkap / PIC <span class="text-[#a16038]">*</span>
                </label>
                <input
                  id="name"
                  v-model.trim="form.name"
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none"
                />
              </div>

              <div>
                <label for="email" class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                  Alamat Email <span class="text-[#a16038]">*</span>
                </label>
                <input
                  id="email"
                  v-model.trim="form.email"
                  type="email"
                  required
                  placeholder="contoh@perusahaan.co.id"
                  class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none"
                />
              </div>

              <div>
                <label for="phone" class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                  Nomor Telepon / WhatsApp <span class="text-[#a16038]">*</span>
                </label>
                <input
                  id="phone"
                  v-model.trim="form.phone"
                  type="tel"
                  required
                  placeholder="Contoh: 0812-3456-7890"
                  class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none"
                />
              </div>

              <div>
                <label for="role" class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                  Peran Pengguna (Role) <span class="text-[#a16038]">*</span>
                </label>
                <select
                  id="role"
                  v-model="form.role"
                  class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] focus:border-[#627447] focus:outline-none"
                >
                  <option value="Customer">Customer (Pembeli)</option>
                  <option value="Admin">Admin Kakao</option>
                </select>
              </div>
            </div>

            <div class="mt-5">
              <label for="address" class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                Alamat Lengkap (Rumah / Gudang / Kantor) <span class="text-[#a16038]">*</span>
              </label>
              <textarea
                id="address"
                v-model.trim="form.address"
                rows="3"
                required
                placeholder="Masukkan alamat lengkap pengiriman beserta kota dan kode pos..."
                class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none"
              ></textarea>
            </div>
          </div>

          <!-- BAGIAN 2: INFORMASI PERUSAHAAN & PUBLIKASI MITRA -->
          <div>
            <h2 class="mb-4 border-b border-[#ede4d5] pb-2.5 font-serif text-xl text-[#3b2416]">
              2. Informasi Perusahaan & Status Akses (Opsional)
            </h2>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label for="companyName" class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                  Nama Perusahaan / Badan Usaha
                </label>
                <input
                  id="companyName"
                  v-model.trim="form.companyName"
                  type="text"
                  placeholder="Kosongkan jika pembeli individu"
                  class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none"
                />
              </div>

              <div>
                <label for="npwp" class="mb-1.5 block text-xs font-semibold text-[#3b2416]">
                  Nomor NPWP
                </label>
                <input
                  id="npwp"
                  v-model.trim="form.npwp"
                  type="text"
                  placeholder="Contoh: 01.234.567.8-901.000"
                  class="w-full rounded-lg border border-[#e6d9cb] bg-[#faf8f1] px-3.5 py-2.5 font-mono text-xs text-[#3b2416] placeholder-[#9a887a] focus:border-[#627447] focus:outline-none"
                />
              </div>
            </div>

            <div class="mt-5 space-y-3 rounded-xl border border-[#eadfd5] bg-[#faf8f1] p-4">
              <label class="flex items-start gap-3 text-xs text-[#3b2416]">
                <input
                  v-model="form.partnerPublishAllowed"
                  type="checkbox"
                  :disabled="!form.companyName"
                  class="mt-0.5 h-4 w-4 rounded border-[#c9b49c] accent-[#627447]"
                />
                <span>
                  <strong>Izin Publikasi Daftar Mitra:</strong> Tampilkan nama perusahaan ini pada bagian daftar mitra pembeli di halaman beranda publik.
                  <span v-if="!form.companyName" class="block text-[11px] text-[#8a786a]">
                    (Isi Nama Perusahaan terlebih dahulu untuk mengaktifkan opsi ini)
                  </span>
                </span>
              </label>

              <label class="flex items-center gap-3 text-xs text-[#3b2416]">
                <input
                  v-model="form.isActive"
                  type="checkbox"
                  class="h-4 w-4 rounded border-[#c9b49c] accent-[#627447]"
                />
                <span>
                  <strong>Status Akun Aktif:</strong> Izinkan akun ini untuk masuk (login) ke dalam sistem.
                </span>
              </label>
            </div>
          </div>

          <!-- BUTTONS -->
          <div class="flex flex-col-reverse gap-3 border-t border-[#ede4d5] pt-5 sm:flex-row sm:justify-end">
            <button
              type="reset"
              class="rounded-xl border border-[#e6d9cb] px-5 py-2.5 text-xs font-semibold text-[#756356] transition hover:bg-[#f5f1e8]"
            >
              Reset Form
            </button>

            <button
              type="submit"
              :disabled="saving || (isEditMode && !existingRecord)"
              class="rounded-xl bg-[#3b2416] px-6 py-2.5 text-xs font-semibold text-[#fffdf9] transition hover:bg-[#523422] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {{ saving ? 'Menyimpan...' : 'Simpan Data Pembeli' }}
            </button>
          </div>
        </form>
      </section>
    </main>
  </AdminLayout>
</template>