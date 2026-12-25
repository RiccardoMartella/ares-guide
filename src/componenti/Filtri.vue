<script setup>
import { computed, inject } from 'vue'
import { azzera, CHIAVE, siVede } from '../filtri.js'
import Stato from './Stato.vue'
defineProps({ b: Object })
const f = inject(CHIAVE), tutte = inject('filtrabili')
const quanti = computed(() => tutte.value.filter(x => siVede(x, f)).length)
</script>
<template>
  <form class="filtri" id="filtri" @submit.prevent>
    <label>Cerca<input id="f-testo" v-model="f.testo" type="search" :placeholder="b.es" autocomplete="off"></label>
    <label v-for="s in b.scelte" :key="s.n">{{ s.et }}
      <select v-if="s.ordina" id="f-ordine" v-model="f.ordine"><option v-for="v in s.voci" :key="v[0]" :value="v[0]">{{ v[1] }}</option></select>
      <select v-else :id="'f-' + s.n" :value="f.scelte[s.n] ?? ''" @change="f.scelte[s.n] = $event.target.value"><option v-for="v in s.voci" :key="v[0]" :value="v[0]">{{ v[1] }}</option></select>
    </label>
    <button class="tasto" type="button" @click="azzera(f)">Azzera</button>
    <span id="quanti" role="status">{{ quanti }} {{ quanti === 1 ? 'risultato' : 'risultati' }}</span>
    <fieldset v-if="b.stati.length">
      <legend>Stato</legend>
      <label v-for="s in b.stati" :key="s[0]"><input v-model="f.stato" type="radio" name="stato" :value="s[0]"><Stato v-if="s[0]" :b="{ s: s[0] }" /><template v-else>Tutti</template> {{ s[1] }}</label>
    </fieldset>
  </form>
</template>
