<script>
// Disegna i blocchi dei contenuti: ogni tipo ("k") ha il suo componente, il resto sono tag semplici ("t").
import { defineComponent, h } from 'vue'
import { RouterLink } from 'vue-router'
import Calcolo from './Calcolo.vue'
import Colpi from './Colpi.vue'
import Fatti from './Fatti.vue'
import Filtrato from './Filtrato.vue'
import Filtri from './Filtri.vue'
import Foto from './Foto.vue'
import Immagine from './Immagine.vue'
import Insieme from './Insieme.vue'
import Mappa from './Mappa.vue'
import Piega from './Piega.vue'
import Riga from './Riga.vue'
import Righe from './Righe.vue'
import Scena from './Scena.vue'
import Schiera from './Schiera.vue'
import Stato from './Stato.vue'
import Tabella from './Tabella.vue'

const TIPI = { calcolo: Calcolo, colpi: Colpi, fatti: Fatti, filtri: Filtri, foto: Foto, img: Immagine, mappa: Mappa, piega: Piega, riga: Riga, scena: Scena, stato: Stato, tabella: Tabella }
const TAG = new Set('article b br dd div dl dt em figcaption figure h1 h2 h3 h4 header i kbd li ol p section small span strong table tbody td th thead time tr ul svg g path rect circle line text tspan symbol use polyline polygon ellipse defs button'.split(' '))
export const verso = p => { const [a, q] = p.split('#'); return { path: '/' + a, hash: q ? '#' + q : '' } }

export function disegna(v) {
  return v?.map((n, i) => {
    if (typeof n === 'string') return n
    if (n.k === 'a') return h(RouterLink, { to: verso(n.to), class: n.c, key: i, ...(n.muto ? { 'aria-hidden': 'true', tabindex: -1 } : {}) }, () => disegna(n.f))
    if (n.k === 'figura') return h(Foto, { b: n, nuda: true, key: i })
    if (n.k === 'calcolo-dati') return null
    if (TIPI[n.k]) return h(TIPI[n.k], { b: n, key: n.id ?? i })
    if (n.insieme) return h(Insieme, { b: n, key: n.id ?? i })
    if (n.q !== undefined) return h(Filtrato, { b: n, key: i })
    if (n.c === 'schiera') return h(Schiera, { key: i }, () => disegna(n.f))
    if (n.c === 'righe') return h(Righe, { b: n, key: i })
    if (!TAG.has(n.t)) throw new Error('tag non previsto: ' + n.t)
    return h(n.t, { class: n.c, id: n.id, style: n.style, key: i, ...n.a }, disegna(n.f))
  })
}
export default defineComponent({ props: { v: Array }, setup: p => () => disegna(p.v) })
</script>
