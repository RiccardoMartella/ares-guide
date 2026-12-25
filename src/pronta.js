// La pagina arriva a pezzi: chi deve scorrere fino a un punto aspetta che ci sia.
const attese = new Map()
let ultima = ''
export const pronta = p => p === ultima ? Promise.resolve() : new Promise(ok => { attese.set(p, ok); setTimeout(ok, 4000) })
export function arrivata(p) { ultima = p; attese.get(p)?.(); attese.delete(p) }
export const partita = () => { ultima = '' }
