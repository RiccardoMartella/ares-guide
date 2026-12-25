<script setup>
import { computed, inject } from 'vue'
import { CHIAVE, siVede } from '../filtri.js'
import Blocchi from './Blocchi.vue'
const p = defineProps({ b: Object })
const filtri = inject(CHIAVE, null), vista = computed(() => siVede(p.b, filtri))
</script>
<template><component :is="b.t" :class="b.c" :id="b.id" :hidden="!vista"><Blocchi :v="b.f" /></component></template>
