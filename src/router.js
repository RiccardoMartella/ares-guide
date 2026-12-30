import { createRouter, createWebHashHistory } from 'vue-router'
import { pagine, spostate } from '@contenuto/indice.js'
import Pagina from './componenti/Pagina.vue'
import { PAGINA } from './mappa.js'
import { pronta } from './pronta.js'

// Un indirizzo della guida vecchia ("mondo.html#meteo") porta alla pagina che oggi ha quella parte.
function vecchio(p, hash) {
  const nome = p.replace(/\.html$/, '')
  const verso = spostate[nome + hash] ?? spostate[nome]
  if (verso !== undefined) { const [q, h] = verso.split('#'); return { path: '/' + q, hash: h ? '#' + h : '', replace: true } }
  if (nome !== p) return { path: '/' + (nome === 'index' ? '' : nome), hash, replace: true }
}

export default createRouter({
  history: createWebHashHistory(),
  routes: [{
    path: '/:p(.*)*', component: Pagina,
    beforeEnter: to => vecchio([].concat(to.params.p || []).join('/'), to.hash) ?? true,
    props: r => { const p = [].concat(r.params.p || []).join('/') || 'inizio'; return { nome: p.startsWith(PAGINA + '/') ? PAGINA : pagine[p] || p === 'inizio' ? p : 'manca' } },
  }],
  async scrollBehavior(to, da, prima) {
    if (to.path === da.path && to.hash === da.hash && !prima) return false
    const mappa = r => r.path.startsWith('/' + PAGINA)
    if (mappa(to) && mappa(da) && da.matched.length && !prima) return false      // sulla mappa cambia il punto, non la pagina
    await pronta(to.path)
    if (prima) return prima
    const el = to.hash && document.getElementById(decodeURIComponent(to.hash.slice(1)))
    return el ? { el, top: parseFloat(getComputedStyle(el).scrollMarginTop) || 16 } : { top: 0 }
  },
})
