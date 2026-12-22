<template>
  <router-view v-slot="{ Component }">
    <keep-alive exclude="VrLivePage">
      <component :is="Component" />
    </keep-alive>
  </router-view>
</template>

<script setup>
// ...
</script>

<style lang="less">
#app {
  height: 100%;
  overflow: hidden;
  position: relative;
  .anchorBL {
    display: none;
  }
}
</style>
