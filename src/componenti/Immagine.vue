<script setup>
// Le immagini si scaricano solo quando stanno per entrare nello schermo.
defineProps({ b: Object })
const base = import.meta.env.BASE_URL
</script>
<template><img :src="base + 'immagini/' + b.u" :width="b.w || undefined" :height="b.h || undefined" :alt="b.t" :style="b.style" loading="lazy" decoding="async"></template>
