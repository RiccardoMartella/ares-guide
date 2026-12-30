<script setup>
// In prima pagina: il disegno vero di un posto, con i suoi segni, porta alla mappa.
import { onMounted, shallowRef } from 'vue'
import { mappe } from '@contenuto/indice.js'
import { indirizzo, vista } from '../mappa.js'
import SegnoMappa from './SegnoMappa.vue'
const posto = shallowRef(null), v = shallowRef(null), lato = 760, base = import.meta.env.BASE_URL
onMounted(async () => { try { const d = (await mappe.mondo()).default; v.value = vista(d, 2000, false); posto.value = d } catch { /* resta la scritta */ } })
</script>
<template>
  <RouterLink class="invito-mappa" :to="indirizzo()">
    <span class="scritta"><strong>Mappa interattiva</strong><span>Tutto il mondo, il quartiere e il poligono. Tocca un segno e vedi che cosa c’è.</span></span>
    <svg class="quadro-mappa-piccolo" :viewBox="v ? `${v.x0} ${v.y0} ${v.x1 - v.x0} ${v.y1 - v.y0}` : '0 0 400 300'" aria-hidden="true">
      <template v-if="posto"><image :href="base + 'immagini/' + posto.sfondo.u" :x="posto.sfondo.x0" :y="-posto.sfondo.sopra" :width="posto.sfondo.largo" :height="posto.sfondo.alto" />
        <g v-for="q in posto.punti.filter(q => q.primo)" :key="q.id" :transform="`translate(${v.di(q.x, q.y)[0] - lato / 2} ${v.di(q.x, q.y)[1] - lato / 2})`"><SegnoMappa :tipo="q.c" :previsto="q.previsto" :width="lato" :height="lato" /></g></template>
    </svg>
  </RouterLink>
</template>
