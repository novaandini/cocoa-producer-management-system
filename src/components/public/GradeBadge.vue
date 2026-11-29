<script setup>
defineProps({ grade: { type: String, required: true } })
</script>

<template>
  <span class="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold" :class="grade === 'A' ? 'bg-[#e8efe0] dark:bg-[#3b482e] text-[#425632] dark:text-[#d2e4ae]' : grade === 'B' ? 'bg-[#f5e8d7] dark:bg-[#59402c] text-[#80532c] dark:text-[#f2cd9f]' : 'bg-[#eee9e2] dark:bg-[#514238] text-[#635549] dark:text-[#e0c7b1]'">Grade {{ grade }}</span>
</template>
