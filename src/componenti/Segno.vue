<script setup>
// I segni dei reparti, disegnati per questa guida.
defineProps({ quale: String })
const D = {
  storia: 'M12 3.5a3.7 3.7 0 1 1 0 7.400 3.700 3.700 0 0 1 0-7.400zM4.500 20.500c.3-4.800 3-7.200 7.500-7.200s7.200 2.400 7.500 7.200M9 16.500h6',
  armature: 'M9 3h6l1 3.500H8zM3 8.500l5-2v5l-3.500 2zM21 8.500l-5-2v5l3.500 2zM8 7h8v7l-2 2.500h-4L8 14zM9.500 16.500L8.500 21M14.500 16.500l1 4.500',
  nemici: 'M3 9l9-5 9 5-2.500 8.500L12 21l-6.500-3.500zM6.500 11.500h11M9 11.500v2.500M15 11.500v2.500',
  armi: 'M2 9h13V7.500h3V9h4v2h-7v2H9l-1.500 5h-3L6 13H2zM9 13c0 2 1 2.500 2.800 2.500',
  mondo: 'M2.500 19L9 7l4 6.500L15.500 10l6 9zM7 11l2 1.500 1.700-1M17.500 3.500a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z',
  oggetti: 'M20.500 7.500a5 5 0 0 1-6.800 4.700L6 20l-2.500-2.500 7.800-7.700a5 5 0 0 1 5-6.500L13.500 6l.7 3.500 3.500.7z',
  persone: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 6v12M9.300 7.500v9M14.700 7.500v9',
  progetto: 'M5 3h14v18H5zM8.500 8h7M8.500 12h7M8.500 16h4',
}
</script>
<template><svg class="segno-reparto" viewBox="0 0 24 24" aria-hidden="true"><path :d="D[quale]" /></svg></template>
