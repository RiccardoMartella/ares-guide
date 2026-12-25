<script setup>
import { computed, inject, reactive, watch } from 'vue'
import { colpo, energia, muro } from '../colpo.js'
const p = defineProps({ b: Object })
const A = inject('dati-colpi').value, f = reactive({ arma: 0, colpo: A.armi[0].colpi[0], distanza: 40, muro: '', spessore: 0, macchina: p.b.sel.macchina[0][0] })
const n = (x, c = 0) => x.toLocaleString('it-IT', { maximumFractionDigits: c })
watch(() => f.arma, () => { f.colpo = A.armi[f.arma].colpi[0] })
watch(() => f.muro, () => { f.spessore = A.spessori[f.muro] || 0 })
const conto = computed(() => {
  const w = A.armi[f.arma], c = A.colpi[f.colpo], d = Math.max(0, +f.distanza || 0), s = Math.max(0, +f.spessore || 0) / 100
  const parte = energia(w, c, 0), arriva = c.max && d > c.max ? 0 : energia(w, c, d), passa = f.muro ? muro(arriva, c, A.muri, f.muro, s) : arriva
  return { c, d, parte, arriva, passa, pezzi: passa > 0 ? A.macchine[f.macchina].map(q => { const r = colpo(passa, w, c, q, A.mat); return { ...q, colpi: Math.max(1, Math.ceil(q.i / r.punti)), passa: r.passa } }) : [] }
})
</script>
<template>
  <div class="conto">
    <form class="calcolo" id="calcolo" @submit.prevent>
      <label>Arma<select v-model="f.arma" name="arma"><optgroup v-for="g in b.sel.arma" :key="g.g" :label="g.g"><option v-for="v in g.v" :key="v[0]" :value="+v[0]">{{ v[1] }}</option></optgroup></select></label>
      <label>Colpo<select v-model="f.colpo" name="colpo"><option v-for="i in A.armi[f.arma].colpi" :key="i" :value="i">{{ A.colpi[i].nome }}</option></select></label>
      <label>Distanza in metri<input v-model="f.distanza" name="distanza" type="number" min="0" max="3000"></label>
      <label>Muro in mezzo<select v-model="f.muro" name="muro"><option v-for="v in b.sel.muro" :key="v[0]" :value="v[0]">{{ v[1] }}</option></select></label>
      <label>Spessore in cm<input v-model="f.spessore" name="spessore" type="number" min="0" step="any" :disabled="!f.muro"></label>
      <label>Macchina<select v-model="f.macchina" name="macchina"><option v-for="v in b.sel.macchina" :key="v[0]" :value="v[0]">{{ v[1] }}</option></select></label>
      <p class="consiglio" id="arriva" role="status">
        Parte con <b>{{ n(conto.parte) }} J</b><template v-if="conto.c.n > 1"> per ogni proiettile, e sono {{ conto.c.n }}</template>.
        <template v-if="conto.arriva"> A {{ n(conto.d) }} m ne arrivano <b>{{ n(conto.arriva) }} J</b>.</template><template v-else> <b>A questa distanza non arriva:</b> vale fino a {{ n(conto.c.max) }} m.</template>
        <template v-if="f.muro && conto.arriva"><template v-if="conto.passa > 0"> Oltre il muro ne passano <b>{{ n(conto.passa) }} J</b>, il {{ n(conto.passa / conto.arriva * 100) }} %.</template><template v-else> <b>Il muro ferma il colpo.</b></template></template>
      </p>
    </form>
    <table class="esito">
      <thead><tr><th v-for="(t, i) in b.testa" :key="t" scope="col" :class="{ n: i === 1 }">{{ t }}</th></tr></thead>
      <tbody id="colpi">
        <tr v-for="q in conto.pezzi" :key="q.n"><th scope="row"><i class="segno" :class="q.c"></i> {{ q.n }}</th><td class="n"><b>{{ n(q.colpi) }}</b></td><td>{{ q.passa ? 'passa' : 'si ferma' }}</td></tr>
        <tr v-if="!conto.pezzi.length"><td colspan="3">Nessun danno: il colpo non arriva.</td></tr>
      </tbody>
    </table>
  </div>
</template>
