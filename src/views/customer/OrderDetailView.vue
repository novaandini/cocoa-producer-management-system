
<script setup>
import CustomerSidebar from '../../components/customer/CustomerSidebar.vue'
import CustomerHeader from '../../components/customer/CustomerHeader.vue'
import OrderStatusBadge from '../../components/customer/OrderStatusBadge.vue'
import PaymentStatusBadge from '../../components/customer/PaymentStatusBadge.vue'
import OrderTimeline from '../../components/customer/OrderTimeline.vue'
import OrderSummaryCard from '../../components/customer/OrderSummaryCard.vue'

const order = {
  id: 'ORD-2026-001',
  date: '25 November 2026',
  status: 'Diproses',
  payment: 'Paid',

  product: 'Cocoa Bean Grade A',
  grade: 'A',
  batch: 'BATCH-KK-001',
  weight: '50 kg',
  price: 'Rp50.000/kg',
  subtotal: 'Rp2.500.000',

  shipping: 'Rp25.000',
  total: 'Rp2.525.000',

  paymentMethod: 'Virtual Account BCA',
  paymentDeadline: '26 November 2026, 23.59 WITA',

  courier: 'JNE Cargo',
  tracking: 'JNE123456789',
  address: 'Jl. Raya Denpasar, Bali',
  estimatedArrival: '28–30 November 2026',
  shippingStatus: 'Pesanan sedang disiapkan',

  note: 'Mohon hubungi penerima sebelum pengiriman.',
  adminNote: 'Produk sedang melalui proses pengecekan kualitas.'
}

const timeline = [
  {
    title: 'Pesanan Dibuat',
    description: 'Pesanan berhasil dibuat oleh customer.',
    date: '25 November 2026',
    done: true
  },
  {
    title: 'Pembayaran Dikonfirmasi',
    description: 'Pembayaran telah diterima.',
    date: '25 November 2026',
    done: true
  },
  {
    title: 'Pesanan Diproses',
    description: 'Produk sedang disiapkan oleh penjual.',
    date: '26 November 2026',
    done: true
  },
  {
    title: 'Pesanan Dikirim',
    description: 'Pesanan akan dikirim melalui jasa ekspedisi.',
    done: false
  },
  {
    title: 'Pesanan Selesai',
    description: 'Pesanan telah diterima oleh customer.',
    done: false
  }
]
</script>

<template>
  <div class="min-h-screen bg-[#fffdf9] md:flex">
    <CustomerSidebar active-menu="orders" />

    <main class="min-w-0 flex-1">
      <CustomerHeader />

      <div class="space-y-7 p-5 sm:p-8 lg:p-10">

        <!-- Page Heading -->
        <div>
          <a
            href="/customer/orders"
            class="text-xs font-semibold text-[#98633e] transition hover:underline"
          >
            ← Kembali ke Pesanan
          </a>

          <div class="mt-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[2px] text-[#a16b43]">
                Informasi Pembelian
              </p>

              <h2 class="mt-2 font-[Georgia,serif] text-2xl font-bold text-[#3b2416] sm:text-3xl">
                Detail Pesanan
              </h2>

              <p class="mt-2 text-xs text-[#82766c]">
                {{ order.id }} · {{ order.date }}
              </p>
            </div>

            <OrderStatusBadge :status="order.status" />
          </div>
        </div>

        <!-- Order Status -->
        <section class="rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-6">
          <h3 class="font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
            Status Pesanan
          </h3>

          <div class="mt-5 grid gap-5 sm:grid-cols-2">
            <div class="rounded-lg bg-[#fffdfa] p-4">
              <p class="text-xs text-[#82766c]">Status Pesanan</p>
              <div class="mt-2">
                <OrderStatusBadge :status="order.status" />
              </div>
            </div>

            <div class="rounded-lg bg-[#fffdfa] p-4">
              <p class="text-xs text-[#82766c]">Status Pembayaran</p>
              <div class="mt-2">
                <PaymentStatusBadge :status="order.payment" />
              </div>
            </div>
          </div>
        </section>

        <div class="grid gap-6 xl:grid-cols-3">

          <!-- Left Content -->
          <div class="space-y-6 xl:col-span-2">

            <!-- Payment Information -->
            <section class="rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-6">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-semibold uppercase tracking-wider text-[#a16b43]">
                    Informasi Transaksi
                  </p>
                  <h3 class="mt-2 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
                    Pembayaran
                  </h3>
                </div>

                <PaymentStatusBadge :status="order.payment" />
              </div>

              <div class="mt-5 rounded-lg bg-[#f8f2eb] p-4">
                <p class="text-xs text-[#82766c]">
                  Total Tagihan
                </p>

                <p class="mt-2 text-2xl font-bold text-[#795238]">
                  {{ order.total }}
                </p>
              </div>

              <div class="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p class="text-xs text-[#82766c]">Metode Pembayaran</p>
                  <p class="mt-1 text-sm font-semibold text-[#3b2416]">
                    {{ order.paymentMethod }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-[#82766c]">Batas Waktu Pembayaran</p>
                  <p class="mt-1 text-sm font-semibold text-[#3b2416]">
                    {{ order.paymentDeadline }}
                  </p>
                </div>
              </div>

              <p class="mt-5 border-t border-[#f0e8df] pt-4 text-xs leading-5 text-[#82766c]">
                Informasi pembayaran pada halaman ini masih berupa data simulasi.
                Status transaksi nantinya akan diperbarui melalui integrasi Midtrans.
              </p>

              <button
                v-if="order.payment === 'Pending'"
                type="button"
                class="mt-5 w-full rounded-lg bg-[#795238] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#3b2416] sm:w-auto"
              >
                Bayar Sekarang
              </button>
            </section>

            <!-- Product Information -->
            <section class="rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-6">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#a16b43]">
                Rincian Pembelian
              </p>

              <h3 class="mt-2 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
                Informasi Produk
              </h3>

              <div class="mt-5 overflow-x-auto">
                <table class="w-full min-w-130 text-left text-xs">
                  <thead>
                    <tr class="border-b border-[#eadfd3] text-[#82766c]">
                      <th class="pb-3 font-semibold">Produk</th>
                      <th class="pb-3 font-semibold">Batch</th>
                      <th class="pb-3 text-right font-semibold">Berat</th>
                      <th class="pb-3 text-right font-semibold">Harga/kg</th>
                      <th class="pb-3 text-right font-semibold">Subtotal</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr class="text-[#3b2416]">
                      <td class="py-4 font-semibold">
                        {{ order.product }}
                        <p class="mt-1 text-[10px] font-normal text-[#82766c]">
                          Grade {{ order.grade }}
                        </p>
                      </td>

                      <td class="py-4 text-[#82766c]">
                        {{ order.batch }}
                      </td>

                      <td class="py-4 text-right">
                        {{ order.weight }}
                      </td>

                      <td class="py-4 text-right">
                        {{ order.price }}
                      </td>

                      <td class="py-4 text-right font-bold text-[#795238]">
                        {{ order.subtotal }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <!-- Shipping Information -->
            <section class="rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-6">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#a16b43]">
                Informasi Pengiriman
              </p>

              <h3 class="mt-2 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
                Pengiriman & Pelacakan
              </h3>

              <div class="mt-5 rounded-lg bg-[#f8f2eb] p-4">
                <p class="text-xs text-[#82766c]">
                  Status Pengiriman
                </p>

                <p class="mt-1 text-sm font-bold text-[#795238]">
                  {{ order.shippingStatus }}
                </p>
              </div>

              <div class="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p class="text-xs text-[#82766c]">Ekspedisi / Kurir</p>
                  <p class="mt-1 text-sm font-semibold text-[#3b2416]">
                    {{ order.courier }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-[#82766c]">Nomor Resi</p>
                  <p class="mt-1 break-all text-sm font-semibold text-[#3b2416]">
                    {{ order.tracking }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-[#82766c]">Estimasi Tiba</p>
                  <p class="mt-1 text-sm font-semibold text-[#3b2416]">
                    {{ order.estimatedArrival }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-[#82766c]">Ongkos Kirim</p>
                  <p class="mt-1 text-sm font-semibold text-[#3b2416]">
                    {{ order.shipping }}
                  </p>
                </div>

                <div class="sm:col-span-2">
                  <p class="text-xs text-[#82766c]">Alamat Tujuan</p>
                  <p class="mt-1 text-sm font-semibold leading-6 text-[#3b2416]">
                    {{ order.address }}
                  </p>
                </div>
              </div>

              <button
                v-if="order.status === 'Dikirim'"
                type="button"
                class="mt-5 w-full rounded-lg bg-[#795238] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#3b2416] sm:w-auto"
              >
                Pesanan Diterima
              </button>
            </section>

            <!-- Order Timeline -->
            <section class="rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-6">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#a16b43]">
                Perjalanan Pesanan
              </p>

              <h3 class="mt-2 mb-6 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
                Riwayat Status Pesanan
              </h3>

              <OrderTimeline :steps="timeline" />
            </section>
          </div>

          <!-- Right Content -->
          <div class="space-y-5">

            <!-- Order Summary -->
            <OrderSummaryCard :order="order" />

            <!-- Notes -->
            <section class="rounded-xl border border-[#eadfd3] bg-white p-5">
              <h3 class="font-[Georgia,serif] font-bold text-[#3b2416]">
                Catatan Pembeli
              </h3>

              <p class="mt-3 text-xs leading-6 text-[#82766c]">
                {{ order.note }}
              </p>

              <div class="mt-5 border-t border-[#f0e8df] pt-4">
                <h3 class="font-[Georgia,serif] font-bold text-[#3b2416]">
                  Catatan Admin
                </h3>

                <p class="mt-3 text-xs leading-6 text-[#82766c]">
                  {{ order.adminNote }}
                </p>
              </div>
            </section>

            <!-- Help Information -->
            <section class="rounded-xl border border-[#eadfd3] bg-[#f8f2eb] p-5">
              <h3 class="text-sm font-bold text-[#3b2416]">
                Butuh Bantuan?
              </h3>

              <p class="mt-2 text-xs leading-5 text-[#82766c]">
                Hubungi penjual jika terdapat kendala terkait pembayaran,
                produk, atau proses pengiriman pesanan.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
