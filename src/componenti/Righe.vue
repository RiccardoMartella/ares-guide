<script setup>
import { computed, inject } from 'vue'
import { CHIAVE, parole } from '../filtri.js'
import { piatto } from '../piatto.js'
import Blocchi from './Blocchi.vue'
const p = defineProps({ b: Object })
const filtri = inject(CHIAVE, null)
const righe = p.b.f.filter(x => typeof x !== 'string')
const alto = b => Math.max(-1, ...(b.g?.rischio || '').split(' ').filter(Boolean).map(Number))
const MODI = { nome: b => piatto(parole(b.b)), foto: b => b.g?.foto ? 0 : 1, rischio: b => -alto(b) }
const ordinate = computed(() => {
  const m = MODI[filtri?.ordine]
  if (!m) return righe
  return righe.map((b, i) => [m(b), i, b]).sort((x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]).map(x => x[2])
})
</script>
<template><div class="righe" :id="b.id"><Blocchi :v="ordinate" /></div></template>
