// I conti della mappa: dai metri del posto ai punti dello schermo, e i segni vicini riuniti in uno solo.
export const PAGINA = 'mappa-interattiva'
export const indirizzo = (posto, punto) => '/' + PAGINA + (posto ? '/' + posto : '') + (punto ? '/' + punto : '')

// "campo": x va avanti, y a sinistra. Su uno schermo stretto l'avanti sta in alto, su uno largo a destra: mai allo specchio.
export function vista(posto, largo, segreti) {
  const [a, b, c, d] = segreti && posto.riquadro_segreti || posto.riquadro, ritto = posto.assi === 'campo' && largo < 800
  const di = ritto ? (x, y) => [-y, -x] : (x, y) => [x, -y]
  const [p, q] = [di(a, b), di(c, d)]
  return { ritto, di, matrice: ritto ? 'matrix(0 -1 -1 0 0 0)' : 'matrix(1 0 0 -1 0 0)', x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), y0: Math.min(p[1], q[1]), y1: Math.max(p[1], q[1]) }
}

export const LATO = 30
// La parola sotto un gruppo: la zona di quasi tutti, se no il tipo di tutti.
function parola(punti, tipi) {
  const conta = {}
  for (const p of punti) if (p.zona) conta[p.zona] = (conta[p.zona] || 0) + 1
  const [zona, n] = Object.entries(conta).sort((a, b) => b[1] - a[1])[0] || ['', 0]
  if (n * 2 >= punti.length) return zona
  return punti.every(p => p.c === punti[0].c) ? tipi[punti[0].c].toLowerCase() : ''
}
// Segni che si toccherebbero diventano uno solo con il numero; quello scelto resta sempre da solo.
// Restituisce anche le scritte del terreno che restano leggibili.
// Dove i punti sono tanti (lontano), da lontano restano i segni dei posti piu' importanti; gli altri sono un puntino.
export function riunisci(punti, scala, v, scelto, tipi, largo, scritte, soglia) {
  const fatti = [], puntini = [], pochi = !(soglia && scala < soglia && punti.length > (largo < 500 ? 24 : 60))
  for (const p of [...punti].sort((a, b) => (b.id === scelto) - (a.id === scelto) || (a.primo || 9) - (b.primo || 9))) {
    const [bx, by] = v.di(p.x, p.y), x = bx * scala, y = by * scala
    if (!pochi && !p.primo && p.id !== scelto) { puntini.push({ x, y, punti: [p] }); continue }
    const g = fatti.find(g => !g.solo && Math.hypot(g.x - x, g.y - y) < LATO + 4)
    if (g?.capo) g.punti.push(p)
    else if (g) { g.punti.push(p); g.x += (x - g.x) / g.punti.length; g.y += (y - g.y) / g.punti.length }
    else fatti.push({ x, y, punti: [p], solo: p.id === scelto, capo: p.primo && p.nome })
  }
  // I nomi: sotto il segno, se no accanto, se no sopra. Prima quello scelto, poi i nemici, poi i gruppi, poi il resto; quello che si trova dentro le case solo da vicino.
  const aria = Math.max(6, (largo - (v.x1 - v.x0) * scala) / 2 - 4), da = v.x0 * scala - aria, a = v.x1 * scala + aria, lontano = (v.x1 - v.x0) * scala < largo * 1.7
  const tocca = r => r[0] < da || r[2] > a || presi.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])
  // sullo schermo stretto, da lontano, vicino ai posti da visitare restano solo i loro nomi
  const visita = largo < 500 && !pochi ? fatti.filter(g => g.capo && g.punti[0].primo === 1) : []
  const m = LATO / 2, presi = fatti.map(g => [g.x - m, g.y - m, g.x + m, g.y + m])
  const peso = g => g.solo ? 0 : g.capo ? g.punti[0].primo / 2 : g.punti.length > 1 ? 2 : g.punti[0].c === 'nemici' ? 1 : g.punti[0].previsto ? 4 : 3
  for (const g of [...fatti].sort((a, b) => peso(a) - peso(b) || b.punti.length - a.punti.length)) {
    const nome = g.capo ? g.capo + (g.punti.length > 1 && !visita.length ? ' +' + (g.punti.length - 1) : '') : g.punti.length > 1 ? parola(g.punti, tipi) : g.punti[0].nome
    if (visita.length && g.capo && g.punti[0].primo > 1 && !g.solo && visita.some(q => Math.hypot(q.x - g.x, q.y - g.y) < 84)) continue
    if (!nome || lontano && !g.solo && g.punti.length === 1 && g.punti[0].c === 'trovare') continue
    const sotto = g.capo || g.punti.length === 1 ? g.punti[0].sotto : ''
    // con la seconda riga, e se non ci sta senza
    for (const due of sotto ? [sotto, ''] : ['']) {
    if (g.nome) break
    const w = Math.max(nome.length * 7.4, due.length * 6.4) + 9, h = due ? 35 : 20
    const dove = { sotto: [g.x - w / 2, g.y + m + 1], destra: [g.x + m + 2, g.y - h / 2], sinistra: [g.x - m - 2 - w, g.y - h / 2], sopra: [g.x - w / 2, g.y - m - h - 1] }
    for (const k of g.solo ? ['sotto'] : Object.keys(dove)) {
      const [x, y] = dove[k], r = [x, y, x + w, y + h]
      if (!g.solo && tocca(r)) continue
      g.nome = nome; g.sotto = due; g.lato = k; presi.push(r)
      break
    }
    }
  }
  const libere = scritte.filter(s => !(visita.length && s.fino) && scala >= (s.da || 0) && !(scala >= s.fino)).map(s => { const [x, y] = v.di(s.x, s.y); return { nome: s.nome, grande: s.grande, x: x * scala, y: y * scala, w: s.nome.length * (s.grande ? 8.6 : 7.2) + 8 } })
    .filter(s => { const r = [s.x - s.w / 2, s.y - 9, s.x + s.w / 2, s.y + 9]; return !tocca(r) && presi.push(r) })
  return { segni: fatti, scritte: libere, puntini }
}

const PASSI = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]
export const passo = scala => PASSI.find(p => p * scala >= 56) || 5000
export const metri = m => m >= 1000 ? (m / 1000).toLocaleString('it') + ' km' : m + ' m'
