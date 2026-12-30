<script setup>
import { reparti } from '@contenuto/indice.js'
import inizio from '@contenuto/inizio.json'
import InvitoMappa from './InvitoMappa.vue'
import Immagine from './Immagine.vue'
import Scena from './Scena.vue'
import Schiera from './Schiera.vue'
import Segno from './Segno.vue'
</script>
<template>
  <div class="apre">
    <figure class="grande"><Immagine :b="inizio.foto" /></figure>
    <div class="sotto"><h1>ARES</h1><p class="frase">{{ inizio.frase }}</p></div>
  </div>
  <InvitoMappa />
  <section class="parte">
    <h2>Che cosa cerchi</h2>
    <div class="campi">
      <article v-for="r in reparti" :key="r.id" class="campo-reparto">
        <Segno :quale="r.id" />
        <h3>{{ r.nome }}</h3>
        <p>{{ r.frase }}</p>
        <ul><li v-for="v in r.voci" :key="v.p"><RouterLink :to="'/' + v.p">{{ v.t }}</RouterLink></li></ul>
      </article>
    </div>
  </section>
  <section class="parte">
    <h2>Armature e macchine, alla stessa scala</h2>
    <Schiera><Scena :b="inizio.scena" /></Schiera>
    <p class="legenda">{{ inizio.legenda }}</p>
  </section>
</template>
