<script setup>
import Blocchi from './Blocchi.vue'
defineProps({ b: Object })
</script>
<template>
  <table :class="b.c">
    <caption v-if="b.cap">{{ b.cap }}</caption>
    <thead v-if="b.th.length"><tr><th v-for="(t, i) in b.th" :key="i" scope="col" :class="t.c"><Blocchi :v="t.f" /></th></tr></thead>
    <tbody><tr v-for="(r, i) in b.r" :key="i"><component :is="c.h ? 'th' : 'td'" v-for="(c, j) in r" :key="j" :class="c.c" :scope="c.h ? 'row' : undefined"><Blocchi :v="c.f" /></component></tr></tbody>
  </table>
</template>
