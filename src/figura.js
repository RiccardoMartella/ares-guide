import { reactive } from 'vue'
export const figura = reactive({ aperta: false, lista: [], i: 0 })
// Le vicine sono le figure visibili della stessa pagina, nell'ordine in cui si leggono.
export function apriFigura(a) {
  const tutte = [...document.querySelectorAll('main a[data-figura]')].filter(x => x === a || x.checkVisibility())   // quelle in una piega chiusa restano fuori
  figura.lista = tutte.map(x => { const i = x.querySelector('img'); return { f: x.getAttribute('href'), w: i.getAttribute('width'), h: i.getAttribute('height'), t: i.alt } })
  figura.i = tutte.indexOf(a)
  figura.aperta = true
}
