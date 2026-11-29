<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
const visible = ref(false)
function updateVisibility() { visible.value = window.scrollY > 480 }
function goTop() {
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
onMounted(() => { updateVisibility(); window.addEventListener('scroll', updateVisibility, { passive: true }); window.addEventListener('pageshow', updateVisibility) })
onUnmounted(() => { window.removeEventListener('scroll', updateVisibility); window.removeEventListener('pageshow', updateVisibility) })
</script>
<template>
  <Transition name="kakao-toast">
    <button v-if="visible" type="button" aria-label="Kembali ke atas" title="Kembali ke atas" class="kakao-back-top fixed right-4 bottom-4 z-30 flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#b48a67] dark:border-[#bb875f] bg-[#3b2416] dark:bg-[#805637] text-white shadow-lg transition hover:bg-[#75482c] dark:hover:bg-[#96643e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#95613e] dark:focus-visible:outline-[#e4ae7d] sm:right-6 sm:bottom-6" @click="goTop"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="size-5"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>
  </Transition>
</template>
