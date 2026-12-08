<script setup>
import BackToTop from '../../components/public/BackToTop.vue'
import ThemeToggle from '../../components/public/ThemeToggle.vue'
import PasswordField from '../../components/public/PasswordField.vue'
import { usePublicTheme } from '../../composables/usePublicTheme.js'
import { onMounted, ref } from 'vue'
import { resetPassword } from '../../services/auth.js'

const { isDark } = usePublicTheme()

const token = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const isSubmitting = ref(false)
const message = ref('')
const messageType = ref('')

onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  const queryToken = params.get('token')
  const queryEmail = params.get('email')
  if (queryToken) token.value = queryToken
  if (queryEmail) email.value = queryEmail
})

async function submitResetPassword() {
  if (isSubmitting.value) return
  message.value = ''
  messageType.value = ''

  if (!token.value.trim() || !email.value.trim()) {
    message.value = 'Token dan email wajib diisi.'
    messageType.value = 'error'
    return
  }
  if (password.value.length < 8) {
    message.value = 'Kata sandi minimal 8 karakter.'
    messageType.value = 'error'
    return
  }
  if (password.value !== passwordConfirmation.value) {
    message.value = 'Konfirmasi kata sandi tidak sama.'
    messageType.value = 'error'
    return
  }

  isSubmitting.value = true
  try {
    await resetPassword({
      token: token.value.trim(),
      email: email.value.trim(),
      password: password.value,
      password_confirmation: passwordConfirmation.value,
    })
    window.location.href = '/login?reset=1'
  } catch (error) {
    message.value = error?.message || 'Gagal mereset kata sandi.'
    messageType.value = 'error'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div :class="{ dark: isDark }" class="kakao-public min-h-screen bg-[#fbf8f3] dark:bg-[#302016] font-sans text-[#3b2416] dark:text-[#fff0df] antialiased">
    <header class="mx-auto flex max-w-7xl items-center justify-end gap-4 px-6 py-5 sm:px-10 lg:px-14">
      <a href="/login" class="group inline-flex items-center gap-2 text-xs font-semibold text-[#715645] dark:text-[#e0c7b1] transition hover:text-[#3b2416] dark:hover:text-[#fff0df] hover:underline hover:underline-offset-4">
        <span aria-hidden="true" class="transition-transform group-hover:-translate-x-1 motion-reduce:transform-none">←</span>
        Kembali ke Masuk
      </a>
      <ThemeToggle />
    </header>

    <main class="mx-auto grid max-w-7xl items-center gap-12 px-6 pt-4 pb-12 sm:px-10 md:grid-cols-[1fr_0.95fr] lg:gap-24 lg:px-14 lg:pt-8 lg:pb-16">
      <section aria-labelledby="reset-title" class="mx-auto w-full max-w-105 md:mx-0 lg:ml-10">
        <h1 id="reset-title" class="text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[0.99] font-black tracking-[-0.055em] text-[#3b2416] dark:text-[#fff0df]">
          Reset <span class="block font-serif font-normal italic tracking-[-0.045em] text-[#95613e] dark:text-[#e4ae7d]">kata sandi</span>
        </h1>
        <p class="mt-4 mb-7 text-sm leading-relaxed text-[#715645] dark:text-[#e0c7b1]">Masukkan token reset dan kata sandi baru Anda</p>

        <form id="resetPasswordForm" class="space-y-5" @submit.prevent="submitResetPassword">
          <div>
            <label for="resetToken" class="mb-2 block text-sm font-semibold">Token Reset</label>
            <input id="resetToken" v-model.trim="token" name="token" type="text" placeholder="Masukkan token dari email" required class="w-full rounded-xl border border-[#decebf] dark:border-[#76533e] bg-white dark:bg-[#3e2a1f] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#968477] dark:placeholder:text-[#c7ae99] focus:border-[#95613e] dark:focus:border-[#bb875f] focus:ring-2 focus:ring-[#95613e]/15 dark:focus:ring-[#e4ae7d]/15" />
          </div>
          <div>
            <label for="resetEmail" class="mb-2 block text-sm font-semibold">Email</label>
            <input id="resetEmail" v-model.trim="email" name="email" type="email" autocomplete="email" placeholder="Masukkan email" required class="w-full rounded-xl border border-[#decebf] dark:border-[#76533e] bg-white dark:bg-[#3e2a1f] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#968477] dark:placeholder:text-[#c7ae99] focus:border-[#95613e] dark:focus:border-[#bb875f] focus:ring-2 focus:ring-[#95613e]/15 dark:focus:ring-[#e4ae7d]/15" />
          </div>
          <PasswordField id="newPassword" v-model="password" label="Kata Sandi Baru" placeholder="Minimal 8 karakter" />
          <PasswordField id="confirmNewPassword" v-model="passwordConfirmation" label="Konfirmasi Kata Sandi Baru" placeholder="Ulangi kata sandi baru" />

          <button type="submit" :disabled="isSubmitting" class="w-full cursor-pointer rounded-xl bg-[#3b2416] dark:bg-[#805637] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#75482c] dark:hover:bg-[#96643e] disabled:cursor-not-allowed disabled:opacity-60">{{ isSubmitting ? 'Menyimpan...' : 'Simpan Kata Sandi Baru' }}</button>
        </form>

        <p v-if="message" role="status" aria-live="polite" class="mt-4 border-l-2 px-3 py-2 text-sm leading-relaxed" :class="messageType === 'error' ? 'border-red-700 dark:border-[#ffb8aa] bg-red-50 dark:bg-[#5a332c] text-red-800 dark:text-[#ffb8aa]' : 'border-[#627447] dark:border-[#91a765] bg-[#e8eedc] dark:bg-[#3b482e] text-[#43552c] dark:text-[#d2e4ae]'">{{ message }}</p>
      </section>

      <aside class="relative hidden min-w-0 md:block" aria-label="Foto buah kakao">
        <div class="relative mx-auto max-w-115 pl-5">
          <div class="absolute top-5 -left-2 h-full w-[93%] rounded-t-[48%] rounded-br-[40%] bg-[#e8eedc] dark:bg-[#3b482e]" aria-hidden="true"></div>
          <figure class="relative">
            <div class="aspect-[4/5] overflow-hidden rounded-t-[48%] rounded-br-[40%] rounded-bl-2xl bg-[#e6d9cb] dark:bg-[#6b4b37]">
              <img src="/kakao-home/login-kakao-matang.jpg" alt="Buah kakao matang berwarna merah, jingga, dan kuning di pohon" class="h-full w-full object-cover" />
            </div>
          </figure>
        </div>
      </aside>
    </main>
    <BackToTop />
  </div>
</template>
