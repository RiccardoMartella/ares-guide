<script setup>
// Sagome alla stessa scala: un quadretto è un metro.
import Immagine from './Immagine.vue'
import { verso } from './Blocchi.vue'
import { RouterLink } from 'vue-router'
defineProps({ b: Object })
const stile = q => ({ '--w': q.w, '--pad': q.pad, '--su': q.su, '--ch': q.ch })
</script>
<template>
  <div class="scena" :style="{ '--lm': b.lm, '--hm': b.hm, '--hmax': b.hmax }">
    <template v-for="(q, i) in b.p" :key="i">
      <span v-if="q.gruppo" class="gruppo">{{ q.gruppo }}</span>
      <component :is="q.to ? RouterLink : 'span'" v-else :to="q.to ? verso(q.to) : undefined" class="posto"><figure :class="q.c" :style="stile(q)"><Immagine :b="q.i" /><figcaption>{{ q.t }}</figcaption></figure></component>
    </template>
  </div>
</template>
