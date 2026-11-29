<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import PublicNavbar from './PublicNavbar.vue'
import PublicFooter from './PublicFooter.vue'
import PublicToast from './PublicToast.vue'
import BackToTop from './BackToTop.vue'
import { usePublicTheme } from '../../composables/usePublicTheme.js'

defineProps({ aboutHref: { type: String, default: '/about' } })
const { isDark } = usePublicTheme()
const content = ref(null)
let observer
onMounted(() => {
  // Tanpa IntersectionObserver atau bila pengguna mengurangi motion, konten tetap tampil normal.
  if (!('IntersectionObserver' in window) || !('animate' in Element.prototype) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.animate([
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' })
      observer.unobserve(entry.target)
    }
  }, { threshold: 0.08 })
  content.value?.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el))
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div :class="{ dark: isDark }" class="kakao-public flex min-h-screen flex-col bg-[#fbf8f3] dark:bg-[#302016] font-sans text-[#38271c] dark:text-[#f5e8d8] antialiased">
    <PublicNavbar :about-href="aboutHref" />
    <main ref="content" class="flex-1"><slot /></main>
    <PublicFooter :about-href="aboutHref" />
    <PublicToast />
    <BackToTop />
  </div>
</template>
