<script setup>
// Il terreno di un posto, disegnato dai suoi metri.
defineProps({ posto: Object, matrice: String, segreti: Boolean })
const punti = v => v.map(p => p.join(',')).join(' ')
</script>
<template>
  <g :transform="matrice">
    <template v-for="(d, i) in posto.disegno.filter(d => segreti || !d.segreto)" :key="i">
      <polygon v-if="d.area" :class="'m-' + d.s" :points="punti(d.area)" />
      <polyline v-else :class="'m-' + d.s" :points="punti(d.linea)" :style="d.largo && { strokeWidth: d.largo, vectorEffect: 'none' }" />
    </template>
  </g>
</template>
