<script setup>
// Un gruppo di un elenco: sparisce quando il filtro non gli lascia niente.
import { computed, inject } from 'vue'
import { CHIAVE, filtrabili, siVede } from '../filtri.js'
import Blocchi from './Blocchi.vue'
const p = defineProps({ b: Object })
const filtri = inject(CHIAVE, null), dentro = filtrabili(p.b.f)
const vista = computed(() => !dentro.length || dentro.some(x => siVede(x, filtri)))
</script>
<template><component :is="b.t" :class="b.c" :id="b.id" :style="b.style" :hidden="!vista"><Blocchi :v="b.f" /></component></template>
