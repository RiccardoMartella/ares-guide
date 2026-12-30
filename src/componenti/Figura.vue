<script setup>
// La figura in grande: frecce per le vicine, Esc per chiudere.
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { figura } from '../figura.js'
const box = ref(null), vera = ref(false), rotta = useRoute()
const ora = computed(() => figura.lista[figura.i])
watch(() => figura.aperta, a => { if (a) box.value.showModal(); else if (box.value.open) box.value.close() })
watch(() => rotta.fullPath, () => { figura.aperta = false })
watch(ora, () => { vera.value = false })
const vai = d => { const n = figura.lista.length; figura.i = (figura.i + d + n) % n }
function tasti(e) { if (e.key === 'ArrowRight') vai(1); if (e.key === 'ArrowLeft') vai(-1) }
onMounted(() => box.value.addEventListener('close', () => { figura.aperta = false }))
</script>
<template>
  <dialog ref="box" class="figura-grande" aria-label="Figura in grande" @keydown="tasti" @click.self="figura.aperta = false">
    <template v-if="figura.aperta && ora">
      <img :class="{ vera }" @click="vera = !vera" :src="ora.f" :width="ora.w" :height="ora.h" :alt="ora.t">
      <div class="sotto-figura">
        <p v-if="!vera">{{ ora.t }}</p>
        <button class="tasto" type="button" :aria-pressed="vera" @click="vera = !vera">{{ vera ? 'Rimpicciolisci' : 'Ingrandisci' }}</button>
        <button v-if="figura.lista.length > 1" class="tasto" type="button" @click="vai(-1)">Precedente</button>
        <button v-if="figura.lista.length > 1" class="tasto" type="button" @click="vai(1)">Successiva</button>
        <button class="tasto" type="button" autofocus @click="figura.aperta = false">Chiudi</button>
      </div>
    </template>
  </dialog>
</template>
