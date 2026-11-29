<script setup>
defineProps({ eyebrow: String, title: { type: String, required: true }, description: String })
</script>

<template>
  <div class="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
    <div class="max-w-2xl">
      <p v-if="eyebrow" class="mb-2 text-xs font-bold tracking-widest text-[#65764c] dark:text-[#b9cd8a] uppercase">{{ eyebrow }}</p>
      <h2 class="font-serif text-3xl leading-tight font-bold text-[#382419] dark:text-[#fff0df] sm:text-4xl">{{ title }}</h2>
      <p v-if="description" class="mt-3 text-sm leading-relaxed text-[#786a5f] dark:text-[#cfb6a2] sm:text-base">{{ description }}</p>
    </div>
    <slot />
  </div>
</template>
