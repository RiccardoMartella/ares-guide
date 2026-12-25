<script setup>
import Blocchi from './Blocchi.vue'
defineProps({ b: Object })
</script>
<template>
  <details class="piega" :class="b.c" :id="b.id">
    <summary><h3><Blocchi :v="b.h" /></h3><span><Blocchi :v="b.n" /></span></summary>
    <div class="dentro"><Blocchi :v="b.d" /></div>
  </details>
</template>
