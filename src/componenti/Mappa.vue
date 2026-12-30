<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { mappe } from '@contenuto/indice.js'
import { indirizzo, PAGINA, LATO, metri, passo, riunisci, vista } from '../mappa.js'
import { piatto } from '../piatto.js'
import Immagine from './Immagine.vue'
import SegnoMappa from './SegnoMappa.vue'
import Terreno from './Terreno.vue'

const base = import.meta.env.BASE_URL, p = defineProps({ b: Object }), rotta = useRoute(), router = useRouter()
const parti = computed(() => rotta.path.split('/').filter(Boolean))
const luogo = computed(() => p.b.posti.some(q => q.id === parti.value[1]) ? parti.value[1] : p.b.posti[0].id)
const posto = shallowRef(null), guasto = ref(false), segreti = ref(false), cerca = ref(''), scelti = ref([])

// ---------------------------------------------------------------- che cosa si vede
const aperti = computed(() => posto.value ? posto.value.punti.filter(q => segreti.value || !q.segreto) : [])
const nascosti = computed(() => posto.value ? posto.value.punti.filter(q => q.segreto).length : 0)
// "Nemici" e' ogni posto ostile, di qualunque tipo; sotto si sceglie la fazione.
const OSTILI = ['macchine', 'deriva', 'predoni'], fazioni = ref([])
const ostile = q => OSTILI.includes(q.chi), chiE = Object.fromEntries(p.b.fazioni.map(f => [f.id, f.nome]))
const eDi = (q, t) => t === 'nemici' ? ostile(q) && (!fazioni.value.length || fazioni.value.includes(q.chi)) : q.c === t
const chip = computed(() => p.b.tipi.filter(t => !['deriva', 'predoni'].includes(t.id) && conta.value[t.id]))
const conta = computed(() => Object.fromEntries(p.b.tipi.map(t => [t.id, aperti.value.filter(q => t.id === 'nemici' ? ostile(q) : q.c === t.id).length])))
const contaChi = computed(() => Object.fromEntries(p.b.fazioni.map(f => [f.id, aperti.value.filter(q => q.chi === f.id).length])))
const mondo = computed(() => !!posto.value?.sfondo)
const cambiaFazione = f => { fazioni.value = fazioni.value.includes(f) ? fazioni.value.filter(x => x !== f) : [...fazioni.value, f] }
const visibili = computed(() => {
  const parole = piatto(cerca.value.trim()).split(/\s+/).filter(Boolean)
  return aperti.value.filter(q => (!scelti.value.length || scelti.value.some(t => eDi(q, t))) && (!parole.length || parole.every(w => piatto(q.nome + ' ' + (q.sotto || '') + ' ' + (chiE[q.chi] || '') + ' ' + (q.nota || '') + ' ' + q.frasi.join(' ')).includes(w))))
})
const gruppi = computed(() => p.b.tipi.map(t => ({ ...t, punti: visibili.value.filter(q => q.c === t.id) })).filter(g => g.punti.length))
const punto = computed(() => posto.value?.punti.find(q => q.id === parti.value[2]))
const chiuso = computed(() => !!punto.value?.segreto && !segreti.value)
const sulla = computed(() => punto.value && !chiuso.value && !visibili.value.includes(punto.value) ? [...visibili.value, punto.value] : visibili.value)
const daDove = computed(() => luogo.value === 'quartiere' || luogo.value === 'poligono' ? luogo.value : undefined)
const cambia = t => { if (t === 'nemici') fazioni.value = []; scelti.value = scelti.value.includes(t) ? scelti.value.filter(x => x !== t) : [...scelti.value, t] }

// ---------------------------------------------------------------- dove si guarda: scala in punti per metro, spostamento in punti
const quadro = ref(null), scheda = ref(null), largo = ref(0), alto = ref(0), scala = ref(1), intero = ref(false), sx = ref(0), sy = ref(0), preso = ref(false)
const v = computed(() => posto.value && largo.value ? vista(posto.value, largo.value, segreti.value) : null)
const tipi = Object.fromEntries(p.b.tipi.map(t => [t.id, t.nome]))
// L'altezza segue la forma del posto: un campo lungo e basso non lascia mezzo riquadro vuoto.
const altezza = computed(() => {
  if (!v.value || intero.value) return undefined
  const giusta = largo.value * (v.value.y1 - v.value.y0) / (v.value.x1 - v.value.x0) + 16 + sotto.value, stretto = innerWidth < 992
  return Math.round(Math.min(Math.max(giusta, stretto ? 414 : 540), stretto ? Math.max(414, innerHeight - 342) : Math.max(560, innerHeight * .72))) + 'px'
})
// Sul telefono i tasti hanno il loro posto: una striscia sotto la pianta, o la colonna accanto se la pianta e' alta e stretta.
const sotto = computed(() => v.value && !v.value.ritto && innerWidth < 992 ? 50 : 0)
const minima = computed(() => v.value ? Math.min((largo.value - 16) / (v.value.x1 - v.value.x0), (alto.value - 16 - sotto.value) / (v.value.y1 - v.value.y0)) : 1)
const massima = computed(() => Math.max(posto.value?.zoom || 20, minima.value * 4))
const foglio = computed(() => v.value ? riunisci(sulla.value, scala.value, v.value, punto.value?.id, tipi, largo.value, posto.value.scritte, posto.value.lontano) : { segni: [], scritte: [], puntini: [] })
// Il disegno della terra: un'immagine sola, e quella grande arriva quando si guarda da vicino.
const fondo = computed(() => posto.value?.sfondo), vicino = ref(false)
watch([scala, fondo], () => { if (fondo.value && scala.value * fondo.value.largo * devicePixelRatio > 2600) vicino.value = true })
const lungo = computed(() => passo(scala.value))
const tutta = computed(() => scala.value <= minima.value * 1.01)

const dentro = (n, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, n))
function metti(s, x, y) {
  s = Math.min(massima.value, Math.max(minima.value, s))
  const q = v.value, w = largo.value, h = alto.value, bordo = 8
  // la mappa non scappa mai fuori dal riquadro; se ci sta tutta resta al centro
  scala.value = s
  if (s <= minima.value * 1.0001) { sx.value = (w - (q.x0 + q.x1) * s) / 2; sy.value = (h - sotto.value - (q.y0 + q.y1) * s) / 2; return }
  sx.value = dentro(x, w - q.x1 * s - Math.max(bordo, w * .4), -q.x0 * s + Math.max(bordo, w * .4))
  sy.value = dentro(y, h - q.y1 * s - Math.max(bordo, h * .4), -q.y0 * s + Math.max(bordo, h * .4))
}
let giro = 0
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function vola(s, bx, by, cx = largo.value / 2, cy = alto.value / 2) {
  cancelAnimationFrame(giro)
  s = Math.min(massima.value, Math.max(minima.value, s))
  const s0 = scala.value, m0 = [(cx - sx.value) / s0, (cy - sy.value) / s0], t0 = performance.now()
  const passi = t => {
    const k = calmo() ? 1 : Math.min(1, (t - t0) / 320), e = 1 - (1 - k) ** 3, z = s0 * (s / s0) ** e
    metti(z, cx - (m0[0] + (bx - m0[0]) * e) * z, cy - (m0[1] + (by - m0[1]) * e) * z)
    if (k < 1) giro = requestAnimationFrame(passi)
  }
  passi(calmo() ? t0 + 999 : t0)
}
const intera = () => v.value && vola(minima.value, (v.value.x0 + v.value.x1) / 2, (v.value.y0 + v.value.y1) / 2, undefined, (alto.value - sotto.value) / 2)
function zoom(f, cx = largo.value / 2, cy = alto.value / 2) { cancelAnimationFrame(giro); const s = Math.min(massima.value, Math.max(minima.value, scala.value * f)), k = s / scala.value; metti(s, cx - (cx - sx.value) * k, cy - (cy - sy.value) * k) }
const passoZoom = f => vola(scala.value * f, (largo.value / 2 - sx.value) / scala.value, (alto.value / 2 - sy.value) / scala.value)

// Porta un punto dove la scheda non lo copre: sul telefono la scheda sta in basso, sopra la mappa.
async function mostra(q, vicino = true) {
  await nextTick()
  if (!v.value) return
  const [x, y] = v.value.di(q.x, q.y), r = scheda.value, copre = r && getComputedStyle(r).position === 'absolute' ? r.offsetHeight : 0
  vola(vicino ? Math.max(scala.value, minima.value * 2.2) : scala.value, x, y, largo.value / 2, (alto.value - copre) / 2)
}
function apri(q) { router.replace(indirizzo(luogo.value, q.id)) }
function chiudi() { router.replace(indirizzo(luogo.value)); quadro.value?.focus({ preventScroll: true }) }

// ---------------------------------------------------------------- mouse, dita, tasti
const dita = new Map()
let inizio = null
const qui = e => { const r = quadro.value.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
function giu(e) {
  if (e.button > 0 || e.target.closest('button,a,.scheda-punto')) return
  cancelAnimationFrame(giro); quadro.value.setPointerCapture(e.pointerId); dita.set(e.pointerId, qui(e))
  inizio = dita.size === 1 ? { da: qui(e), mosso: false } : { ...inizio, mosso: true }
}
function muovi(e) {
  const prima = dita.get(e.pointerId)
  if (!prima) return
  const ora = qui(e)
  if (dita.size === 1) {
    if (!inizio.mosso && Math.hypot(ora[0] - inizio.da[0], ora[1] - inizio.da[1]) < 6) return
    if (!inizio.mosso) { inizio.mosso = preso.value = true }
    metti(scala.value, sx.value + ora[0] - prima[0], sy.value + ora[1] - prima[1])
  } else {
    const altro = [...dita].find(([k]) => k !== e.pointerId)[1]
    const f = Math.hypot(ora[0] - altro[0], ora[1] - altro[1]) / Math.max(1, Math.hypot(prima[0] - altro[0], prima[1] - altro[1]))
    zoom(f, (ora[0] + altro[0]) / 2, (ora[1] + altro[1]) / 2)
    metti(scala.value, sx.value + (ora[0] - prima[0]) / 2, sy.value + (ora[1] - prima[1]) / 2)
  }
  dita.set(e.pointerId, ora)
}
function su(e) {
  if (!dita.delete(e.pointerId)) return
  if (dita.size) return
  preso.value = false
  if (inizio.mosso || e.type === 'pointercancel') return
  const [x, y] = qui(e), vicini = v => v.map(s => [Math.hypot(s.x + sx.value - x, s.y + sy.value - y), s]).sort((a, b) => a[0] - b[0])[0]
  let g = vicini(foglio.value.segni)
  if (!g || g[0] > 22) g = vicini([...foglio.value.segni, ...foglio.value.puntini])      // un segno vince sui puntini che gli stanno sotto
  if (!g || g[0] > 28) { if (punto.value) chiudi(); return }
  if (g[1].punti.length === 1) return apri(g[1].punti[0])
  const b = g[1].punti.map(q => v.value.di(q.x, q.y)), xs = b.map(q => q[0]), ys = b.map(q => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys)
  const s = Math.min((largo.value - 90) / Math.max(w, .01), (alto.value - 110) / Math.max(h, .01))
  vola(Math.max(s, scala.value * 1.6), (Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2)
}
function rotella(e) {
  if (e.target.closest('.scheda-punto') || (e.deltaY > 0 && tutta.value)) return      // gia' tutta intera: la pagina scorre come sempre
  e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), ...qui(e))
}
function tasti(e) {
  if (e.target !== quadro.value) { if (e.key === 'Escape' && punto.value) chiudi(); return }
  const m = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key]
  if (m) metti(scala.value, sx.value + m[0], sy.value + m[1])
  else if (e.key === '+' || e.key === '=') passoZoom(1.5)
  else if (e.key === '-') passoZoom(1 / 1.5)
  else if (e.key === '0') intera()
  else if (e.key === 'Escape' && punto.value) chiudi()
  else return
  e.preventDefault()
}

// ---------------------------------------------------------------- un posto alla volta
let mio = 0
watch(luogo, async l => {
  const n = ++mio
  guasto.value = false; vicino.value = false; segreti.value = false; cerca.value = ''; scelti.value = []; fazioni.value = []
  try { const d = (await mappe[l]()).default; if (n !== mio) return; posto.value = d } catch { guasto.value = true; return }
  await nextTick(); misura(true)
  document.title = 'Mappa, ' + posto.value.nome + ' – ARES'
}, { immediate: true })
function misura(nuovo) {
  if (!quadro.value) return
  const era = v.value?.ritto, piena = tutta.value
  largo.value = quadro.value.clientWidth; alto.value = quadro.value.clientHeight
  if (!v.value) return
  if (nuovo || piena || era !== v.value.ritto) { metti(minima.value, (largo.value - (v.value.x0 + v.value.x1) * minima.value) / 2, (alto.value - sotto.value - (v.value.y0 + v.value.y1) * minima.value) / 2); if (punto.value && !chiuso.value) mostra(punto.value) }
  else metti(scala.value, sx.value, sy.value)
}
watch(() => punto.value?.id, async id => {
  if (!id || chiuso.value) return
  await mostra(punto.value)
  const r = quadro.value.getBoundingClientRect()
  if (r.top < 60 || r.bottom > innerHeight + 40) quadro.value.scrollIntoView({ block: 'center', behavior: calmo() ? 'auto' : 'smooth' })
})
watch(segreti, async () => { await nextTick(); misura(!punto.value || chiuso.value); if (punto.value && !chiuso.value) mostra(punto.value) })
let occhio
onMounted(() => { occhio = new ResizeObserver(() => misura(false)); occhio.observe(quadro.value); quadro.value.addEventListener('wheel', rotella, { passive: false }) })
watch(intero, i => { document.documentElement.classList.toggle('mappa-intera', i) })
watch(() => rotta.path, r => { if (!r.startsWith('/' + PAGINA)) intero.value = false })
onBeforeUnmount(() => { intero.value = false; document.documentElement.classList.remove('mappa-intera'); occhio?.disconnect(); cancelAnimationFrame(giro) })
</script>

<template>
  <div class="mappa-pagina">
    <header class="inizio"><h1>{{ b.titolo }}</h1><p class="frase">{{ b.frase }}</p></header>

    <nav v-if="b.posti.length > 1" class="posti" aria-label="Posti">
      <RouterLink v-for="q in b.posti" :key="q.id" :to="indirizzo(q.id)" :class="{ previsto: q.previsto }" :aria-current="q.id === luogo ? 'page' : undefined">{{ q.nome }}<small v-if="q.previsto">in progetto</small></RouterLink>
    </nav>

    <p v-if="guasto">Questa mappa non si è caricata. Controlla la connessione e ricarica.</p>
    <div class="piano-mappa" :class="{ intero }" @keydown.esc="intero = punto ? intero : false">
      <div class="scelte-mappa">
      <div class="tipi" role="group" aria-label="Che cosa mostrare">
        <button v-for="t in chip" :key="t.id" type="button" :aria-pressed="scelti.includes(t.id)" @click="cambia(t.id)"><SegnoMappa :tipo="t.id" /><span>{{ t.nome }}</span><b>{{ conta[t.id] }}</b></button>
      </div>
      <template v-if="mondo && scelti.includes('nemici')">
        <div class="tipi di-chi" role="group" aria-label="Quali nemici">
          <button v-for="f in b.fazioni.filter(f => OSTILI.includes(f.id))" :key="f.id" type="button" :aria-pressed="fazioni.includes(f.id)" @click="cambiaFazione(f.id)"><SegnoMappa :tipo="f.id === 'macchine' ? 'nemici' : f.id" /><span>{{ f.nome }}</span><b>{{ contaChi[f.id] }}</b></button>
        </div>
        <p class="fisso">{{ b.fisso }}</p>
      </template>
      </div>

      <div ref="quadro" class="quadro-mappa" :class="{ preso, coperto: punto, ritto: v?.ritto }" :style="{ height: altezza }" tabindex="0" role="group" :aria-label="'Mappa: ' + (posto?.nome || '') + '. Frecce per spostarti, più e meno per ingrandire, zero per vederla tutta. Gli stessi punti sono nell’elenco.'"
        @pointerdown="giu" @pointermove="muovi" @pointerup="su" @pointercancel="su" @keydown="tasti">
        <template v-if="v && fondo"><img v-for="u in vicino ? [fondo.u, fondo.g] : [fondo.u]" :key="u" class="rilievo" :src="base + 'immagini/' + u" alt="" draggable="false" :style="{ width: fondo.w + 'px', height: fondo.h + 'px', transform: `translate(${sx + fondo.x0 * scala}px,${sy - fondo.sopra * scala}px) scale(${fondo.largo * scala / fondo.w})` }"></template>
        <svg v-if="v" aria-hidden="true"><g :transform="`translate(${sx} ${sy}) scale(${scala})`">
          <Terreno :posto="posto" :matrice="v.matrice" :segreti="segreti" />
          <g v-if="punto?.giro && !chiuso" :transform="v.matrice"><polyline class="m-giro" :points="[...punto.giro, ...(punto.giro.length > 2 ? [punto.giro[0]] : [])].map(q => q.join(',')).join(' ')" /></g>
        </g></svg>
        <div v-if="v" class="strato" aria-hidden="true" :style="{ transform: `translate(${sx}px,${sy}px)` }">
          <i v-for="s in foglio.puntini" :key="s.punti[0].id" class="puntino" :class="[s.punti[0].c, s.punti[0].chi, { previsto: s.punti[0].previsto }]" :style="{ left: s.x + 'px', top: s.y + 'px' }"></i>
          <span v-for="s in foglio.scritte" :key="s.nome + s.x" class="scritta-mappa" :class="{ grande: s.grande }" :style="{ left: s.x + 'px', top: s.y + 'px' }">{{ s.nome }}</span>
          <span v-for="g in foglio.segni" :key="g.punti[0].id" class="posto-segno" :class="{ scelto: g.solo }" :style="{ left: g.x + 'px', top: g.y + 'px', '--lato': LATO + 'px' }">
            <SegnoMappa v-if="g.capo || g.punti.length === 1" :tipo="g.punti[0].c" :chi="g.punti[0].chi" :previsto="g.punti[0].previsto" />
            <span v-else class="gruppo-segni">{{ g.punti.length }}<i><u v-for="t in b.tipi.filter(t => g.punti.some(q => q.c === t.id))" :key="t.id" :class="t.id"></u></i></span>
            <em v-if="g.nome" :class="'n-' + g.lato">{{ g.nome }}<small v-if="g.sotto">{{ g.sotto }}</small></em>
          </span>
        </div>
        <RouterLink v-if="luogo !== b.posti[0].id" class="indietro" :to="indirizzo(b.posti[0].id, daDove)">Torna al mondo</RouterLink>
        <div class="comandi-mappa">
          <button type="button" aria-label="Ingrandisci" :disabled="scala >= massima * .99" @click="passoZoom(1.7)">+</button>
          <button type="button" aria-label="Rimpicciolisci" :disabled="tutta" @click="passoZoom(1 / 1.7)">−</button>
          <button type="button" class="tutta" :aria-label="intero ? 'Esci dallo schermo intero' : 'Schermo intero'" @click="intero = !intero"><template v-if="intero">Esci</template><template v-else><span>Schermo intero</span><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5" fill="none" stroke="currentColor" stroke-width="2.4" /></svg></template></button>
          <button type="button" class="tutta" :disabled="tutta" @click="intera">Tutta</button>
        </div>
        <span class="metro" aria-hidden="true" :style="{ width: lungo * scala + 'px' }"><b>{{ metri(lungo) }}</b></span>
      </div>

      <div class="accanto">
        <article v-if="punto && chiuso" ref="scheda" class="scheda-punto"><div class="testo-scheda"><h2>Un segreto</h2><p>Questo punto svela qualcosa. Lo vuoi vedere?</p><p><button class="tasto" type="button" @click="segreti = true">Mostra i segreti</button> <button class="tasto" type="button" @click="chiudi">Chiudi</button></p></div></article>
        <article v-else-if="punto" ref="scheda" :key="punto.id" class="scheda-punto" aria-live="polite">
          <div v-if="punto.foto" class="foto-scheda" :class="[punto.c, { intera: punto.fondo }]" :style="{ background: punto.fondo }"><Immagine :b="punto.foto" /></div>
          <button class="chiudi" type="button" aria-label="Chiudi la scheda" @click="chiudi">×</button>
          <div class="testo-scheda">
            <h2><SegnoMappa :tipo="punto.c" :chi="punto.chi" :previsto="punto.previsto" />{{ punto.nome }}</h2>
            <p v-if="punto.sotto" class="nota-punto">{{ punto.sotto[0].toUpperCase() + punto.sotto.slice(1) }}</p>
            <p v-if="punto.previsto || punto.nota" class="nota-punto"><template v-if="punto.previsto">In progetto: non è nel gioco. </template>{{ punto.nota }}</p>
            <p v-if="punto.chi" class="nota-punto">{{ mondo ? 'In mano a' : 'Fazione' }}: {{ chiE[punto.chi].toLowerCase() }}</p>
            <p v-for="f in punto.frasi" :key="f">{{ f }}</p>
            <p v-if="mondo && punto.chi === 'macchine'">{{ b.cielo }}</p>
            <p v-if="punto.entra"><RouterLink class="entra" :to="indirizzo(punto.entra)">Entra</RouterLink></p>
            <p v-if="punto.to"><RouterLink :to="{ path: '/' + punto.to.split('#')[0], hash: punto.to.includes('#') ? '#' + punto.to.split('#')[1] : '' }">{{ punto.leggi }}</RouterLink></p>
          </div>
        </article>
      </div>

      <section v-if="mondo" class="fazioni" aria-labelledby="chi-tiene">
        <h2 id="chi-tiene">Chi tiene i posti</h2>
        <dl><div v-for="f in b.fazioni" :key="f.id"><dt><SegnoMappa :tipo="{ macchine: 'nemici', persone: 'gente' }[f.id] || f.id" />{{ f.nome }}<b>{{ contaChi[f.id] }}</b></dt><dd>{{ f.testo }}</dd></div></dl>
      </section>

      <section v-if="posto" class="elenco-punti" aria-label="Tutti i punti">
        <p v-if="!punto" class="di-posto">{{ posto.frase }}</p>
        <label class="cerca-punto"><span>Cerca in questa mappa</span><input v-model="cerca" type="search" autocomplete="off"></label>
        <p class="quanti" role="status">{{ visibili.length === 1 ? '1 punto' : visibili.length + ' punti' }}<button v-if="nascosti" class="tasto" type="button" :aria-pressed="segreti" @click="segreti = !segreti">{{ segreti ? 'Nascondi i segreti' : 'Mostra i segreti' }}</button></p>
        <p v-if="!visibili.length">Nessun punto con queste parole. Cancella la ricerca o togli un filtro.</p>
        <template v-for="g in gruppi" :key="g.id">
          <h3>{{ g.nome }}</h3>
          <ul><li v-for="q in g.punti" :key="q.id"><RouterLink :to="indirizzo(luogo, q.id)" replace :aria-current="q.id === punto?.id ? 'true' : undefined"><SegnoMappa :tipo="q.c" :chi="q.chi" :previsto="q.previsto" /><span>{{ q.nome }}<small v-if="q.previsto || q.nota || q.sotto">{{ q.sotto && !q.previsto ? q.sotto + (q.nota ? ', ' + q.nota : '') : q.previsto ? 'In progetto' : q.nota }}</small></span></RouterLink></li></ul>
        </template>
      </section>
    </div>
  </div>
</template>
