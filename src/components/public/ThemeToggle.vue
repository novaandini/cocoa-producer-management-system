<script setup>
import { usePublicTheme } from '../../composables/usePublicTheme.js'
const { isDark, toggleTheme } = usePublicTheme()
</script>
<template>
  <button type="button" :aria-label="isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'" :title="isDark ? 'Mode terang' : 'Mode gelap'" :aria-pressed="isDark" class="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e3d5c6] dark:border-[#76533e] text-[#3b2416] dark:text-[#fff0df] transition hover:bg-[#f1e7d8] dark:hover:bg-[#493224] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#95613e] dark:focus-visible:outline-[#e4ae7d]" @click="toggleTheme">
    <svg v-if="!isDark" aria-hidden="true" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z"/></svg>
    <svg v-else aria-hidden="true" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
  </button>
</template>
