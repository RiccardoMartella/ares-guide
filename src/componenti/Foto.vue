<script setup>
import { apriFigura } from '../figura.js'
import Blocchi, { verso } from './Blocchi.vue'
import Immagine from './Immagine.vue'
defineProps({ b: Object, nuda: Boolean })
const base = import.meta.env.BASE_URL
const tocco = e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); apriFigura(e.currentTarget) } }
</script>
<template>
  <a v-if="nuda" :href="base + 'immagini/' + b.u" data-figura @click="tocco"><Blocchi :v="b.f" /></a>
  <figure v-else :class="b.c">
    <RouterLink v-if="b.to" :to="verso(b.to)"><Immagine :b="b.i" /></RouterLink>
    <a v-else :href="base + 'immagini/' + b.i.u" data-figura @click="tocco"><Immagine :b="b.i" /></a>
    <figcaption v-if="b.f.length"><Blocchi :v="b.f" /></figcaption>
  </figure>
</template>
