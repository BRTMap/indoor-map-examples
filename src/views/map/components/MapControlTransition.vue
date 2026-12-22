<template>
  <Transition :name="`map-control-slide-${direction}`">
    <slot />
  </Transition>
</template>

<script setup>
defineProps({
  direction: {
    type: String,
    default: "left",
  },
});
</script>

<style lang="less">
.map-control-slide-left-enter-active,
.map-control-slide-left-leave-active,
.map-control-slide-right-enter-active,
.map-control-slide-right-leave-active,
.map-control-slide-top-enter-active,
.map-control-slide-top-leave-active {
  transition: transform 0.22s ease;
  will-change: transform;
}

.map-control-slide-left-enter-from,
.map-control-slide-left-leave-to {
  transform: translateX(-56px) !important;
}

.map-control-slide-right-enter-from,
.map-control-slide-right-leave-to {
  transform: translateX(56px) !important;
}

.map-control-slide-top-enter-from,
.map-control-slide-top-leave-to {
  transform: translateY(-80px) !important;
}
</style>
