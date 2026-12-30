<script setup>
// Un segno della mappa: la forma e il disegno dicono che cos'e', il colore lo ripete. Vuoto e tratteggiato: in progetto.
defineProps({ tipo: String, previsto: Boolean, chi: String })
const SOLI = ['nemici', 'deriva', 'predoni', 'gente'], MARCHI = { macchine: 'M26-2l7 7-7 7-7-7z', deriva: 'M26-2c4 0 4 3 6 5s1 7-3 8-9 1-10-4 3-9 7-9z', predoni: 'M20-2l13 6-13 6z', persone: 'M26-2l7 6v7H19V4z' }
const FORME = {
  predoni: 'M4 2l26 10L12 19v11H4z',
  nessuno: 'M16 2a14 14 0 1 0 0 28 14 14 0 0 0 0-28z',
  mezzi: 'M16 1.500l13 5v10c0 7.500-6 11.500-13 14-7-2.500-13-6.500-13-14v-10z',
  aprire: 'M16 1l13 7.500v15L16 31 3 23.500v-15z',
  citta: 'M3 30V14l6-4V4h8v6l6 3v-3h6v20z',
  gente: 'M16 2l14 12v16H2V14z',
  deriva: 'M16 2c5 0 6 4 9 6s5 5 4 9-1 8-6 10-6 3-10 2-9-3-10-8 0-8 2-12 6-7 11-7z',
  luoghi: 'M16 2a14 14 0 1 0 0 28 14 14 0 0 0 0-28z',
  armi: 'M3 3h26v26H3z',
  banchi: 'M9 3h14l6 6v14l-6 6H9l-6-6V9z',
  nemici: 'M16 1l15 15-15 15L1 16z',
  trovare: 'M2 9l4-5h20l4 5v19H2z',
  ingressi: 'M5 30V13a11 11 0 0 1 22 0v17z',
  pericoli: 'M16 2l15 27H1z',
}
const DISEGNI = {
  predoni: 'M9 8.500l10 4-10 4z',
  nessuno: 'M11 16h10',
  mezzi: 'M11 23v-6l-2-1v-5h4V8.500h6V11h4v5l-2 1v6M16 17v6',
  aprire: 'M10.500 16H21M16.500 11l5 5-5 5',
  citta: 'M13 9v0M9 17v0M13 14v0M13 19v0M13 24v0M18 17v0M18 22v0M24 17v0M24 22v0M9 23v0',
  gente: 'M12.500 29v-8h7v8',
  deriva: 'M16 22v-6M16 16l-5-4M16 16l5-4M16 19l4 1.500',
  luoghi: 'M16 24s6-6.500 6-10.500a6 6 0 0 0-12 0c0 4 6 10.500 6 10.500zM16 11.800a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z',
  armi: 'M12.500 24V13c0-3 1.500-5 3.500-6.500 2 1.500 3.500 3.500 3.500 6.500v11zM12.500 20h7',
  banchi: 'M8 14h16M10.500 14v9M21.500 14v9M13 14v-4h6v4',
  nemici: 'M10 13.500l6-3.500 6 3.500-1.500 7L16 23l-4.500-2.500zM12.500 16h7',
  trovare: 'M2.500 12h27M13 12v5h6v-5',
  ingressi: 'M16 26V13M11.500 17.500L16 13l4.500 4.500',
  pericoli: 'M16 11.500v8M16 23.500v1.500',
}
</script>
<template><svg class="segno-mappa" :class="[tipo, chi, { previsto }]" viewBox="0 0 32 32" aria-hidden="true"><path class="forma" :d="FORME[tipo]" /><path class="disegno" :d="DISEGNI[tipo]" /><path v-if="MARCHI[chi] && !SOLI.includes(tipo)" class="marchio" :d="MARCHI[chi]" /></svg></template>
