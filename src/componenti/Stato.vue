<script setup>
import { stati } from '@contenuto/indice.js'
defineProps({ b: Object })
</script>
<template><span class="stato" :class="b.s"><i></i>{{ stati[b.s] }}</span></template>
