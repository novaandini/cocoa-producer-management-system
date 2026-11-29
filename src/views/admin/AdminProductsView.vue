
<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import AdminLayout from './AdminLayout.vue'

const DEMO_STORAGE_KEY = 'kakao_demo_products'

const imageByGrade = {
  A: '/kakao-home/cocoa-bean-a.jpg',
  B: '/kakao-home/cocoa-bean-b.jpg',
  C: '/kakao-home/cocoa-bean-c.jpg',
  D: '/kakao-home/cocoa-bean-d.jpg',
  E: '/kakao-home/cocoa-bean-e.jpg',
  F: '/kakao-home/cocoa-bean-f.png',
  G: '/kakao-home/cocoa-bean-g.jpg',
  H: '/kakao-home/cocoa-bean-h.jpg'
}

const demoSeed = [
  {
    id: 'a',
    product_code: 'KAKAO-A',
    product_name: 'Cocoa Bean A',
    product_type: 'fermented',
    grade: 'A',
    stock: 500,
    price_per_kg: '',
    image: imageByGrade.A,
    description: 'Biji kakao fermentasi Grade A untuk kebutuhan pengolahan kakao.',
    is_active: 1
  },
  {
    id: 'b',
    product_code: 'KAKAO-B',
    product_name: 'Cocoa Bean B',
    product_type: 'fermented',
    grade: 'B',
    stock: 800,
    price_per_kg: '',
    image: imageByGrade.B,
    description: 'Biji kakao fermentasi Grade B dengan stok yang tersedia.',
    is_active: 1
  },
  {
    id: 'c',
    product_code: 'KAKAO-C',
    product_name: 'Cocoa Bean C',
    product_type: 'non_fermented',
    grade: 'C',
    stock: 300,
    price_per_kg: '',
    image: imageByGrade.C,
    description: 'Biji kakao non-fermentasi untuk kebutuhan produk kakao.',
    is_active: 1
  },
  {
    id: 'd',
    product_code: 'KAKAO-D',
    product_name: 'Cocoa Bean D',
    product_type: 'fermented',
    grade: 'A',
    stock: 650,
    price_per_kg: '',
    image: imageByGrade.D,
    description: 'Biji kakao fermentasi Grade A dengan ketersediaan stok 650 kg.',
    is_active: 1
  },
  {
    id: 'e',
    product_code: 'KAKAO-E',
    product_name: 'Cocoa Bean E',
    product_type: 'fermented',
    grade: 'B',
    stock: 450,
    price_per_kg: '',
    image: imageByGrade.E,
    description: 'Biji kakao fermentasi Grade B dengan ketersediaan stok 450 kg.',
    is_active: 1
  },
  {
    id: 'f',
    product_code: 'KAKAO-F',
    product_name: 'Cocoa Bean F',
    product_type: 'non_fermented',
    grade: 'B',
    stock: 700,
    price_per_kg: '',
    image: imageByGrade.F,
    description: 'Biji kakao non-fermentasi Grade B dengan stok 700 kg.',
    is_active: 1
  },
  {
    id: 'g',
    product_code: 'KAKAO-G',
    product_name: 'Cocoa Bean G',
    product_type: 'fermented',
    grade: 'C',
    stock: 350,
    price_per_kg: '',
    image: imageByGrade.G,
    description: 'Biji kakao fermentasi Grade C dengan ketersediaan stok 350 kg.',
    is_active: 1
  },
  {
    id: 'h',
    product_code: 'KAKAO-H',
    product_name: 'Cocoa Bean H',
    product_type: 'non_fermented',
    grade: 'A',
    stock: 550,
    price_per_kg: '',
    image: imageByGrade.H,
    description: 'Biji kakao non-fermentasi Grade A dengan stok 550 kg.',
    is_active: 1
  }
]

const products = ref([])
const search = ref('')
const gradeFilter = ref('')
const categoryFilter = ref('')
const itemsPerPage = ref(10)
const currentPage = ref(1)
const sortColumn = ref('')
const sortDirection = ref('asc')
const errorMessage = ref('')

function normalizeProductType(type) {
  const value = String(type ?? '').toLowerCase().trim()

  if (['fermented', 'fermentasi'].includes(value)) {
    return 'fermented'
  }

  if (['non_fermented', 'non-fermentasi'].includes(value)) {
    return 'non_fermented'
  }

  return value
}

function formatProductType(type) {
  const normalized = normalizeProductType(type)

  if (normalized === 'fermented') return 'Fermentasi'
  if (normalized === 'non_fermented') return 'Non-Fermentasi'

  return '-'
}

function getProductImage(product) {
  if (product.image) return product.image
  if (product.image_url) return product.image_url

  const source = String(
    product.product_code ??
    product.product_name ??
    product.name ??
    ''
  )

  const match = source.match(/(?:KAKAO[-\s]*)?([A-H])$/i)
  const letter = match?.[1]?.toUpperCase()

  return imageByGrade[letter] || ''
}

function getDemoProducts() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)

    if (raw === null) {
      localStorage.setItem(
        DEMO_STORAGE_KEY,
        JSON.stringify(demoSeed)
      )
      return demoSeed
    }

    const data = JSON.parse(raw)

    if (!Array.isArray(data)) {
      throw new Error('Format data produk tidak sesuai.')
    }

    return data
  } catch {
    errorMessage.value =
      'Data demo di browser tidak bisa dibaca. Periksa penyimpanan browser.'

    return []
  }
}

function loadProducts() {
  products.value = getDemoProducts()
}

function displayStock(stock) {
  if (stock === null || stock === undefined || stock === '') {
    return '-'
  }

  return `${Number(stock).toLocaleString('id-ID')} kg`
}

function formatPrice(price) {
  if (price === null || price === undefined || price === '') {
    return '-'
  }

  const amount = Number(price)

  if (!Number.isFinite(amount)) return '-'

  return amount.toLocaleString('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  })
}

function isProductActive(product) {
  if (product.is_active !== undefined) {
    return Number(product.is_active) === 1
  }

  if (product.status !== undefined) {
    return ['aktif', 'active', '1', 'true'].includes(
      String(product.status).toLowerCase()
    )
  }

  return true
}

function getProductName(product) {
  return product.product_name ?? product.name ?? '-'
}

function getProductCode(product) {
  return product.product_code ?? product.code ?? '-'
}

const stats = computed(() => [
  {
    category: 'Total Produk',
    value: products.value.length
  },
  ...['A', 'B', 'C'].map(grade => ({
    category: `Produk Grade ${grade}`,
    value: products.value.filter(
      product =>
        String(product.grade ?? '').toUpperCase() === grade
    ).length
  }))
])

function normalizeForSort(product, column) {
  if (column === 'name') return getProductName(product)
  if (column === 'code') return getProductCode(product)

  if (column === 'type') {
    return normalizeProductType(
      product.product_type ?? product.type
    )
  }

  if (column === 'price') {
    return Number(product.price_per_kg) || 0
  }

  if (column === 'stock') {
    return Number(product.stock) || 0
  }

  return product[column] ?? ''
}

const filteredProducts = computed(() => {
  const query = search.value.trim().toLowerCase()
  const grade = gradeFilter.value.toLowerCase()
  const type = categoryFilter.value.toLowerCase()

  const filtered = products.value.filter(product => {
    const productType = normalizeProductType(
      product.product_type ?? product.type
    )

    const productGrade = String(
      product.grade ?? ''
    ).toLowerCase()

    const searchable = [
      product.id,
      getProductCode(product),
      getProductName(product),
      productType,
      formatProductType(productType),
      product.grade,
      product.description,
      product.stock,
      product.price_per_kg
    ]
      .filter(value => value !== null && value !== undefined)
      .join(' ')
      .toLowerCase()

    return (
      searchable.includes(query) &&
      (!grade || productGrade === grade) &&
      (!type || productType === type)
    )
  })

  if (!sortColumn.value) return filtered

  return [...filtered].sort((a, b) => {
    const aValue = normalizeForSort(a, sortColumn.value)
    const bValue = normalizeForSort(b, sortColumn.value)

    let comparison = 0

    if (['stock', 'price'].includes(sortColumn.value)) {
      comparison = Number(aValue) - Number(bValue)
    } else {
      comparison = String(aValue).localeCompare(
        String(bValue),
        'id-ID',
        {
          numeric: true,
          sensitivity: 'base'
        }
      )
    }

    return sortDirection.value === 'asc'
      ? comparison
      : -comparison
  })
})

const totalItems = computed(() => filteredProducts.value.length)

const totalPages = computed(() =>
  Math.ceil(totalItems.value / Number(itemsPerPage.value))
)

const startIndex = computed(() =>
  (currentPage.value - 1) * Number(itemsPerPage.value)
)

const pagedProducts = computed(() =>
  filteredProducts.value.slice(
    startIndex.value,
    startIndex.value + Number(itemsPerPage.value)
  )
)

const startItem = computed(() =>
  totalItems.value === 0 ? 0 : startIndex.value + 1
)

const endItem = computed(() =>
  Math.min(
    startIndex.value + Number(itemsPerPage.value),
    totalItems.value
  )
)

const pageNumbers = computed(() =>
  Array.from(
    { length: totalPages.value },
    (_, index) => index + 1
  )
)

watch(
  [search, gradeFilter, categoryFilter, itemsPerPage],
  () => {
    currentPage.value = 1
  }
)

watch(totalPages, newTotal => {
  if (currentPage.value > newTotal) {
    currentPage.value = Math.max(1, newTotal)
  }
})

function toggleSort(column) {
  if (sortColumn.value === column) {
    sortDirection.value =
      sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = column
    sortDirection.value = 'asc'
  }
}

function sortSymbol(column) {
  if (sortColumn.value !== column) return '↕'
  return sortDirection.value === 'asc' ? '↑' : '↓'
}

function goToPage(page) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

function deleteProduct(product) {
  const productName = getProductName(product)

  if (!window.confirm(`Hapus produk "${productName}" dari data demo?`)) {
    return
  }

  try {
    const next = products.value.filter(
      item => String(item.id) !== String(product.id)
    )

    localStorage.setItem(
      DEMO_STORAGE_KEY,
      JSON.stringify(next)
    )

    products.value = next
    errorMessage.value = ''
  } catch {
    errorMessage.value =
      'Gagal menghapus data demo dari browser.'
  }
}

function onStorage(event) {
  if (event.key === DEMO_STORAGE_KEY) {
    loadProducts()
  }
}

onMounted(() => {
  loadProducts()
  window.addEventListener('storage', onStorage)
})

onUnmounted(() => {
  window.removeEventListener('storage', onStorage)
})
</script>

<template>
  <AdminLayout
    active-menu="products"
    page-title="Produk Kakao"
    page-subtitle="Kelola katalog produk kakao"
  >
    <main class="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">

      <!-- Informasi demo -->
      <div
        class="mb-6 border-l-4 border-[#a16e4c] bg-[#f3ebe3] px-4 py-3 text-sm leading-6 text-[#715d4e]"
        role="note"
      >
        Mode demo frontend — data produk tersimpan di browser ini
        dan belum terhubung ke Laravel.
      </div>

      <!-- Pesan error -->
      <div
        v-if="errorMessage"
        class="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        role="alert"
      >
        {{ errorMessage }}
      </div>

      <!-- Ringkasan produk -->
      <section
        class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Statistik Produk"
      >
        <article
          v-for="(stat, index) in stats"
          :key="stat.category"
          class="border border-[#e6d9cb] bg-[#fffdf9] p-5"
          :class="index === 0 ? 'border-t-4 border-t-[#627447]' : ''"
        >
          <p class="text-sm text-[#756356]">
            {{ stat.category }}
          </p>

          <p class="mt-3 font-serif text-3xl text-[#3b2416]">
            {{ stat.value }}
          </p>
        </article>
      </section>

      <!-- Tabel manajemen produk -->
      <section class="overflow-hidden border border-[#e6d9cb] bg-[#fffdf9]">

        <!-- Judul halaman -->
        <div class="border-b border-[#e6d9cb] px-5 py-6 sm:px-7">
          <span class="mb-2 block text-[10px] font-bold tracking-[2px] text-[#9b6847]">
            KATALOG PRODUK
          </span>

          <h2 class="font-serif text-2xl text-[#3b2416]">
            Daftar Produk Kakao
          </h2>

          <p class="mt-2 text-sm text-[#756356]">
            Kelola informasi, harga, stok, dan status produk kakao.
          </p>
        </div>

        <!-- Filter dan pencarian -->
        <div class="flex flex-col gap-4 border-b border-[#e6d9cb] bg-[#faf6f1] px-5 py-5 sm:px-7 xl:flex-row xl:items-end xl:justify-between">

          <div class="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">

            <label class="flex flex-col gap-2 text-xs font-semibold text-[#59483c]">
              Jumlah Data

              <select
                v-model.number="itemsPerPage"
                class="min-w-24 rounded-md border border-[#ded1c7] bg-white px-3 py-2.5 text-sm font-normal text-[#4b3628] outline-none focus:border-[#627447] focus:ring-2 focus:ring-[#627447]/15"
              >
                <option :value="5">5 data</option>
                <option :value="10">10 data</option>
                <option :value="25">25 data</option>
                <option :value="50">50 data</option>
              </select>
            </label>

            <label class="flex flex-col gap-2 text-xs font-semibold text-[#59483c]">
              Jenis Pengolahan

              <select
                v-model="categoryFilter"
                class="min-w-40 rounded-md border border-[#ded1c7] bg-white px-3 py-2.5 text-sm font-normal text-[#4b3628] outline-none focus:border-[#627447] focus:ring-2 focus:ring-[#627447]/15"
              >
                <option value="">Semua Jenis</option>
                <option value="fermented">Fermentasi</option>
                <option value="non_fermented">Non-Fermentasi</option>
              </select>
            </label>

            <label class="flex flex-col gap-2 text-xs font-semibold text-[#59483c]">
              Grade

              <select
                v-model="gradeFilter"
                class="min-w-32 rounded-md border border-[#ded1c7] bg-white px-3 py-2.5 text-sm font-normal text-[#4b3628] outline-none focus:border-[#627447] focus:ring-2 focus:ring-[#627447]/15"
              >
                <option value="">Semua Grade</option>
                <option value="a">Grade A</option>
                <option value="b">Grade B</option>
                <option value="c">Grade C</option>
              </select>
            </label>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row">

            <label class="flex min-w-0 items-center gap-2 rounded-md border border-[#ded1c7] bg-white px-3 py-2.5 focus-within:border-[#627447] focus-within:ring-2 focus-within:ring-[#627447]/15">
              <span class="text-lg text-[#9b8879]" aria-hidden="true">⌕</span>

              <input
                v-model="search"
                type="search"
                placeholder="Cari produk..."
                aria-label="Cari produk"
                class="min-w-0 bg-transparent text-sm text-[#38271c] outline-none placeholder:text-[#a18f80] sm:w-40"
              />
            </label>

            <a
              href="/admin/products/form"
              class="inline-flex items-center justify-center gap-2 rounded-md bg-[#627447] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4f6038]"
              aria-label="Tambah produk"
            >
              <span class="text-lg leading-none">+</span>
              Tambah Produk
            </a>
          </div>
        </div>

        <!-- Tabel produk -->
        <div class="overflow-x-auto">
          <table class="w-full min-w-[1250px] border-collapse text-left text-sm">

            <thead class="bg-[#f3ebe3] text-[10px] uppercase tracking-[0.8px] text-[#715d4e]">
              <tr>
                <th class="px-4 py-4 font-bold">Foto</th>

                <th
                  v-for="column in [
                    { key: 'code', label: 'Kode Produk' },
                    { key: 'name', label: 'Nama Produk' },
                    { key: 'type', label: 'Tipe Pengolahan' },
                    { key: 'grade', label: 'Grade' },
                    { key: 'price', label: 'Harga / kg' },
                    { key: 'stock', label: 'Total Stok Tersedia' }
                  ]"
                  :key="column.key"
                  class="px-4 py-4 font-bold"
                >
                  <button
                    type="button"
                    class="inline-flex items-center gap-2 whitespace-nowrap transition hover:text-[#3b2416]"
                    :aria-label="`Urutkan ${column.label}`"
                    @click="toggleSort(column.key)"
                  >
                    {{ column.label }}

                    <span class="text-[#a18f80]">
                      {{ sortSymbol(column.key) }}
                    </span>
                  </button>
                </th>

                <th class="px-4 py-4 font-bold">Status</th>
                <th class="px-4 py-4 text-center font-bold">Aksi</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-[#eee4da]">
              <tr
                v-for="product in pagedProducts"
                :key="product.id"
                class="transition hover:bg-[#faf6f1]"
              >
                <!-- Foto produk -->
                <td class="px-4 py-3">
                  <div class="h-14 w-16 overflow-hidden border border-[#e6d9cb] bg-[#f3ebe3]">
                    <img
                      v-if="getProductImage(product)"
                      :src="getProductImage(product)"
                      :alt="getProductName(product)"
                      class="h-full w-full object-cover"
                      loading="lazy"
                    />

                    <div
                      v-else
                      class="flex h-full items-center justify-center text-[10px] text-[#9b8879]"
                    >
                      No image
                    </div>
                  </div>
                </td>

                <!-- Kode produk -->
                <td class="whitespace-nowrap px-4 py-4 font-medium text-[#9b6847]">
                  {{ getProductCode(product) }}
                </td>

                <!-- Nama produk -->
                <td class="whitespace-nowrap px-4 py-4">
                  <span class="font-semibold text-[#3b2416]">
                    {{ getProductName(product) }}
                  </span>

                  <p
                    v-if="product.description"
                    class="mt-1 max-w-52 truncate text-xs font-normal text-[#8b796b]"
                    :title="product.description"
                  >
                    {{ product.description }}
                  </p>
                </td>

                <!-- Tipe pengolahan -->
                <td class="whitespace-nowrap px-4 py-4 text-[#756356]">
                  {{ formatProductType(product.product_type ?? product.type) }}
                </td>

                <!-- Grade -->
                <td class="whitespace-nowrap px-4 py-4">
                  <span
                    class="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                    :class="{
                      'bg-[#e7eddc] text-[#52663b]': String(product.grade ?? '').toUpperCase() === 'A',
                      'bg-[#f5e8d9] text-[#9b6847]': String(product.grade ?? '').toUpperCase() === 'B',
                      'bg-[#eee4da] text-[#756356]': String(product.grade ?? '').toUpperCase() === 'C',
                      'bg-[#f1efeb] text-[#756356]': !['A', 'B', 'C'].includes(String(product.grade ?? '').toUpperCase())
                    }"
                  >
                    Grade {{ product.grade || '-' }}
                  </span>
                </td>

                <!-- Harga -->
                <td class="whitespace-nowrap px-4 py-4 text-[#756356]">
                  {{ formatPrice(product.price_per_kg) }}
                </td>

                <!-- Stok -->
                <td class="whitespace-nowrap px-4 py-4 font-medium text-[#4b3628]">
                  {{ displayStock(product.stock) }}
                </td>

                <!-- Status -->
                <td class="whitespace-nowrap px-4 py-4">
                  <span
                    class="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                    :class="isProductActive(product)
                      ? 'bg-[#e7eddc] text-[#52663b]'
                      : 'bg-[#eee4da] text-[#806e62]'"
                  >
                    {{ isProductActive(product) ? 'Aktif' : 'Nonaktif' }}
                  </span>
                </td>

                <!-- Aksi -->
                <td class="whitespace-nowrap px-4 py-4">
                  <div class="flex items-center justify-center gap-2">
                    <a
                      class="rounded-md border border-[#627447]/40 px-3 py-1.5 text-xs font-semibold text-[#627447] transition hover:bg-[#e7eddc]"
                      :href="`/admin/products/form?id=${encodeURIComponent(product.id)}`"
                    >
                      Edit
                    </a>

                    <button
                      type="button"
                      class="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      @click="deleteProduct(product)"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>

              <!-- Data kosong -->
              <tr v-if="pagedProducts.length === 0">
                <td
                  colspan="9"
                  class="px-5 py-14 text-center text-sm text-[#8b796b]"
                >
                  Tidak ada produk yang sesuai dengan pencarian atau filter.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="flex flex-col gap-4 border-t border-[#e6d9cb] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p class="text-xs text-[#756356]">
            Menampilkan
            <strong class="text-[#3b2416]">{{ startItem }}</strong>
            sampai
            <strong class="text-[#3b2416]">{{ endItem }}</strong>
            dari
            <strong class="text-[#3b2416]">{{ totalItems }}</strong>
            produk
          </p>

          <div
            class="flex flex-wrap items-center gap-1"
            aria-label="Navigasi halaman"
          >
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              :disabled="currentPage <= 1"
              class="flex h-9 w-9 items-center justify-center rounded-md border border-[#e6d9cb] text-[#715d4e] transition hover:bg-[#f3ebe3] disabled:cursor-not-allowed disabled:opacity-40"
              @click="goToPage(currentPage - 1)"
            >
              ‹
            </button>

            <button
              v-for="page in pageNumbers"
              :key="page"
              type="button"
              :class="page === currentPage
                ? 'border-[#627447] bg-[#627447] text-white'
                : 'border-[#e6d9cb] text-[#715d4e] hover:bg-[#f3ebe3]'"
              class="flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm transition"
              :aria-current="page === currentPage ? 'page' : undefined"
              @click="goToPage(page)"
            >
              {{ page }}
            </button>

            <button
              type="button"
              aria-label="Halaman selanjutnya"
              :disabled="currentPage >= totalPages"
              class="flex h-9 w-9 items-center justify-center rounded-md border border-[#e6d9cb] text-[#715d4e] transition hover:bg-[#f3ebe3] disabled:cursor-not-allowed disabled:opacity-40"
              @click="goToPage(currentPage + 1)"
            >
              ›
            </button>
          </div>
        </div>
      </section>
    </main>
  </AdminLayout>
</template>
