import { reactive } from 'vue'
import { piatto } from './piatto.js'

// Lo stato dei filtri di una pagina. Un blocco con "q" (testo da cercare) e "g" (scelte) si vede solo se risponde a tutto.
export const CHIAVE = Symbol('filtri')
export const nuovi = () => reactive({ testo: '', scelte: {}, stato: '', ordine: '' })
export function azzera(f) { f.testo = ''; f.scelte = {}; f.stato = ''; f.ordine = '' }

const testi = new WeakMap()
const testo = b => { if (!testi.has(b)) testi.set(b, piatto(b.q)); return testi.get(b) }
export function siVede(b, f) {
  if (!f || b.q === undefined) return true
  if (f.stato && b.g?.stato !== f.stato) return false
  for (const [k, v] of Object.entries(f.scelte)) if (v && !(' ' + (b.g?.[k] ?? '') + ' ').includes(' ' + v + ' ')) return false
  const q = piatto(f.testo.trim())
  return !q || q.split(/\s+/).every(w => testo(b).includes(w))
}

// Tutti i blocchi filtrabili dentro un pezzo di pagina.
export function filtrabili(v, out = []) {
  if (Array.isArray(v)) for (const x of v) filtrabili(x, out)
  else if (v && typeof v === 'object') {
    if (v.q !== undefined) out.push(v)
    else for (const k of ['f', 'd', 'r']) if (v[k]) filtrabili(v[k], out)
  }
  return out
}
export const parole = v => typeof v === 'string' ? v : Array.isArray(v) ? v.map(parole).join('') : v ? parole(v.f ?? '') : ''
