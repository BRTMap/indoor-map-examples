<template>
  <Teleport to="#page-errors">
    <div v-if="active" class="page-error" role="alert">
      <slot />
    </div>
  </Teleport>
</template>

<script setup>
import { onActivated, onDeactivated, ref } from "vue";

const active = ref(true);
onActivated(() => { active.value = true; });
onDeactivated(() => { active.value = false; });
</script>
