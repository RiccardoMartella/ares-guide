<script setup>
// La fila delle sagome. Se è più larga dello schermo sfuma dove continua e mostra i tasti per spostarla.
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
const z = ref(null), v = reactive({ serve: false, inizio: true, fine: true, gruppi: [] })
const dolce = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'
function vedi() { const e = z.value, m = e.scrollWidth - e.clientWidth; v.serve = m >= 8; v.inizio = e.scrollLeft < 4; v.fine = e.scrollLeft > m - 4 }
const passo = q => z.value.scrollBy({ left: z.value.clientWidth * q, behavior: dolce })
const va = g => z.value.scrollTo({ left: z.value.scrollLeft + g.getBoundingClientRect().left - z.value.getBoundingClientRect().left, behavior: dolce })
let occhio
onMounted(() => { v.gruppi = [...z.value.querySelectorAll('.gruppo')]; occhio = new ResizeObserver(vedi); occhio.observe(z.value); vedi() })
onBeforeUnmount(() => occhio.disconnect())
</script>
<template>
  <div class="sposta" :hidden="!v.serve">
    <span>Continua di lato</span>
    <button v-for="g in v.gruppi" :key="g.textContent" class="tasto" type="button" @click="va(g)">{{ g.textContent }}</button>
    <button class="tasto" type="button" aria-label="Indietro" :disabled="v.inizio" @click="passo(-.8)">←</button>
    <button class="tasto" type="button" aria-label="Avanti" :disabled="v.fine" @click="passo(.8)">→</button>
  </div>
  <div ref="z" class="schiera" :class="{ continua: v.serve && !v.fine }" @scroll.passive="vedi"><slot /></div>
</template>
