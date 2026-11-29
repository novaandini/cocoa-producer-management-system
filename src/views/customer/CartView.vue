
<script setup>
import { computed, ref } from 'vue'

const cartKey = 'customerCart'

const cart = ref([])

const selectedIds = ref([])

function loadCart() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(cartKey) || '[]')
    cart.value = Array.isArray(saved) ? saved : []
    selectedIds.value = cart.value.map(item => item.id)
  } catch {
    cart.value = []
    selectedIds.value = []
  }
}

function saveCart() {
  sessionStorage.setItem(cartKey, JSON.stringify(cart.value))
}

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value)
}

function updateQuantity(item, value) {
  const quantity = Math.max(
    1,
    Math.min(item.stock, Math.trunc(Number(value) || 1))
  )

  item.quantity_kg = quantity
  saveCart()
}

function increaseQuantity(item) {
  if (item.quantity_kg < item.stock) {
    item.quantity_kg++
    saveCart()
  }
}

function decreaseQuantity(item) {
  if (item.quantity_kg > 1) {
    item.quantity_kg--
    saveCart()
  }
}

function removeItem(id) {
  cart.value = cart.value.filter(item => item.id !== id)
  selectedIds.value = selectedIds.value.filter(itemId => itemId !== id)
  saveCart()
}

function toggleSelect(id) {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter(itemId => itemId !== id)
  } else {
    selectedIds.value.push(id)
  }
}

const allSelected = computed(() => {
  return cart.value.length > 0 &&
    cart.value.every(item => selectedIds.value.includes(item.id))
})

function toggleSelectAll() {
  selectedIds.value = allSelected.value
    ? []
    : cart.value.map(item => item.id)
}

const selectedItems = computed(() => {
  return cart.value.filter(item => selectedIds.value.includes(item.id))
})

const totalWeight = computed(() => {
  return selectedItems.value.reduce(
    (total, item) => total + item.quantity_kg,
    0
  )
})

const totalPrice = computed(() => {
  return selectedItems.value.reduce(
    (total, item) => total + item.price_per_kg * item.quantity_kg,
    0
  )
})

function checkout() {
  if (selectedItems.value.length === 0) {
    alert('Pilih minimal satu produk untuk melanjutkan checkout.')
    return
  }

  const role = localStorage.getItem('userRole')

  if (role !== 'CUSTOMER') {
    sessionStorage.setItem('redirectAfterLogin', 'cart')
    alert('Silakan login sebagai customer terlebih dahulu.')
    window.location.href = '/login'
    return
  }

  // Simpan seluruh produk yang dipilih untuk proses checkout.
  sessionStorage.setItem(
    'selectedProducts',
    JSON.stringify(selectedItems.value)
  )

  // Sementara untuk kompatibilitas dengan Checkout lama.
  sessionStorage.setItem(
    'selectedProduct',
    JSON.stringify({
      id: selectedItems.value[0].id,
      name: selectedItems.value[0].name,
      quantity_kg: selectedItems.value[0].quantity_kg
    })
  )

  window.location.href = '/checkout'
}

loadCart()
</script>

<template>
  <div class="cart-page">
    <header class="cart-header">
      <a href="/" class="cart-logo">
        <img src="/kakao-home/logo-kakao.png" alt="Logo KAKAO">
      </a>
      <a href="/products" class="back-link">← Lanjut Belanja</a>
    </header>

    <main class="cart-container">
      <div class="cart-heading">
        <p class="eyebrow">KERANJANG BELANJA</p>
        <h1>Keranjang Saya</h1>
        <p>Periksa kembali produk kakao yang ingin kamu pesan.</p>
      </div>

      <div v-if="cart.length === 0" class="empty-cart">
        <div class="empty-icon">🛒</div>
        <h2>Keranjang masih kosong</h2>
        <p>Yuk, pilih produk kakao yang ingin kamu pesan.</p>
        <a href="/products" class="primary-button">Lihat Produk</a>
      </div>

      <div v-else class="cart-layout">
        <section class="cart-list">
          <div class="cart-list-header">
            <label class="select-all">
              <input
                type="checkbox"
                :checked="allSelected"
                @change="toggleSelectAll"
              >
              Pilih Semua ({{ cart.length }} produk)
            </label>
          </div>

          <article
            v-for="item in cart"
            :key="item.id"
            class="cart-item"
          >
            <input
              class="item-checkbox"
              type="checkbox"
              :checked="selectedIds.includes(item.id)"
              @change="toggleSelect(item.id)"
            >

            <img
              class="item-image"
              :src="item.image"
              :alt="item.name"
            >

            <div class="item-information">
              <div class="item-top">
                <div>
                  <span class="item-category">{{ item.category }}</span>
                  <h3>{{ item.name }}</h3>
                  <p class="item-grade">Grade {{ item.grade }}</p>
                </div>
                <button
                  class="remove-button"
                  type="button"
                  @click="removeItem(item.id)"
                >
                  Hapus
                </button>
              </div>

              <p class="item-price">
                {{ formatRupiah(item.price_per_kg) }} <span>/ kg</span>
              </p>

              <div class="item-bottom">
                <div class="quantity-control">
                  <button
                    type="button"
                    @click="decreaseQuantity(item)"
                    :disabled="item.quantity_kg <= 1"
                  >−</button>

                  <input
                    type="number"
                    min="1"
                    :max="item.stock"
                    :value="item.quantity_kg"
                    @change="updateQuantity(item, $event.target.value)"
                  >

                  <button
                    type="button"
                    @click="increaseQuantity(item)"
                    :disabled="item.quantity_kg >= item.stock"
                  >+</button>
                </div>

                <div class="item-subtotal">
                  <span>Subtotal</span>
                  <strong>
                    {{ formatRupiah(item.price_per_kg * item.quantity_kg) }}
                  </strong>
                </div>
              </div>

              <p class="stock-information">
                Stok tersedia: {{ item.stock }} kg
              </p>
            </div>
          </article>
        </section>

        <aside class="cart-summary">
          <h2>Ringkasan Keranjang</h2>

          <div class="summary-row">
            <span>Produk dipilih</span>
            <strong>{{ selectedItems.length }} produk</strong>
          </div>

          <div class="summary-row">
            <span>Total berat</span>
            <strong>{{ totalWeight }} kg</strong>
          </div>

          <div class="summary-row">
            <span>Total harga barang</span>
            <strong>{{ formatRupiah(totalPrice) }}</strong>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-total">
            <span>Total sementara</span>
            <strong>{{ formatRupiah(totalPrice) }}</strong>
          </div>

          <button
            type="button"
            class="checkout-button"
            :disabled="selectedItems.length === 0"
            @click="checkout"
          >
            Lanjut ke Checkout →
          </button>

          <p class="summary-note">
            Biaya pengiriman akan dihitung pada halaman checkout.
          </p>
        </aside>
      </div>
    </main>

    <footer class="cart-footer">
      © 2026 KAKAO — Sistem Informasi Manajemen Produsen Kakao
    </footer>
  </div>
</template>

<style scoped>
.cart-page {
  min-height: 100vh;
  background: #fffdf9;
  color: #3b2416;
  font-family: Arial, Helvetica, sans-serif;
}

.cart-header {
  height: 76px;
  padding: 0 7%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: white;
  border-bottom: 1px solid #eadfd3;
}

.cart-logo img {
  width: 125px;
  height: 48px;
  object-fit: contain;
}

.back-link {
  color: #795238;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
}

.cart-container {
  max-width: 1180px;
  width: 90%;
  margin: 48px auto 70px;
}

.cart-heading {
  margin-bottom: 30px;
}

.eyebrow,
.item-category {
  color: #a16b43;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.cart-heading h1 {
  margin: 10px 0;
  font-family: Georgia, serif;
  font-size: 34px;
}

.cart-heading > p:last-child {
  color: #82766c;
  font-size: 14px;
}

.cart-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  align-items: start;
  gap: 24px;
}

.cart-list,
.cart-summary,
.empty-cart {
  background: white;
  border: 1px solid #eadfd3;
  border-radius: 12px;
}

.cart-list {
  overflow: hidden;
}

.cart-list-header {
  padding: 18px 22px;
  border-bottom: 1px solid #eadfd3;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 600;
}

input[type="checkbox"] {
  width: 17px;
  height: 17px;
  accent-color: #795238;
  cursor: pointer;
}

.cart-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 22px;
  border-bottom: 1px solid #f0e8df;
}

.cart-item:last-child {
  border-bottom: none;
}

.item-checkbox {
  margin-top: 8px;
  flex-shrink: 0;
}

.item-image {
  width: 112px;
  height: 112px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 9px;
  background: #f5eee7;
}

.item-information {
  min-width: 0;
  flex: 1;
}

.item-top,
.item-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.item-category {
  font-size: 10px;
}

.item-top h3 {
  margin: 6px 0;
  font-size: 17px;
}

.item-grade {
  margin: 0;
  color: #82766c;
  font-size: 12px;
}

.remove-button {
  border: none;
  background: none;
  color: #b54d42;
  cursor: pointer;
  font-size: 12px;
}

.item-price {
  margin: 14px 0;
  font-size: 14px;
  font-weight: 700;
}

.item-price span {
  color: #82766c;
  font-weight: 400;
}

.quantity-control {
  display: flex;
  align-items: center;
  border: 1px solid #eadfd3;
  border-radius: 7px;
  overflow: hidden;
}

.quantity-control button {
  width: 32px;
  height: 32px;
  border: none;
  background: #faf6f1;
  color: #795238;
  cursor: pointer;
  font-size: 18px;
}

.quantity-control button:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.quantity-control input {
  width: 48px;
  height: 32px;
  border: none;
  text-align: center;
  color: #3b2416;
  outline: none;
}

.quantity-control input::-webkit-inner-spin-button,
.quantity-control input::-webkit-outer-spin-button {
  -webkit-appearance: none;
}

.item-subtotal {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.item-subtotal span {
  color: #82766c;
  font-size: 11px;
}

.item-subtotal strong {
  font-size: 14px;
}

.stock-information {
  margin: 9px 0 0;
  color: #82766c;
  font-size: 11px;
}

.cart-summary {
  padding: 24px;
  position: sticky;
  top: 20px;
}

.cart-summary h2 {
  margin: 0 0 24px;
  font-family: Georgia, serif;
  font-size: 20px;
}

.summary-row,
.summary-total {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 17px 0;
  font-size: 13px;
}

.summary-row span,
.summary-total span {
  color: #82766c;
}

.summary-row strong {
  text-align: right;
}

.summary-divider {
  height: 1px;
  background: #eadfd3;
  margin: 22px 0;
}

.summary-total {
  align-items: center;
  font-weight: 700;
}

.summary-total strong {
  color: #795238;
  font-size: 19px;
  text-align: right;
}

.checkout-button,
.primary-button {
  display: block;
  width: 100%;
  padding: 14px;
  margin-top: 22px;
  border: none;
  border-radius: 7px;
  background: #795238;
  color: white;
  text-align: center;
  text-decoration: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.checkout-button:disabled {
  opacity: .45;
  cursor: not-allowed;
}

.summary-note {
  color: #82766c;
  font-size: 11px;
  line-height: 1.6;
  text-align: center;
}

.empty-cart {
  padding: 65px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
}

.empty-cart h2 {
  margin: 15px 0 8px;
  font-family: Georgia, serif;
}

.empty-cart p {
  color: #82766c;
  font-size: 14px;
}

.primary-button {
  width: auto;
  max-width: 190px;
  margin: 22px auto 0;
}

.cart-footer {
  padding: 24px 7%;
  border-top: 1px solid #eadfd3;
  color: #82766c;
  text-align: center;
  font-size: 12px;
}

@media (max-width: 800px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }

  .cart-summary {
    position: static;
  }
}

@media (max-width: 520px) {
  .cart-header {
    padding: 0 5%;
  }

  .cart-container {
    width: 92%;
    margin-top: 30px;
  }

  .cart-heading h1 {
    font-size: 28px;
  }

  .cart-item {
    gap: 10px;
    padding: 15px 10px;
  }

  .item-image {
    width: 76px;
    height: 76px;
  }

  .item-top h3 {
    font-size: 14px;
  }

  .item-bottom {
    flex-wrap: wrap;
  }

  .item-subtotal {
    align-items: flex-start;
  }
}
</style>
