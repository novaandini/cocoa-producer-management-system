
<script setup>
import { reactive, ref } from 'vue'
import CustomerSidebar from '../../components/customer/CustomerSidebar.vue'
import CustomerHeader from '../../components/customer/CustomerHeader.vue'

// Data profil dari localStorage
const profile = reactive({
  name: localStorage.getItem('customerName') || '',
  email: localStorage.getItem('customerEmail') || '',
  phone: localStorage.getItem('customerPhone') || '',
  company: localStorage.getItem('customerCompany') || '',
  npwp: localStorage.getItem('customerNpwp') || '',
  address: localStorage.getItem('customerAddress') || '',
  publishCompany: localStorage.getItem('publishCompany') === 'true'
})

const password = reactive({
  old: '',
  new: '',
  confirm: ''
})

const message = ref('')
const messageType = ref('success')

// Menyimpan informasi profil
function saveProfile() {
  if (!profile.company.trim()) {
    profile.publishCompany = false
  }

  localStorage.setItem('customerName', profile.name)
  localStorage.setItem('customerEmail', profile.email)
  localStorage.setItem('customerPhone', profile.phone)
  localStorage.setItem('customerCompany', profile.company)
  localStorage.setItem('customerNpwp', profile.npwp)
  localStorage.setItem('customerAddress', profile.address)
  localStorage.setItem('publishCompany', String(profile.publishCompany))

  messageType.value = 'success'
  message.value = 'Informasi profil berhasil disimpan. Data dapat digunakan pada halaman Checkout.'
}

// Validasi perubahan password
function changePassword() {
  if (!password.old || !password.new || !password.confirm) {
    messageType.value = 'error'
    message.value = 'Lengkapi seluruh kolom password terlebih dahulu.'
    return
  }

  if (password.new.length < 8) {
    messageType.value = 'error'
    message.value = 'Password baru minimal terdiri dari 8 karakter.'
    return
  }

  if (password.new !== password.confirm) {
    messageType.value = 'error'
    message.value = 'Konfirmasi password baru tidak cocok.'
    return
  }

  messageType.value = 'success'
  message.value = 'Validasi berhasil. Penyimpanan password memerlukan backend.'

  password.old = ''
  password.new = ''
  password.confirm = ''
}
</script>

<template>
  <div class="min-h-screen bg-[#fffdf9] md:flex">
    <CustomerSidebar active-menu="profile" />

    <main class="min-w-0 flex-1">
      <CustomerHeader />

      <div class="space-y-7 p-5 sm:p-8 lg:p-10">

        <!-- Page Heading -->
        <div>
          <p class="text-xs font-semibold uppercase tracking-[2px] text-[#a16b43]">
            Pengaturan Akun
          </p>

          <h2 class="mt-2 font-[Georgia,serif] text-2xl font-bold text-[#3b2416] sm:text-3xl">
            Profil Akun
          </h2>

          <p class="mt-2 text-sm text-[#82766c]">
            Kelola informasi pribadi dan perusahaan untuk kebutuhan transaksi.
          </p>
        </div>

        <!-- Personal Information -->
        <form
          @submit.prevent="saveProfile"
          class="space-y-6 rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-7"
        >
          <div class="border-b border-[#f0e8df] pb-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-[#a16b43]">
              Bagian 01
            </p>

            <h3 class="mt-2 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
              Data Pribadi / Penanggung Jawab
            </h3>

            <p class="mt-1 text-xs text-[#82766c]">
              Informasi pribadi yang digunakan untuk komunikasi dan pemesanan.
            </p>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">

            <!-- Full Name -->
            <label class="text-xs font-semibold text-[#3b2416]">
              Nama Lengkap
              <span class="text-red-500">*</span>

              <input
                v-model="profile.name"
                type="text"
                required
                placeholder="Masukkan nama lengkap"
                class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
              />
            </label>

            <!-- Email -->
            <label class="text-xs font-semibold text-[#3b2416]">
              Alamat Email
              <span class="text-red-500">*</span>

              <input
                v-model="profile.email"
                type="email"
                required
                placeholder="nama@email.com"
                class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
              />
            </label>

            <!-- Phone -->
            <label class="text-xs font-semibold text-[#3b2416] sm:col-span-2">
              Nomor Telepon / WhatsApp

              <input
                v-model="profile.phone"
                type="tel"
                placeholder="08xxxxxxxxxx"
                class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
              />
            </label>

            <!-- Address -->
            <label class="text-xs font-semibold text-[#3b2416] sm:col-span-2">
              Alamat Utama

              <textarea
                v-model="profile.address"
                rows="4"
                placeholder="Masukkan alamat lengkap, termasuk desa, kecamatan, kabupaten, dan kode pos."
                class="mt-2 w-full resize-y rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
              ></textarea>

              <span class="mt-2 block text-[11px] font-normal text-[#a39487]">
                Alamat ini dapat digunakan sebagai alamat awal pada halaman Checkout.
              </span>
            </label>
          </div>

          <!-- Company Information -->
          <div class="border-t border-[#f0e8df] pt-6">
            <p class="text-xs font-semibold uppercase tracking-wider text-[#a16b43]">
              Bagian 02
            </p>

            <h3 class="mt-2 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
              Data Perusahaan / Usaha
              <span class="font-sans text-xs font-normal text-[#a39487]">
                (Opsional)
              </span>
            </h3>

            <p class="mt-1 text-xs text-[#82766c]">
              Lengkapi informasi usaha jika melakukan pembelian atas nama perusahaan.
            </p>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">

            <!-- Company Name -->
            <label class="text-xs font-semibold text-[#3b2416] sm:col-span-2">
              Nama Perusahaan / Usaha

              <input
                v-model="profile.company"
                type="text"
                placeholder="Masukkan nama perusahaan atau usaha"
                class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
              />
            </label>

            <!-- NPWP -->
            <label class="text-xs font-semibold text-[#3b2416] sm:col-span-2">
              Nomor NPWP

              <input
                v-model="profile.npwp"
                type="text"
                placeholder="Masukkan nomor NPWP (opsional)"
                class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
              />
            </label>
          </div>

          <!-- Publication Permission -->
          <div
            class="rounded-lg border border-[#eadfd3] bg-[#fffdfa] p-4"
            :class="!profile.company.trim() ? 'opacity-60' : ''"
          >
            <label class="flex items-start gap-3">
              <input
                v-model="profile.publishCompany"
                type="checkbox"
                :disabled="!profile.company.trim()"
                class="mt-0.5 h-4 w-4 accent-[#795238] disabled:cursor-not-allowed"
              />

              <span class="text-xs leading-5 text-[#6e5c50]">
                <span class="font-semibold text-[#3b2416]">
                  Izin Publikasi Nama Perusahaan
                </span>

                <span class="mt-1 block">
                  Saya menyetujui nama perusahaan atau usaha ditampilkan kepada publik
                  pada halaman beranda.
                </span>

                <span
                  v-if="!profile.company.trim()"
                  class="mt-1 block text-[11px] text-[#a16b43]"
                >
                  Isi nama perusahaan terlebih dahulu untuk mengaktifkan pilihan ini.
                </span>
              </span>
            </label>
          </div>

          <!-- Save Profile -->
          <div class="flex justify-end border-t border-[#f0e8df] pt-5">
            <button
              type="submit"
              class="w-full rounded-lg bg-[#795238] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#3b2416] sm:w-auto"
            >
              Simpan Profil
            </button>
          </div>
        </form>

        <!-- Password Section -->
        <form
          @submit.prevent="changePassword"
          class="space-y-6 rounded-xl border border-[#eadfd3] bg-white p-5 sm:p-7"
        >
          <div class="border-b border-[#f0e8df] pb-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-[#a16b43]">
              Bagian 03
            </p>

            <h3 class="mt-2 font-[Georgia,serif] text-lg font-bold text-[#3b2416]">
              Ubah Kata Sandi
            </h3>

            <p class="mt-1 text-xs text-[#82766c]">
              Perbarui kata sandi untuk menjaga keamanan akun kamu.
            </p>
          </div>

          <div class="space-y-5">

            <!-- Old Password -->
            <label class="block text-xs font-semibold text-[#3b2416]">
              Kata Sandi Lama

              <input
                v-model="password.old"
                type="password"
                required
                autocomplete="current-password"
                placeholder="Masukkan kata sandi lama"
                class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
              />
            </label>

            <div class="grid gap-5 sm:grid-cols-2">

              <!-- New Password -->
              <label class="text-xs font-semibold text-[#3b2416]">
                Kata Sandi Baru

                <input
                  v-model="password.new"
                  type="password"
                  required
                  minlength="8"
                  autocomplete="new-password"
                  placeholder="Minimal 8 karakter"
                  class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
                />
              </label>

              <!-- Confirm Password -->
              <label class="text-xs font-semibold text-[#3b2416]">
                Konfirmasi Kata Sandi Baru

                <input
                  v-model="password.confirm"
                  type="password"
                  required
                  minlength="8"
                  autocomplete="new-password"
                  placeholder="Ulangi kata sandi baru"
                  class="mt-2 w-full rounded-lg border border-[#eadfd3] bg-[#fffdfa] px-4 py-3 text-sm font-normal text-[#3b2416] outline-none transition placeholder:text-[#b6a99e] focus:border-[#98633e]"
                />
              </label>
            </div>

            <p class="text-[11px] text-[#a39487]">
              Gunakan minimal 8 karakter untuk kata sandi baru.
            </p>
          </div>

          <!-- Save Password -->
          <div class="flex justify-end border-t border-[#f0e8df] pt-5">
            <button
              type="submit"
              class="w-full rounded-lg border border-[#795238] px-6 py-3 text-xs font-bold text-[#795238] transition hover:bg-[#f4ede4] sm:w-auto"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>

        <!-- Notification -->
        <div
          v-if="message"
          class="rounded-lg border p-4 text-xs leading-5"
          :class="
            messageType === 'success'
              ? 'border-[#d8e8d5] bg-[#f1f7ef] text-[#426b3e]'
              : 'border-[#f0d5d0] bg-[#fff3f1] text-[#a34438]'
          "
        >
          {{ message }}
        </div>

      </div>
    </main>
  </div>
</template>
