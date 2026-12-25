<script setup>
// Una riga di elenco: porta a una pagina, oppure si apre sul posto. Il dentro si disegna la prima volta che si apre.
import { computed, inject, ref } from 'vue'
import { CHIAVE, siVede } from '../filtri.js'
import Blocchi, { verso } from './Blocchi.vue'
const p = defineProps({ b: Object })
const filtri = inject(CHIAVE, null), vista = computed(() => siVede(p.b, filtri)), aperta = ref(false)
</script>
<template>
  <RouterLink v-if="b.to" class="riga nuda" :id="b.id" :to="verso(b.to)" :hidden="!vista">
    <span class="vista"><Blocchi :v="b.v" /></span><div><b><Blocchi :v="b.b" /></b><p><Blocchi :v="b.p" /></p></div><span class="lato"><Blocchi :v="b.l" /></span>
  </RouterLink>
  <details v-else class="riga" :id="b.id" :hidden="!vista" @toggle="e => { if (e.target.open) aperta = true }">
    <summary><span class="vista"><Blocchi :v="b.v" /></span><div><b><Blocchi :v="b.b" /></b><p><Blocchi :v="b.p" /></p></div><span class="lato"><Blocchi :v="b.l" /></span></summary>
    <div v-if="aperta" class="dentro"><Blocchi :v="b.d" /></div>
  </details>
</template>
