<script setup>
import { ref } from 'vue'
const radice = document.documentElement
const scura = ref(radice.dataset.luce ? radice.dataset.luce === 'scura' : matchMedia('(prefers-color-scheme:dark)').matches)
function cambia() {
  scura.value = !scura.value
  radice.dataset.luce = scura.value ? 'scura' : 'chiara'
  try { localStorage.setItem('ares-luce', radice.dataset.luce) } catch { /* vale per questa visita */ }
}
</script>
<template><div><button class="tasto" type="button" @click="cambia">{{ scura ? 'Tema chiaro' : 'Tema scuro' }}</button></div></template>
