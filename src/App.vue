<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { piede } from '@contenuto/indice.js'
import Barra from './componenti/Barra.vue'
import Figura from './componenti/Figura.vue'

const menu = ref(false), rotta = useRoute()
watch(() => rotta.fullPath, () => { menu.value = false })
watch(menu, m => document.body.classList.toggle('menu-aperto', m))
function salta() { const m = document.getElementById('contenuto'); m.focus(); m.scrollIntoView() }
</script>

<template>
  <button class="salta" type="button" @click="salta">Vai al contenuto</button>
  <div class="barra-alta">
    <RouterLink class="marca" to="/">ARES</RouterLink>
    <button class="tasto" id="menu" type="button" :aria-expanded="menu" aria-controls="guida" @click="menu = !menu">{{ menu ? 'Chiudi' : 'Menu e ricerca' }}</button>
  </div>
  <div class="telaio">
    <Barra @keydown.esc="menu = false" />
    <main id="contenuto" tabindex="-1">
      <RouterView />
      <footer class="piede">{{ piede }}</footer>
    </main>
  </div>
  <Figura />
</template>
