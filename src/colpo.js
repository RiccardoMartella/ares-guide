// Preso da munizioni.js della guida: non cambiare a mano.
/* energia in joule dopo d metri; w l'arma, c il colpo */
function area(c) { return Math.PI * c.cal * c.cal / 4e6; }
function energia(w, c, d) { var v = Math.min(w.v * c.fv, c.vmax || 1e9) * Math.exp(-0.6125 * c.cd * area(c) / c.kg * d); return 0.5 * c.kg * v * v; }
/* energia che resta dopo un muro: K in MJ/m3, spessore in metri */
function muro(E, c, K, m, s) { return Math.max(0, E - K[m] * c.k[m] * 1e6 * area(c) * s); }
/* punti tolti a un pezzo di macchina, colpito dritto */
function colpo(E, w, c, p, mat) {
  var m = mat[p.m], serve = m[0] * c.pk * p.s * c.cal, passa = E > serve, x = (passa ? serve * 0.6 + 0.15 * (E - serve) : E * m[2]) / 1000 * m[1];
  if (/^Armour|^Structure$/.test(p.m)) { x *= c.pp; } else if (/^(Mechanism|Weapon|Power)$/.test(p.m)) { x *= c.gi; }
  if (c.n > 1) { x *= c.n * 0.6; }
  if (p.molle) { x *= 1 + (w.molle * c.mo - 1) * p.molle; }
  if (c.sc && /^(Electronics|Power)$/.test(p.m)) { x += c.sc * 6; }
  return { punti: x * p.x, passa: passa };
}
export { energia, muro, colpo }
