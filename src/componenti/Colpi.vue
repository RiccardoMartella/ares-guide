<script setup>
// La tabella dei colpi di un calibro: si ordina per colonna, ogni colpo si apre.
import { computed, inject, reactive, ref } from 'vue'
import { CHIAVE, parole, siVede } from '../filtri.js'
import Blocchi from './Blocchi.vue'
const p = defineProps({ b: Object })
const filtri = inject(CHIAVE, null), per = ref(-1), giu = ref(true), aperti = reactive(new Set())
function ordina(i) { giu.value = per.value === i ? !giu.value : true; per.value = i }
const righe = computed(() => {
  if (per.value < 0) return p.b.r
  const v = r => r.celle[per.value - 1]?.v ?? null
  return [...p.b.r].sort((x, y) => { const a = v(x), c = v(y); return a === null ? (c === null ? 0 : 1) : c === null ? -1 : giu.value ? c - a : a - c })
})
const tocca = r => aperti.has(r) ? aperti.delete(r) : aperti.add(r)
</script>
<template>
  <table class="ordina">
    <thead v-if="b.th.length"><tr>
      <th v-for="(t, i) in b.th" :key="i" scope="col" :class="t.c" :aria-sort="per === i ? (giu ? 'descending' : 'ascending') : undefined">
        <button v-if="t.o" type="button" @click="ordina(i)"><Blocchi :v="t.f" /></button><Blocchi v-else :v="t.f" />
      </th>
    </tr></thead>
    <tbody v-for="r in righe" :key="parole(r.nome)" :hidden="!siVede(r, filtri)">
      <tr>
        <th scope="row"><button v-if="r.sotto.length" type="button" class="apri" :aria-expanded="aperti.has(r)" @click="tocca(r)"><Blocchi :v="r.nome" /></button><Blocchi v-else :v="r.nome" /></th>
        <td v-for="(c, i) in r.celle" :key="i" :class="c.c" :data-n="c.n"><Blocchi :v="c.f" /></td>
      </tr>
      <tr v-if="r.sotto.length" class="sotto" :hidden="!aperti.has(r)"><td :colspan="r.celle.length + 1"><Blocchi :v="r.sotto" /></td></tr>
    </tbody>
  </table>
</template>
