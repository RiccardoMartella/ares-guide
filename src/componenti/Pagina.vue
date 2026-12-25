<script setup>
import { nextTick, provide, ref, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { pagine } from '@contenuto/indice.js'
import { azzera, CHIAVE, filtrabili, nuovi } from '../filtri.js'
import { arrivata, partita } from '../pronta.js'
import Blocchi from './Blocchi.vue'
import Inizio from './Inizio.vue'
import Manca from './Manca.vue'

const p = defineProps({ nome: String }), rotta = useRoute()
const blocchi = shallowRef(null), elenco = shallowRef([]), colpi = shallowRef(null), errore = ref(false), filtri = nuovi()
provide(CHIAVE, filtri); provide('filtrabili', elenco); provide('dati-colpi', colpi)

// Una riga chiusa o nascosta dal filtro si apre da sola quando un indirizzo porta lì.
async function apri() {
  let d = rotta.hash && document.getElementById(decodeURIComponent(rotta.hash.slice(1)))
  if (!d) return
  if (d.hidden || d.closest('[hidden]')) { azzera(filtri); await nextTick() }
  for (let e = d; e; e = e.parentElement?.closest('details')) if (e.tagName === 'DETAILS') e.open = true
}
let giro = 0
watch(() => p.nome, async nome => {
  const mio = ++giro
  partita(); blocchi.value = null; errore.value = false; azzera(filtri)
  const pg = pagine[nome]
  document.title = pg ? pg.t + ' – ARES' : 'ARES, manuale da campo'
  if (pg) {
    try {
      const v = (await pg.f()).default
      if (mio !== giro) return
      colpi.value = v.find(b => b.k === 'calcolo-dati')?.dati ?? null
      elenco.value = filtrabili(v)
      blocchi.value = v
    } catch { errore.value = true }
  }
  await nextTick(); await apri(); arrivata(rotta.path)
}, { immediate: true })
watch(() => rotta.hash, () => nextTick(apri))
// Un rimando alla parte già scritta nell'indirizzo la apre di nuovo.
function tocco(e) { const a = e.target.closest('a'); if (a && a.getAttribute('href') === '#' + rotta.fullPath && rotta.hash) { apri(); document.getElementById(rotta.hash.slice(1))?.scrollIntoView() } }
</script>

<template>
  <div class="pagina" @click="tocco">
    <Inizio v-if="nome === 'inizio'" />
    <Manca v-else-if="nome === 'manca'" />
    <p v-else-if="errore">Questa pagina non si è caricata. Controlla la connessione e ricarica.</p>
    <Blocchi v-else-if="blocchi" :key="nome" :v="blocchi" />
  </div>
</template>
