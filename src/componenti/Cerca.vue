<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { reparti, pagine } from '@contenuto/indice.js'
import Segno from './Segno.vue'
import { PAGINA } from '../mappa.js'
import { piatto } from '../piatto.js'

const q = ref(''), aperta = ref(false), indice = shallowRef(null), campo = ref(null), scatola = ref(null)
const router = useRouter(), rotta = useRoute()
async function carica() {
  if (indice.value) return
  const { default: voci } = await import('@contenuto/cerca.json')
  indice.value = voci.map(([titolo, sotto, p, testo]) => ({ titolo, sotto, p, t: piatto(titolo), x: piatto([titolo, sotto, testo].join(' ')) }))
}
const nomi = Object.fromEntries(reparti.map(r => [r.id, r.nome]))
const esiti = computed(() => {
  const s = piatto(q.value.trim())
  if (s.length < 2 || !indice.value) return null
  const parole = s.split(/\s+/)
  const trovate = indice.value.filter(o => parole.every(w => o.x.includes(w) || o.x.replace(/-/g, '').includes(w.replace(/-/g, ''))))
  const peso = o => o.t === s ? 0 : o.t.startsWith(s) ? 1 : o.t.includes(parole[0]) ? 2 : 3
  return trovate.map(o => [peso(o), o]).sort((a, b) => a[0] - b[0]).slice(0, 30).map(([, o]) => {
    const id = pagine[o.p.startsWith(PAGINA) ? PAGINA : o.p.split('#')[0]]?.reparto
    return { ...o, id, reparto: nomi[id] }
  })
})
const visibili = computed(() => aperta.value && esiti.value !== null)
const verso = p => { const [a, h] = p.split('#'); return { path: '/' + a, hash: h ? '#' + h : '' } }
function apri() { carica(); aperta.value = true }
function tasti(e) {
  const dentro = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)
  if (e.key === '/' && !dentro && campo.value.offsetParent) { e.preventDefault(); campo.value.focus() }
  if (!visibili.value) return
  if (e.key === 'Escape') { aperta.value = false; campo.value.focus({ preventScroll: true }); aperta.value = false }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const l = [...scatola.value.querySelectorAll('.esiti a')], i = l.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)
    e.preventDefault(); (l[i] || campo.value).focus()
  }
  if (e.key === 'Enter' && document.activeElement === campo.value && esiti.value[0]) { router.push(verso(esiti.value[0].p)); aperta.value = false }
}
const fuori = e => { if (!scatola.value.contains(e.target)) aperta.value = false }
onMounted(() => { document.addEventListener('keydown', tasti); document.addEventListener('click', fuori) })
onBeforeUnmount(() => { document.removeEventListener('keydown', tasti); document.removeEventListener('click', fuori) })
watch(() => rotta.fullPath, () => nextTick(() => { aperta.value = false }))
</script>

<template>
  <div class="cerca" ref="scatola" role="search">
    <input ref="campo" id="cerca" v-model="q" type="search" placeholder="Cerca in tutta la guida" aria-label="Cerca in tutta la guida" autocomplete="off" @input="apri" @focus="apri">
    <ul v-if="visibili" class="esiti" id="esiti">
      <li v-for="o in esiti" :key="o.p + o.titolo">
        <RouterLink :to="verso(o.p)" @click="aperta = false">
          <Segno v-if="o.id" :quale="o.id" />
          <span>{{ o.titolo }}<small>{{ o.sotto }}</small></span>
          <span class="dove">{{ o.reparto }}</span>
        </RouterLink>
      </li>
      <li v-if="!esiti.length"><p>Nessun risultato. Prova con un codice (R-01), un nome (BASTION) o una parola in italiano o in inglese.</p></li>
    </ul>
  </div>
</template>
