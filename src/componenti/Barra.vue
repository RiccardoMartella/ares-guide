<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { reparti, pagine } from '@contenuto/indice.js'
import { PAGINA } from '../mappa.js'
import Segno from './Segno.vue'
import Cerca from './Cerca.vue'
import Luce from './Luce.vue'

const rotta = useRoute()
const taglio = Math.ceil(reparti.length / 2)
const meta = [reparti.slice(0, taglio), reparti.slice(taglio)]
const qui = computed(() => { const p = rotta.path.replace(/^\//, '').replace(/\/$/, ''); return p.startsWith(PAGINA) ? PAGINA : p })
const reparto = computed(() => pagine[qui.value]?.reparto)

// Ogni reparto resta come l'ha lasciato chi legge; quello della pagina aperta si apre da solo.
const CHIAVE = 'ares-reparti'
let ricordo = {}
try { ricordo = JSON.parse(localStorage.getItem(CHIAVE)) || {} } catch { /* senza memoria si parte da chiuso */ }
const scelti = reactive(ricordo)
const chiusoOra = ref(false)
watch(reparto, () => { chiusoOra.value = false })
const aperto = id => id === reparto.value ? !chiusoOra.value : !!scelti[id]
function cambia(id) {
  const ora = !aperto(id)
  if (id === reparto.value) chiusoOra.value = !ora
  scelti[id] = ora
  try { localStorage.setItem(CHIAVE, JSON.stringify(scelti)) } catch { /* resta per questa visita */ }
}
const attiva = v => v.p === qui.value || v.sotto?.some(s => s.p === qui.value || s.pagine?.includes(qui.value))
const sottoAttiva = s => s.p === qui.value || s.pagine?.includes(qui.value)
</script>

<template>
  <div class="guida" id="guida">
    <RouterLink class="marca" to="/">ARES<br>manuale da campo</RouterLink>
    <Cerca />
    <nav class="reparti" aria-label="Reparti">
      <!-- due meta' fisse: su uno schermo largo aprire un reparto non sposta quelli dell'altra colonna -->
      <div v-for="(gruppo, i) in meta" :key="i" class="meta">
      <section v-for="r in gruppo" :key="r.id" class="reparto" :class="{ aperto: aperto(r.id), qui: r.id === reparto }">
        <h2>
          <button type="button" :id="'capo-' + r.id" :aria-expanded="aperto(r.id)" :aria-controls="'voci-' + r.id" @click="cambia(r.id)">
            <Segno :quale="r.id" /><span class="nome">{{ r.nome }}</span>
            <span class="quante" :aria-label="r.quante + ' voci'">{{ r.quante }}</span>
          </button>
        </h2>
        <div class="tendina" :inert="!aperto(r.id)">
          <ul :id="'voci-' + r.id" :aria-labelledby="'capo-' + r.id">
            <li v-for="v in r.voci" :key="v.p">
              <RouterLink :to="'/' + v.p" :class="{ attiva: attiva(v) }" :aria-current="v.p === qui ? 'page' : undefined">{{ v.t }}</RouterLink>
              <ul v-if="v.sotto && attiva(v)" class="sottovoci">
                <li v-for="s in v.sotto" :key="s.t">
                  <RouterLink :to="s.p ? '/' + s.p : { path: '/' + v.p, hash: '#' + s.a }" :class="{ attiva: sottoAttiva(s) }" :aria-current="s.p === qui ? 'page' : sottoAttiva(s) ? 'true' : undefined">{{ s.t }}</RouterLink>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </section>
      </div>
    </nav>
    <Luce />
  </div>
</template>
