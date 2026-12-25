<script setup>
import Blocchi from './Blocchi.vue'
defineProps({ b: Object })
</script>
<template><dl class="fatti" :class="b.c"><div v-for="(r, i) in b.r" :key="i"><dt><Blocchi :v="r[0]" /></dt><dd><Blocchi :v="r[1]" /></dd></div></dl></template>
