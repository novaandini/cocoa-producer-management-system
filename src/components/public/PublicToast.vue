<script setup>
import { onUnmounted, ref, watch } from 'vue'
import { usePublicToast } from '../../composables/usePublicToast.js'
const { toast, closeToast } = usePublicToast()
const hovered = ref(false)
const focused = ref(false)
let timer
function schedule() {
  clearTimeout(timer)
  if (toast.value && !hovered.value && !focused.value) timer = setTimeout(closeToast, 6500)
}
watch(toast, value => {
  if (!value) { hovered.value = false; focused.value = false }
})
watch([toast, hovered, focused], schedule, { immediate: true })
function onFocusOut(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) focused.value = false
}
onUnmounted(() => { clearTimeout(timer); closeToast() })
</script>

<template>
  <!-- Live region tetap terpasang agar perubahan dapat dibaca screen reader. -->
  <div class="pointer-events-none fixed top-24 right-3 left-3 z-[60] flex justify-end sm:right-6 sm:left-auto sm:w-96" aria-live="polite" aria-atomic="true">
    <Transition name="kakao-toast">
      <aside v-if="toast" class="pointer-events-auto w-full rounded-2xl border border-[#d9c7b5] dark:border-[#76533e] bg-white dark:bg-[#3e2a1f] p-4 text-[#3b2416] dark:text-[#fff0df] shadow-xl" @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="onFocusOut">
        <div class="flex items-start gap-3">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-full" :class="toast.type === 'success' ? 'bg-[#e8eedc] dark:bg-[#3b482e] text-[#43552c] dark:text-[#d2e4ae]' : 'bg-[#f1e7d8] dark:bg-[#493224] text-[#95613e] dark:text-[#e4ae7d]'">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="size-5"><path v-if="toast.type === 'success'" d="m5 12 4 4L19 6"/><path v-else d="M12 8v5m0 4h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z"/></svg>
          </span>
          <div class="min-w-0 flex-1"><p class="text-sm font-bold">{{ toast.title }}</p><p v-if="toast.description" class="mt-1 text-xs leading-relaxed text-[#715645] dark:text-[#e0c7b1]">{{ toast.description }}</p></div>
          <button type="button" aria-label="Tutup notifikasi" class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-[#f1e7d8] dark:hover:bg-[#493224]" @click="closeToast"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" class="size-4"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
        </div>
        <div v-if="toast.href" class="mt-3 flex justify-end border-t border-[#e6d9cb] dark:border-[#76533e] pt-3"><a :href="toast.href" class="text-xs font-semibold text-[#95613e] dark:text-[#e4ae7d] hover:underline underline-offset-4">{{ toast.linkLabel }} →</a></div>
      </aside>
    </Transition>
  </div>
</template>
