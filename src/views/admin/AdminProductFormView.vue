<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import AdminLayout from './AdminLayout.vue'

// Mode frontend sementara. Ubah ke false saat Laravel dan API sudah siap.
const USE_DEMO_DATA = true
const API_URL = 'http://127.0.0.1:8000/api/products'
const DEMO_STORAGE_KEY = 'kakao_demo_products'

const productId = new URLSearchParams(window.location.search).get('id')
const isEditMode = computed(() => Boolean(productId))
const heading = computed(() => isEditMode.value ? 'Edit Produk' : 'Tambah Produk')

const emptyProduct = () => ({
  product_code: '',
  product_name: '',
  product_type: '',
  grade: '',
  price_per_kg: '',
  description: '',
  is_active: '1'
})

const formData = reactive(emptyProduct())
const selectedImage = ref(null)
const selectedImagePreview = ref('')
const existingImageUrl = ref('')
const imageInput = ref(null)
const existingImageName = ref('')
const busy = ref(false)
const message = ref('')
const messageType = ref('')
const savedDemoId = ref(null)

const imageByCode = {
  A: '/kakao-home/cocoa-bean-a.jpg',
  B: '/kakao-home/cocoa-bean-b.jpg',
  C: '/kakao-home/cocoa-bean-c.jpg',
  D: '/kakao-home/cocoa-bean-d.jpg',
  E: '/kakao-home/cocoa-bean-e.jpg',
  F: '/kakao-home/cocoa-bean-f.png',
  G: '/kakao-home/cocoa-bean-g.jpg',
  H: '/kakao-home/cocoa-bean-h.jpg'
}

const imagePreview = computed(() =>
  selectedImagePreview.value || existingImageUrl.value
)

function showMessage(text, type = '') {
  message.value = text
  messageType.value = type
}

function readDemoProducts() {
  const raw = localStorage.getItem(DEMO_STORAGE_KEY)
  if (!raw) return []

  const data = JSON.parse(raw)
  return Array.isArray(data) ? data : []
}

function getProductImage(product) {
  if (product.image_url || product.image) {
    return product.image_url || product.image
  }

  const code = String(product.product_code || '').toUpperCase()
  const name = String(product.product_name || '').toUpperCase()
  const match = code.match(/[A-H]$/) || name.match(/\b[A-H]\b/)

  return match ? imageByCode[match[0]] : ''
}

function fillForm(product) {
  formData.product_code = product.product_code ?? ''
  formData.product_name = product.product_name ?? ''

  const type = String(product.product_type || '').toLowerCase()
  formData.product_type =
    type === 'fermentasi' ? 'fermented'
      : type === 'non-fermentasi' ? 'non_fermented'
        : type

  formData.grade = product.grade ?? ''
  formData.price_per_kg = product.price_per_kg ?? ''
  formData.description = product.description ?? ''
  formData.is_active =
    product.is_active === true || String(product.is_active) === '1'
      ? '1'
      : '0'

  existingImageName.value = product.image_name || ''
  existingImageUrl.value = getProductImage(product)
}

async function loadProduct(id) {
  busy.value = true

  try {
    let product

    if (USE_DEMO_DATA) {
      product = readDemoProducts().find(
        item => String(item.id) === String(id)
      )

      if (!product) {
        throw new Error(`Produk demo dengan ID ${id} belum ditemukan.`)
      }
    } else {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(id)}`,
        {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`
          }
        }
      )

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || 'Gagal mengambil data produk.')
      }

      product = result.data || result
    }

    fillForm(product)
  } catch (error) {
    showMessage(error.message || 'Gagal mengambil data produk.', 'error')
  } finally {
    busy.value = false
  }
}

function clearSelectedImage() {
  if (selectedImagePreview.value) {
    URL.revokeObjectURL(selectedImagePreview.value)
  }

  selectedImage.value = null
  selectedImagePreview.value = ''

  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

function handleImageChange(event) {
  const file = event.target.files?.[0] || null

  if (!file) return

  if (!file.type.startsWith('image/')) {
    event.target.value = ''
    clearSelectedImage()
    showMessage('Pilih file gambar dengan format yang valid.', 'error')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    event.target.value = ''
    clearSelectedImage()
    showMessage('Ukuran gambar maksimal 5 MB.', 'error')
    return
  }

  clearSelectedImage()
  selectedImage.value = file
  selectedImagePreview.value = URL.createObjectURL(file)

  if (messageType.value === 'error') {
    showMessage('')
  }
}

function validateForm() {
  if (!formData.product_code.trim()) {
    showMessage('Kode produk wajib diisi.', 'error')
    return false
  }

  if (!formData.product_name.trim()) {
    showMessage('Nama produk wajib diisi.', 'error')
    return false
  }

  if (!formData.product_type) {
    showMessage('Silakan pilih tipe pengolahan produk.', 'error')
    return false
  }

  if (!formData.grade) {
    showMessage('Silakan pilih grade produk.', 'error')
    return false
  }

  if (!formData.price_per_kg || Number(formData.price_per_kg) <= 0) {
    showMessage('Harga per KG harus lebih dari 0.', 'error')
    return false
  }

  if (!formData.description.trim()) {
    showMessage('Deskripsi produk wajib diisi.', 'error')
    return false
  }

  if (formData.is_active !== '1' && formData.is_active !== '0') {
    showMessage('Silakan pilih status produk.', 'error')
    return false
  }

  return true
}

function resetForm() {
  clearSelectedImage()
  Object.assign(formData, emptyProduct())

  existingImageName.value = ''
  existingImageUrl.value = ''
  savedDemoId.value = null
  showMessage('')

  if (isEditMode.value) {
    loadProduct(productId)
  }
}

function saveDemoProduct() {
  const products = readDemoProducts()
  const code = formData.product_code.trim()

  const duplicateCode = products.some(product =>
    String(product.product_code).toLowerCase() === code.toLowerCase() &&
    String(product.id) !== String(productId)
  )

  if (duplicateCode) {
    throw new Error('Kode produk sudah digunakan oleh produk lain.')
  }

  const existingIndex = isEditMode.value
    ? products.findIndex(product => String(product.id) === String(productId))
    : -1

  if (isEditMode.value && existingIndex === -1) {
    throw new Error('Produk yang akan diedit tidak ditemukan dalam data demo.')
  }

  const id = isEditMode.value ? productId : `demo-${Date.now()}`
  const previous = existingIndex >= 0 ? products[existingIndex] : {}

  const product = {
    ...previous,
    id,
    product_code: code,
    product_name: formData.product_name.trim(),
    product_type: formData.product_type,
    grade: formData.grade,
    price_per_kg: Number(formData.price_per_kg),
    description: formData.description.trim(),
    is_active: formData.is_active === '1' ? 1 : 0,
    image_name: selectedImage.value?.name || previous.image_name || null,
    updated_at: new Date().toISOString()
  }

  if (existingIndex >= 0) {
    products[existingIndex] = product
  } else {
    products.push(product)
  }

  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(products))

  return id
}

async function saveToLaravel() {
  const payload = new FormData()

  payload.append('product_code', formData.product_code.trim())
  payload.append('product_name', formData.product_name.trim())
  payload.append('product_type', formData.product_type)
  payload.append('grade', formData.grade)
  payload.append('price_per_kg', String(formData.price_per_kg))
  payload.append('description', formData.description.trim())
  payload.append('is_active', formData.is_active)

  if (selectedImage.value) {
    payload.append('image', selectedImage.value)
  }

  if (isEditMode.value) {
    payload.append('_method', 'PUT')
  }

  const url = isEditMode.value
    ? `${API_URL}/${encodeURIComponent(productId)}`
    : API_URL

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`
    },
    body: payload
  })

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    const details = result.errors
      ? Object.values(result.errors).flat().join(' ')
      : ''

    throw new Error(details || result.message || 'Operasi produk gagal.')
  }

  return result
}

async function submitForm() {
  if (busy.value || !validateForm()) return

  busy.value = true

  showMessage(
    isEditMode.value ? 'Memperbarui produk...' : 'Menambahkan produk...'
  )

  try {
    if (USE_DEMO_DATA) {
      savedDemoId.value = saveDemoProduct()

      showMessage(
        isEditMode.value
          ? 'Produk berhasil diperbarui pada data demo di browser.'
          : 'Produk berhasil ditambahkan ke data demo di browser.',
        'success'
      )
    } else {
      const result = await saveToLaravel()

      showMessage(
        result.message || (
          isEditMode.value
            ? 'Produk berhasil diperbarui.'
            : 'Produk berhasil ditambahkan.'
        ),
        'success'
      )
    }
  } catch (error) {
    showMessage(error.message || 'Gagal menyimpan produk.', 'error')
  } finally {
    busy.value = false
  }
}

onMounted(() => {
  if (isEditMode.value) {
    loadProduct(productId)
  }
})

onBeforeUnmount(() => {
  if (selectedImagePreview.value) {
    URL.revokeObjectURL(selectedImagePreview.value)
  }
})
</script>

<template>
  <AdminLayout
    active-menu="products"
    :page-title="isEditMode ? 'Edit Produk' : 'Tambah Produk'"
    page-subtitle="Kelola informasi produk kakao"
  >
    <div class="min-w-0 w-full text-[#38271c]">
      <main class="px-4 py-6 sm:px-8 sm:py-8">
        <section class="mx-auto max-w-5xl">

          <!-- Heading -->
          <div class="mb-7">
            <div class="mb-3 flex items-center gap-2 text-xs text-[#756356]">
              <a
                href="/admin/dashboard"
                class="transition hover:text-[#a16038] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a16038]"
              >
                Dashboard
              </a>
              <span>/</span>
              <a
                href="/admin/products"
                class="transition hover:text-[#a16038] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a16038]"
              >
                Produk Kakao
              </a>
              <span>/</span>
              <span class="font-semibold text-[#627447]">
                {{ isEditMode ? 'Edit Produk' : 'Tambah Produk' }}
              </span>
            </div>

            <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p class="mb-2 text-[10px] font-bold uppercase tracking-[2.5px] text-[#a16038]">
                  Manajemen Produk
                </p>
                <h1 class="font-serif text-3xl font-normal text-[#3b2416] sm:text-4xl">
                  {{ heading }}
                </h1>
                <p class="mt-2 max-w-xl text-sm leading-6 text-[#756356]">
                  {{ isEditMode
                    ? 'Perbarui informasi dan detail produk kakao yang tersedia.'
                    : 'Lengkapi informasi produk kakao untuk ditampilkan pada katalog.' }}
                </p>
              </div>

              <a
                href="/admin/products"
                class="inline-flex w-fit items-center gap-2 rounded-lg border border-[#e6d9cb] px-4 py-2.5 text-sm font-medium text-[#59483c] transition hover:border-[#a16038] hover:bg-[#f3ebe3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a16038]"
              >
                <span aria-hidden="true">←</span>
                Kembali ke Produk
              </a>
            </div>
          </div>

          <!-- Form -->
          <div class="overflow-hidden rounded-xl border border-[#e6d9cb] bg-white shadow-sm">
            <div class="border-b border-[#e6d9cb] bg-[#f3ebe3] px-5 py-5 sm:px-8">
              <p class="font-serif text-xl text-[#3b2416]">
                Informasi Produk
              </p>
              <p class="mt-1 text-xs leading-5 text-[#756356]">
                Isi seluruh informasi dengan benar sebelum menyimpan produk.
              </p>
            </div>

            <form
              class="space-y-7 p-5 sm:p-8"
              @submit.prevent="submitForm"
              @reset.prevent="resetForm"
            >
              <!-- Identitas Produk -->
              <section>
                <div class="mb-5">
                  <h2 class="text-sm font-bold text-[#3b2416]">
                    Identitas Produk
                  </h2>
                  <p class="mt-1 text-xs text-[#756356]">
                    Informasi dasar untuk mengenali produk kakao.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label for="product_code" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                      Kode Produk <span class="text-[#a16038]">*</span>
                    </label>
                    <input
                      id="product_code"
                      v-model="formData.product_code"
                      type="text"
                      name="product_code"
                      maxlength="60"
                      required
                      placeholder="Contoh: KAKAO-A"
                      class="block min-h-[44px] w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3.5 py-2.5 text-[13px] text-[#38271c] outline-none transition placeholder:text-[#a99a8d] focus:border-[#a16038] focus:ring-3 focus:ring-[#a16038]/10"
                    />
                  </div>

                  <div>
                    <label for="product_name" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                      Nama Produk <span class="text-[#a16038]">*</span>
                    </label>
                    <input
                      id="product_name"
                      v-model="formData.product_name"
                      type="text"
                      name="product_name"
                      maxlength="150"
                      required
                      placeholder="Masukkan nama produk"
                      class="block min-h-[44px] w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3.5 py-2.5 text-[13px] text-[#38271c] outline-none transition placeholder:text-[#a99a8d] focus:border-[#a16038] focus:ring-3 focus:ring-[#a16038]/10"
                    />
                  </div>
                </div>
              </section>

              <div class="border-t border-[#eee4da]"></div>

              <!-- Klasifikasi -->
              <section>
                <div class="mb-5">
                  <h2 class="text-sm font-bold text-[#3b2416]">
                    Klasifikasi Produk
                  </h2>
                  <p class="mt-1 text-xs text-[#756356]">
                    Tentukan tipe pengolahan dan kualitas produk.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label for="product_type" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                      Tipe Pengolahan <span class="text-[#a16038]">*</span>
                    </label>
                    <select
                      id="product_type"
                      v-model="formData.product_type"
                      name="product_type"
                      required
                      class="block min-h-[44px] w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3.5 py-2.5 text-[13px] text-[#38271c] outline-none transition focus:border-[#a16038] focus:ring-3 focus:ring-[#a16038]/10"
                    >
                      <option value="">Pilih tipe pengolahan</option>
                      <option value="fermented">Fermentasi</option>
                      <option value="non_fermented">Non-Fermentasi</option>
                    </select>
                  </div>

                  <div>
                    <label for="grade" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                      Grade <span class="text-[#a16038]">*</span>
                    </label>
                    <select
                      id="grade"
                      v-model="formData.grade"
                      name="grade"
                      required
                      class="block min-h-[44px] w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3.5 py-2.5 text-[13px] text-[#38271c] outline-none transition focus:border-[#a16038] focus:ring-3 focus:ring-[#a16038]/10"
                    >
                      <option value="">Pilih grade</option>
                      <option value="A">Grade A</option>
                      <option value="B">Grade B</option>
                      <option value="C">Grade C</option>
                    </select>
                  </div>
                </div>
              </section>

              <div class="border-t border-[#eee4da]"></div>

              <!-- Harga -->
              <section>
                <div class="mb-5">
                  <h2 class="text-sm font-bold text-[#3b2416]">
                    Informasi Harga
                  </h2>
                  <p class="mt-1 text-xs text-[#756356]">
                    Masukkan harga jual produk berdasarkan satuan kilogram.
                  </p>
                </div>

                <div class="max-w-md">
                  <label for="price_per_kg" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                    Harga per KG <span class="text-[#a16038]">*</span>
                  </label>
                  <div class="relative">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#756356]">
                      Rp
                    </span>
                    <input
                      id="price_per_kg"
                      v-model="formData.price_per_kg"
                      type="number"
                      name="price_per_kg"
                      min="0.01"
                      step="0.01"
                      required
                      placeholder="Contoh: 85000"
                      class="block min-h-[44px] w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] py-2.5 pl-12 pr-3.5 text-[13px] text-[#38271c] outline-none transition placeholder:text-[#a99a8d] focus:border-[#a16038] focus:ring-3 focus:ring-[#a16038]/10"
                    />
                  </div>
                </div>
              </section>

              <div class="border-t border-[#eee4da]"></div>

              <!-- Foto Produk -->
              <section>
                <div class="mb-5">
                  <h2 class="text-sm font-bold text-[#3b2416]">
                    Foto Produk
                  </h2>
                  <p class="mt-1 text-xs text-[#756356]">
                    Unggah foto yang menggambarkan kondisi produk kakao.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_180px]">
                  <div>
                    <label for="image" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                      Upload Foto Produk
                    </label>

                    <input
                      id="image"
                      ref="imageInput"
                      type="file"
                      name="image"
                      accept="image/png,image/jpeg,image/webp"
                      class="block w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] p-2.5 text-xs text-[#756356] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#ede4d5] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-[#3b2416] file:transition hover:file:bg-[#e2d3bf]"
                      @change="handleImageChange"
                    />

                    <p class="mt-2 text-xs leading-5 text-[#756356]">
                      Format yang didukung: JPG, PNG, atau WEBP. Ukuran maksimal 5 MB.
                    </p>

                    <p v-if="existingImageName && !selectedImage" class="mt-2 text-xs text-[#627447]">
                      Foto sebelumnya: {{ existingImageName }}
                    </p>

                    <p v-if="USE_DEMO_DATA" class="mt-2 text-xs leading-5 text-[#a16038]">
                      Mode demo: nama file disimpan di browser, sedangkan file gambar asli belum diunggah ke server.
                    </p>
                  </div>

                  <div class="flex flex-col items-center">
                    <div class="flex aspect-square w-full max-w-[180px] items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#d8c7b6] bg-[#f8f4ee]">
                      <img
                        v-if="imagePreview"
                        :src="imagePreview"
                        alt="Pratinjau foto produk"
                        class="h-full w-full object-cover"
                      />
                      <div v-else class="px-4 text-center">
                        <span class="mb-2 block text-3xl text-[#a28a76]">＋</span>
                        <span class="text-xs text-[#756356]">
                          Pratinjau foto produk
                        </span>
                      </div>
                    </div>
                    <button
                      v-if="selectedImage"
                      type="button"
                      class="mt-2 text-xs font-medium text-[#a16038] hover:underline"
                      @click="clearSelectedImage"
                    >
                      Hapus foto pilihan
                    </button>
                  </div>
                </div>
              </section>

              <div class="border-t border-[#eee4da]"></div>

              <!-- Deskripsi -->
              <section>
                <div class="mb-5">
                  <h2 class="text-sm font-bold text-[#3b2416]">
                    Deskripsi Produk
                  </h2>
                  <p class="mt-1 text-xs text-[#756356]">
                    Jelaskan karakteristik dan informasi lengkap produk.
                  </p>
                </div>

                <label for="description" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                  Deskripsi Lengkap <span class="text-[#a16038]">*</span>
                </label>
                <textarea
                  id="description"
                  v-model="formData.description"
                  name="description"
                  rows="5"
                  required
                  maxlength="2000"
                  placeholder="Tuliskan deskripsi lengkap produk kakao..."
                  class="block w-full resize-y rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3.5 py-2.5 text-[13px] leading-6 text-[#38271c] outline-none transition placeholder:text-[#a99a8d] focus:border-[#a16038] focus:ring-3 focus:ring-[#a16038]/10"
                ></textarea>
              </section>

              <div class="border-t border-[#eee4da]"></div>

              <!-- Status -->
              <section>
                <div class="mb-5">
                  <h2 class="text-sm font-bold text-[#3b2416]">
                    Status Produk
                  </h2>
                  <p class="mt-1 text-xs text-[#756356]">
                    Atur apakah produk ditampilkan sebagai produk aktif.
                  </p>
                </div>

                <div class="max-w-md">
                  <label for="is_active" class="mb-2 block text-[13px] font-semibold text-[#59483c]">
                    Status <span class="text-[#a16038]">*</span>
                  </label>
                  <select
                    id="is_active"
                    v-model="formData.is_active"
                    name="is_active"
                    required
                    class="block min-h-[44px] w-full rounded-lg border border-[#e6d9cb] bg-[#fffdf9] px-3.5 py-2.5 text-[13px] text-[#38271c] outline-none transition focus:border-[#a16038] focus:ring-3 focus:ring-[#a16038]/10"
                  >
                    <option value="1">Aktif</option>
                    <option value="0">Tidak Aktif</option>
                  </select>
                </div>
              </section>

              <!-- Pesan -->
              <div
                v-if="message"
                role="status"
                class="rounded-lg border px-4 py-3 text-sm leading-6"
                :class="{
                  'border-[#cbd8b8] bg-[#f1f5eb] text-[#52683a]': messageType === 'success',
                  'border-red-200 bg-red-50 text-red-700': messageType === 'error',
                  'border-[#e6d9cb] bg-[#f8f4ee] text-[#756356]': !messageType
                }"
              >
                {{ message }}
              </div>

              <!-- Tombol -->
              <div class="flex flex-col-reverse justify-between gap-3 border-t border-[#eee4da] pt-6 sm:flex-row sm:items-center">
                <button
                  type="reset"
                  :disabled="busy"
                  class="rounded-lg border border-[#e6d9cb] px-5 py-3 text-sm font-medium text-[#59483c] transition hover:bg-[#f3ebe3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a16038] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reset Form
                </button>

                <div class="flex flex-col gap-3 sm:flex-row">
                  <a
                    href="/admin/products"
                    class="rounded-lg px-5 py-3 text-center text-sm font-medium text-[#756356] transition hover:bg-[#f8f4ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a16038]"
                  >
                    Batal
                  </a>

                  <button
                    type="submit"
                    :disabled="busy"
                    class="rounded-lg bg-[#3b2416] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#59402d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a16038] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {{ busy
                      ? 'Menyimpan...'
                      : isEditMode ? 'Simpan Perubahan' : 'Tambah Produk' }}
                  </button>
                </div>
              </div>

              <!-- Link edit demo -->
              <div
                v-if="USE_DEMO_DATA && savedDemoId && !isEditMode"
                class="rounded-lg border border-[#dce4d1] bg-[#f1f5eb] px-4 py-3 text-sm text-[#52683a]"
              >
                Produk demo berhasil disimpan.
                <a
                  :href="`/admin/products/form?id=${encodeURIComponent(savedDemoId)}`"
                  class="ml-1 font-semibold underline underline-offset-2"
                >
                  Coba edit produk ini →
                </a>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  </AdminLayout>
</template>