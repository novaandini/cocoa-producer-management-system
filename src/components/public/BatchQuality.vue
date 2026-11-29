<script setup>
import { computed } from 'vue'
const props = defineProps({ batch: { type: Object, default: null } })
const metrics = computed(() => [
  { label: 'Kadar air', value: props.batch?.moisture, color: 'bg-[#95613e] dark:bg-[#e4ae7d]' },
  { label: 'Tingkat fermentasi', value: props.batch?.fermentation, color: 'bg-[#627447] dark:bg-[#a8bd77]' },
  { label: 'Biji cacat', value: props.batch?.defects, color: 'bg-[#ad7954] dark:bg-[#c99472]' },
])
const isNumber = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100
const formatPercent = value => isNumber(value) ? `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value)}%` : '—'
</script>

<template>
  <section aria-labelledby="batch-quality-title" class="mb-6 rounded-2xl border border-[#e6d9cb] dark:border-[#76533e] bg-[#f1e7d8] dark:bg-[#493224] p-5 sm:p-7">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p class="text-xs font-semibold tracking-widest text-[#627447] dark:text-[#b9cd8a] uppercase">Visualisasi kualitas</p>
        <h3 id="batch-quality-title" class="mt-2 text-xl font-bold text-[#3b2416] dark:text-[#fff0df] sm:text-2xl">{{ batch ? batch.code : 'Belum ada batch terpilih' }}</h3>
      </div>
      <span v-if="batch" class="rounded-full px-3 py-1.5 text-xs font-semibold" :class="batch.passed ? 'bg-[#e8eedc] dark:bg-[#35412b] text-[#43552c] dark:text-[#d2e4ae]' : 'bg-red-50 dark:bg-[#5a332c] text-red-700 dark:text-[#ffb8aa]'">{{ batch.passed ? 'Lolos Uji Kualitas' : 'Belum lolos uji' }}</span>
    </div>
    <div v-if="batch" class="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-6">
      <div v-for="metric in metrics" :key="metric.label" class="min-w-0">
        <p class="text-xs font-semibold text-[#715645] dark:text-[#e0c7b1]">{{ metric.label }}</p>
        <p class="mt-2 text-2xl font-bold tabular-nums text-[#3b2416] dark:text-[#fff0df]" aria-live="polite">{{ formatPercent(metric.value) }}</p>
        <div v-if="isNumber(metric.value)" role="meter" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="metric.value" :aria-label="metric.label" class="mt-3 h-2 overflow-hidden rounded-full bg-[#dfcdbb] dark:bg-[#6b4b37]"><div class="kakao-quality-bar h-full rounded-full" :class="metric.color" :style="{ width: `${metric.value}%` }"></div></div>
        <p v-else class="mt-3 text-xs text-[#756356] dark:text-[#cfb6a2]">Parameter tidak dicantumkan.</p>
      </div>
    </div>
    <p v-else class="mt-4 text-sm text-[#715645] dark:text-[#e0c7b1]">Pilih batch yang tersedia pada tabel untuk melihat hasil pemeriksaannya.</p>
    <p class="mt-5 text-xs leading-relaxed text-[#756356] dark:text-[#cfb6a2]">Data simulasi. Panjang indikator menunjukkan persentase dari 0–100%, bukan skor kelayakan atau standar mutu resmi.</p>
  </section>
</template>
