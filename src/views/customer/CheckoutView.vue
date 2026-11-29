
<script setup>
import { computed, reactive, ref } from 'vue'

// ==========================================
// 1. DATA PRODUK SIMULASI
// ==========================================

const products = {
  a: {
    name: 'Cocoa Bean A',
    grade: 'A',
    type: 'Fermentasi',
    category: 'FERMENTASI',
    stock: 500,
    image: '/kakao-home/cocoa-bean-a.jpg',
    price_per_kg: 85000
  },
  b: {
    name: 'Cocoa Bean B',
    grade: 'B',
    type: 'Fermentasi',
    category: 'FERMENTASI',
    stock: 800,
    image: '/kakao-home/cocoa-bean-b.jpg',
    price_per_kg: 75000
  },
  c: {
    name: 'Cocoa Bean C',
    grade: 'C',
    type: 'Non-Fermentasi',
    category: 'NON-FERMENTASI',
    stock: 300,
    image: '/kakao-home/cocoa-bean-c.jpg',
    price_per_kg: 65000
  },
  d: {
    name: 'Cocoa Bean D',
    grade: 'A',
    type: 'Fermentasi',
    category: 'FERMENTASI',
    stock: 650,
    image: '/kakao-home/cocoa-bean-d.jpg',
    price_per_kg: 85000
  },
  e: {
    name: 'Cocoa Bean E',
    grade: 'B',
    type: 'Fermentasi',
    category: 'FERMENTASI',
    stock: 450,
    image: '/kakao-home/cocoa-bean-e.jpg',
    price_per_kg: 75000
  },
  f: {
    name: 'Cocoa Bean F',
    grade: 'B',
    type: 'Non-Fermentasi',
    category: 'NON-FERMENTASI',
    stock: 700,
    image: '/kakao-home/cocoa-bean-f.png',
    price_per_kg: 70000
  },
  g: {
    name: 'Cocoa Bean G',
    grade: 'C',
    type: 'Fermentasi',
    category: 'FERMENTASI',
    stock: 350,
    image: '/kakao-home/cocoa-bean-g.jpg',
    price_per_kg: 65000
  },
  h: {
    name: 'Cocoa Bean H',
    grade: 'A',
    type: 'Non-Fermentasi',
    category: 'NON-FERMENTASI',
    stock: 550,
    image: '/kakao-home/cocoa-bean-h.jpg',
    price_per_kg: 90000
  }
}

// ==========================================
// 2. MEMBACA PRODUK YANG DIPILIH
// ==========================================

function readSelectedProduct() {
  try {
    const saved = sessionStorage.getItem('selectedProduct')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

const selectedProduct = ref(readSelectedProduct())

const product = computed(() => {
  const id = selectedProduct.value?.id
  return id && products[id] ? products[id] : null
})

const quantity = ref(
  Number(selectedProduct.value?.quantity_kg) || 1
)

const validQuantity = computed(() => {
  if (!product.value) return 0

  return Math.min(
    product.value.stock,
    Math.max(1, Math.floor(Number(quantity.value) || 1))
  )
})

const updateQuantity = () => {
  quantity.value = validQuantity.value
}

const subtotal = computed(() => {
  if (!product.value) return 0
  return product.value.price_per_kg * validQuantity.value
})

// ==========================================
// 3. DATA PROFIL CUSTOMER
// ==========================================

const getSavedValue = (...keys) => {
  for (const key of keys) {
    const value = localStorage.getItem(key)
    if (value) return value
  }
  return ''
}

const form = reactive({
  company: getSavedValue('customerCompany'),
  name: getSavedValue('customerName'),
  email: getSavedValue('customerEmail'),
  phone: getSavedValue('customerPhone'),
  address: getSavedValue('customerAddress'),
  notes: ''
})

// ==========================================
// 4. PILIHAN PENGIRIMAN SIMULASI
// ==========================================

const shippingOptions = [
  {
    id: 'regular',
    name: 'Reguler',
    description: 'Estimasi 3–5 hari',
    cost: 15000
  },
  {
    id: 'express',
    name: 'Express',
    description: 'Estimasi 1–2 hari',
    cost: 25000
  },
  {
    id: 'cargo',
    name: 'Kargo',
    description: 'Untuk pengiriman jumlah besar',
    cost: 35000
  }
]

const selectedShippingId = ref('regular')

const selectedShipping = computed(() => {
  return shippingOptions.find(
    item => item.id === selectedShippingId.value
  ) || shippingOptions[0]
})

const shippingCost = computed(() => selectedShipping.value.cost)

const grandTotal = computed(() => {
  return subtotal.value + shippingCost.value
})

// ==========================================
// 5. FORMAT RUPIAH
// ==========================================

const formatRupiah = (value) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value)
}

// ==========================================
// 6. PROSES BUAT PESANAN
// ==========================================

const errorMessage = ref('')

function submitOrder() {
  errorMessage.value = ''

  if (!product.value) {
    errorMessage.value =
      'Produk tidak ditemukan. Silakan pilih produk kembali.'
    return
  }

  if (localStorage.getItem('userRole') !== 'CUSTOMER') {
    sessionStorage.setItem('redirectAfterLogin', 'checkout')
    alert('Silakan login sebagai customer terlebih dahulu.')
    window.location.href = '/login'
    return
  }

  if (!form.name.trim()) {
    errorMessage.value = 'Nama lengkap wajib diisi.'
    return
  }

  if (!form.email.trim()) {
    errorMessage.value = 'Email wajib diisi.'
    return
  }

  if (!form.phone.trim()) {
    errorMessage.value = 'Nomor telepon wajib diisi.'
    return
  }

  if (!form.address.trim()) {
    errorMessage.value = 'Alamat pengiriman wajib diisi.'
    return
  }

  if (validQuantity.value < 1) {
    errorMessage.value = 'Jumlah pesanan tidak valid.'
    return
  }

  const checkoutData = {
    customer: {
      company: form.company,
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      notes: form.notes
    },

    product: {
      id: selectedProduct.value.id,
      name: product.value.name,
      grade: product.value.grade,
      type: product.value.type,
      quantity_kg: validQuantity.value,
      price_per_kg: product.value.price_per_kg,
      subtotal: subtotal.value
    },

    shipping: {
      id: selectedShipping.value.id,
      name: selectedShipping.value.name,
      description: selectedShipping.value.description,
      cost: shippingCost.value
    },

    item_total: subtotal.value,
    shipping_cost: shippingCost.value,
    grand_total: grandTotal.value,
    created_at: new Date().toISOString()
  }

  sessionStorage.setItem(
    'checkoutData',
    JSON.stringify(checkoutData)
  )

  sessionStorage.setItem(
    'selectedProduct',
    JSON.stringify({
      id: selectedProduct.value.id,
      name: product.value.name,
      quantity_kg: validQuantity.value
    })
  )

  window.location.href = '/payment'
}
</script>

<template>
  <div class="min-h-screen bg-[#faf8f5] font-[Arial,Helvetica,sans-serif] text-[#3b2416]">

    <!-- HEADER -->
    <header class="sticky top-0 z-50 border-b border-[#eadfd3] bg-white/95 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <a href="/" class="flex items-center gap-3">
          <img
            src="/kakao-home/logo-kakao.png"
            alt="Logo KAKAO"
            class="h-10 w-auto object-contain"
          >
        </a>

        <a
          href="/products"
          class="inline-flex items-center gap-2 text-sm font-semibold text-[#795238] transition hover:text-[#a16b43]"
        >
          <span>←</span>
          <span class="hidden sm:inline">Kembali ke Produk</span>
          <span class="sm:hidden">Kembali</span>
        </a>
      </div>
    </header>

    <!-- MAIN -->
    <main class="mx-auto max-w-7xl px-5 py-8 sm:py-10 lg:px-8">

      <!-- PAGE TITLE -->
      <div class="mb-8">
        <div class="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#a16b43]">
          <span class="h-1.5 w-1.5 rounded-full bg-[#a16b43]"></span>
          Pemesanan Customer
        </div>

        <h1 class="font-[Georgia,serif] text-3xl font-bold tracking-tight sm:text-4xl">
          Checkout & Pemesanan
        </h1>

        <p class="mt-3 max-w-2xl text-sm leading-6 text-[#82766c]">
          Periksa kembali produk pilihanmu dan lengkapi informasi pengiriman
          sebelum melanjutkan proses pemesanan.
        </p>
      </div>

      <!-- SIMULATION NOTICE -->
      <div class="mb-8 flex items-start gap-3 rounded-xl border border-[#ead6b5] bg-[#fff8eb] p-4 sm:p-5">
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f8ebd3] text-lg text-[#9b713b]">
          ⓘ
        </span>

        <div>
          <p class="text-sm font-bold text-[#795238]">
            Harga dan ongkos kirim masih berupa simulasi
          </p>
          <p class="mt-1 text-xs leading-5 text-[#82766c]">
            Nominal ditampilkan untuk kebutuhan pengembangan tampilan.
            Harga produk dan biaya pengiriman sebenarnya akan disesuaikan
            pada tahap integrasi sistem.
          </p>
        </div>
      </div>

      <!-- EMPTY PRODUCT -->
      <div
        v-if="!product"
        class="rounded-2xl border border-[#eadfd3] bg-white px-6 py-14 text-center shadow-sm"
      >
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f5eee7] text-3xl">
          🛒
        </div>

        <h2 class="mt-5 text-xl font-bold">
          Belum Ada Produk yang Dipilih
        </h2>

        <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-[#82766c]">
          Silakan pilih produk kakao terlebih dahulu sebelum melanjutkan
          ke halaman checkout.
        </p>

        <a
          href="/products"
          class="mt-6 inline-flex items-center justify-center rounded-xl bg-[#795238] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#60402c]"
        >
          Pilih Produk
        </a>
      </div>

      <!-- CHECKOUT CONTENT -->
      <div v-else class="grid grid-cols-1 items-start gap-7 lg:grid-cols-3">

        <!-- LEFT CONTENT -->
        <div class="space-y-6 lg:col-span-2">

          <!-- PRODUCT SUMMARY -->
          <section class="overflow-hidden rounded-2xl border border-[#eadfd3] bg-white shadow-sm">
            <div class="flex items-center justify-between border-b border-[#f0e8df] px-5 py-5 sm:px-7">
              <div>
                <h2 class="text-lg font-bold">Ringkasan Produk</h2>
                <p class="mt-1 text-xs text-[#82766c]">
                  Produk yang akan kamu pesan
                </p>
              </div>

              <span class="rounded-full bg-[#f5eee7] px-3 py-1.5 text-xs font-bold text-[#795238]">
                1 Produk
              </span>
            </div>

            <div class="p-5 sm:p-7">
              <div class="flex flex-col gap-5 sm:flex-row">
                <div class="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-[#f7f3ee] sm:h-36 sm:w-40">
                  <img
                    :src="product.image"
                    :alt="product.name"
                    class="h-full w-full object-cover"
                  >
                </div>

                <div class="flex min-w-0 flex-1 flex-col justify-center">
                  <p class="text-xs font-bold tracking-wider text-[#a16b43]">
                    {{ product.category }}
                  </p>

                  <h3 class="mt-2 text-xl font-bold">
                    {{ product.name }}
                  </h3>

                  <div class="mt-3 flex flex-wrap gap-2">
                    <span class="rounded-md bg-[#f5eee7] px-3 py-1.5 text-xs font-semibold text-[#795238]">
                      Grade {{ product.grade }}
                    </span>

                    <span class="rounded-md bg-[#f5eee7] px-3 py-1.5 text-xs font-semibold text-[#795238]">
                      {{ product.type }}
                    </span>
                  </div>

                  <p class="mt-4 text-xs text-[#82766c]">
                    Stok tersedia: {{ product.stock }} kg
                  </p>
                </div>
              </div>

              <div class="my-6 border-t border-dashed border-[#eadfd3]"></div>

              <div class="grid gap-6 sm:grid-cols-2">
                <div>
                  <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-[#82766c]">
                    Harga per Kilogram
                  </p>
                  <p class="text-lg font-bold text-[#795238]">
                    {{ formatRupiah(product.price_per_kg) }}
                  </p>
                </div>

                <div>
                  <label
                    for="quantity"
                    class="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#82766c]"
                  >
                    Jumlah Pesanan
                  </label>

                  <div class="flex h-11 w-full max-w-52 items-center overflow-hidden rounded-lg border border-[#e5d8ca]">
                    <button
                      type="button"
                      class="h-full w-12 text-lg transition hover:bg-[#f5eee7]"
                      @click="quantity = Math.max(1, validQuantity - 1)"
                    >
                      −
                    </button>

                    <input
                      id="quantity"
                      v-model.number="quantity"
                      type="number"
                      min="1"
                      :max="product.stock"
                      class="h-full min-w-0 flex-1 border-x border-[#e5d8ca] text-center text-sm font-semibold outline-none"
                      @change="updateQuantity"
                    >

                    <button
                      type="button"
                      class="h-full w-12 text-lg transition hover:bg-[#f5eee7]"
                      @click="quantity = Math.min(product.stock, validQuantity + 1)"
                    >
                      +
                    </button>
                  </div>

                  <p class="mt-2 text-xs text-[#82766c]">
                    Satuan kilogram (kg)
                  </p>
                </div>
              </div>

              <div class="mt-6 flex flex-col gap-2 rounded-xl bg-[#faf6f1] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <span class="text-sm font-medium text-[#82766c]">
                  Subtotal Produk
                </span>

                <strong class="text-xl font-bold text-[#795238]">
                  {{ formatRupiah(subtotal) }}
                </strong>
              </div>
            </div>
          </section>

          <!-- CUSTOMER INFORMATION -->
          <section class="rounded-2xl border border-[#eadfd3] bg-white p-5 shadow-sm sm:p-7">
            <div class="mb-6 flex items-start gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5eee7] text-lg text-[#795238]">
                ♙
              </div>

              <div>
                <h2 class="text-lg font-bold">
                  Informasi Pembeli
                </h2>
                <p class="mt-1 text-xs leading-5 text-[#82766c]">
                  Pastikan informasi penerima sudah benar.
                </p>
              </div>
            </div>

            <div class="grid gap-5 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label class="mb-2 block text-sm font-semibold">
                  Nama Perusahaan / Usaha
                  <span class="font-normal text-[#a49a90]">(Opsional)</span>
                </label>

                <input
                  v-model="form.company"
                  type="text"
                  placeholder="Nama perusahaan atau usaha"
                  class="w-full rounded-lg border border-[#e5d8ca] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#b2a79d] focus:border-[#a16b43] focus:ring-2 focus:ring-[#a16b43]/10"
                >
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold">
                  Nama Lengkap <span class="text-red-500">*</span>
                </label>

                <input
                  v-model="form.name"
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  class="w-full rounded-lg border border-[#e5d8ca] px-4 py-3 text-sm outline-none transition placeholder:text-[#b2a79d] focus:border-[#a16b43] focus:ring-2 focus:ring-[#a16b43]/10"
                >
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold">
                  Email <span class="text-red-500">*</span>
                </label>

                <input
                  v-model="form.email"
                  type="email"
                  placeholder="nama@email.com"
                  class="w-full rounded-lg border border-[#e5d8ca] px-4 py-3 text-sm outline-none transition placeholder:text-[#b2a79d] focus:border-[#a16b43] focus:ring-2 focus:ring-[#a16b43]/10"
                >
              </div>

              <div class="sm:col-span-2">
                <label class="mb-2 block text-sm font-semibold">
                  Nomor Telepon / WhatsApp
                  <span class="text-red-500">*</span>
                </label>

                <input
                  v-model="form.phone"
                  type="tel"
                  placeholder="Contoh: 08xxxxxxxxxx"
                  class="w-full rounded-lg border border-[#e5d8ca] px-4 py-3 text-sm outline-none transition placeholder:text-[#b2a79d] focus:border-[#a16b43] focus:ring-2 focus:ring-[#a16b43]/10"
                >
              </div>
            </div>
          </section>

          <!-- SHIPPING ADDRESS -->
          <section class="rounded-2xl border border-[#eadfd3] bg-white p-5 shadow-sm sm:p-7">
            <div class="mb-6 flex items-start gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5eee7] text-lg text-[#795238]">
                ⌖
              </div>

              <div>
                <h2 class="text-lg font-bold">
                  Alamat Pengiriman
                </h2>
                <p class="mt-1 text-xs leading-5 text-[#82766c]">
                  Masukkan alamat lengkap tujuan pengiriman pesanan.
                </p>
              </div>
            </div>

            <div class="rounded-lg border border-[#ead6b5] bg-[#fff8eb] p-3">
              <p class="text-xs leading-5 text-[#795238]">
                <strong>Perhatian:</strong> Periksa kembali alamat pengiriman.
                Alamat yang diisi digunakan sebagai tujuan pengiriman pesanan ini.
              </p>
            </div>

            <div class="mt-5">
              <label class="mb-2 block text-sm font-semibold">
                Alamat Lengkap <span class="text-red-500">*</span>
              </label>

              <textarea
                v-model="form.address"
                rows="4"
                placeholder="Nama jalan, nomor rumah, desa/kelurahan, kecamatan, kabupaten/kota, provinsi, dan kode pos"
                class="w-full resize-y rounded-lg border border-[#e5d8ca] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#b2a79d] focus:border-[#a16b43] focus:ring-2 focus:ring-[#a16b43]/10"
              ></textarea>

              <p class="mt-2 text-xs text-[#82766c]">
                Pastikan alamat mudah ditemukan oleh kurir.
              </p>
            </div>
          </section>

          <!-- SHIPPING METHOD -->
          <section class="rounded-2xl border border-[#eadfd3] bg-white p-5 shadow-sm sm:p-7">
            <div class="mb-6 flex items-start gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5eee7] text-lg text-[#795238]">
                ▣
              </div>

              <div>
                <h2 class="text-lg font-bold">
                  Metode Pengiriman
                </h2>
                <p class="mt-1 text-xs leading-5 text-[#82766c]">
                  Pilih layanan pengiriman sesuai kebutuhan.
                </p>
              </div>
            </div>

            <div class="space-y-3">
              <label
                v-for="option in shippingOptions"
                :key="option.id"
                class="flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition"
                :class="selectedShippingId === option.id
                  ? 'border-[#a16b43] bg-[#faf6f1] ring-1 ring-[#a16b43]'
                  : 'border-[#eadfd3] hover:border-[#c9ad94] hover:bg-[#fdfaf7]'"
              >
                <div class="flex min-w-0 items-center gap-3">
                  <input
                    v-model="selectedShippingId"
                    type="radio"
                    :value="option.id"
                    class="h-4 w-4 shrink-0 accent-[#795238]"
                  >

                  <div class="min-w-0">
                    <p class="text-sm font-bold">
                      {{ option.name }}
                    </p>
                    <p class="mt-1 text-xs leading-5 text-[#82766c]">
                      {{ option.description }}
                    </p>
                  </div>
                </div>

                <strong class="shrink-0 text-sm text-[#795238]">
                  {{ formatRupiah(option.cost) }}
                </strong>
              </label>
            </div>

            <p class="mt-4 text-xs leading-5 text-[#a16b43]">
              * Pilihan layanan dan biaya pengiriman masih berupa simulasi.
            </p>
          </section>

          <!-- PAYMENT METHOD VISUAL -->
          <section class="rounded-2xl border border-[#eadfd3] bg-white p-5 shadow-sm sm:p-7">
            <div class="mb-5 flex items-start gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5eee7] text-lg text-[#795238]">
                ♧
              </div>

              <div>
                <h2 class="text-lg font-bold">
                  Pembayaran Online
                </h2>
                <p class="mt-1 text-xs leading-5 text-[#82766c]">
                  Metode pembayaran akan tersedia pada tahap pembayaran.
                </p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div class="flex min-h-20 flex-col items-center justify-center rounded-xl border border-[#eadfd3] bg-[#fdfbf9] p-3 text-center">
                <span class="text-sm font-bold text-[#795238]">VA</span>
                <span class="mt-1 text-xs text-[#82766c]">Virtual Account</span>
              </div>

              <div class="flex min-h-20 flex-col items-center justify-center rounded-xl border border-[#eadfd3] bg-[#fdfbf9] p-3 text-center">
                <span class="text-sm font-bold text-[#795238]">QRIS</span>
                <span class="mt-1 text-xs text-[#82766c]">Scan QR</span>
              </div>

              <div class="flex min-h-20 flex-col items-center justify-center rounded-xl border border-[#eadfd3] bg-[#fdfbf9] p-3 text-center">
                <span class="text-sm font-bold text-[#795238]">GoPay</span>
                <span class="mt-1 text-xs text-[#82766c]">E-Wallet</span>
              </div>

              <div class="flex min-h-20 flex-col items-center justify-center rounded-xl border border-[#eadfd3] bg-[#fdfbf9] p-3 text-center">
                <span class="text-sm font-bold text-[#795238]">Card</span>
                <span class="mt-1 text-xs text-[#82766c]">Kartu Kredit</span>
              </div>
            </div>

            <p class="mt-4 rounded-lg bg-[#faf6f1] p-3 text-xs leading-5 text-[#82766c]">
              Pemilihan metode pembayaran dan jendela pembayaran Midtrans
              belum diaktifkan pada tahap pengerjaan tampilan ini.
            </p>
          </section>

          <!-- BUYER NOTES -->
          <section class="rounded-2xl border border-[#eadfd3] bg-white p-5 shadow-sm sm:p-7">
            <h2 class="text-lg font-bold">
              Catatan Pembeli
            </h2>

            <p class="mt-1 text-xs leading-5 text-[#82766c]">
              Tambahkan informasi khusus untuk pesanan jika diperlukan.
            </p>

            <textarea
              v-model="form.notes"
              rows="3"
              placeholder="Contoh: Mohon hubungi saya sebelum pengiriman..."
              class="mt-5 w-full resize-y rounded-lg border border-[#e5d8ca] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#b2a79d] focus:border-[#a16b43] focus:ring-2 focus:ring-[#a16b43]/10"
            ></textarea>

            <p class="mt-2 text-xs text-[#a49a90]">
              Opsional — maksimal sesuai kebutuhan pesanan.
            </p>
          </section>
        </div>

        <!-- RIGHT SUMMARY -->
        <aside class="lg:sticky lg:top-24">
          <section class="overflow-hidden rounded-2xl border border-[#eadfd3] bg-white shadow-sm">

            <div class="border-b border-[#f0e8df] px-6 py-5">
              <h2 class="text-lg font-bold">
                Ringkasan Tagihan
              </h2>
              <p class="mt-1 text-xs text-[#82766c]">
                Rincian biaya pesanan kamu
              </p>
            </div>

            <div class="p-6">
              <div class="space-y-5">
                <div class="flex items-start justify-between gap-4">
                  <div>
                    <p class="text-sm font-medium text-[#82766c]">
                      Total Produk
                    </p>
                    <p class="mt-1 text-xs text-[#a49a90]">
                      {{ validQuantity }} kg
                    </p>
                  </div>

                  <strong class="text-right text-sm">
                    {{ formatRupiah(subtotal) }}
                  </strong>
                </div>

                <div class="flex items-center justify-between gap-4">
                  <span class="text-sm text-[#82766c]">
                    Ongkos Kirim
                  </span>

                  <strong class="text-right text-sm">
                    {{ formatRupiah(shippingCost) }}
                  </strong>
                </div>

                <div class="border-t border-dashed border-[#e5d8ca] pt-5">
                  <div class="flex items-start justify-between gap-4">
                    <div>
                      <p class="text-sm font-bold">
                        Total Pembayaran
                      </p>
                      <p class="mt-1 text-xs text-[#a49a90]">
                        Termasuk ongkos kirim
                      </p>
                    </div>

                    <strong class="max-w-[60%] wrap-break-word text-right text-xl font-bold leading-tight text-[#795238]">
                      {{ formatRupiah(grandTotal) }}
                    </strong>
                  </div>
                </div>
              </div>

              <div class="mt-6 rounded-xl bg-[#faf6f1] p-4">
                <p class="text-xs leading-5 text-[#82766c]">
                  Total pembayaran dihitung dari subtotal produk ditambah
                  biaya pengiriman yang dipilih.
                </p>
              </div>

              <div
                v-if="errorMessage"
                class="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700"
              >
                {{ errorMessage }}
              </div>

              <button
                type="button"
                class="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#795238] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#60402c] focus:outline-none focus:ring-4 focus:ring-[#795238]/20"
                @click="submitOrder"
              >
                Buat Pesanan
                <span>→</span>
              </button>

              <p class="mt-4 text-center text-xs leading-5 text-[#82766c]">
                Pastikan seluruh informasi pesanan dan pengiriman
                sudah benar sebelum melanjutkan.
              </p>
            </div>
          </section>

          <div class="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#eadfd3] bg-white p-4 text-xs text-[#82766c]">
            <span>🔒</span>
            <span>Informasi pesanan dijaga dengan aman.</span>
          </div>
        </aside>
      </div>
    </main>

    <!-- FOOTER -->
    <footer class="mt-12 border-t border-[#eadfd3] bg-white">
      <div class="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-7 text-center text-xs text-[#82766c] sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>© 2026 KAKAO</p>
        <p>Sistem Informasi Manajemen Produsen Kakao</p>
      </div>
    </footer>
  </div>
</template>
