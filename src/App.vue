<template>
  <router-view v-slot="{ Component }">
    <keep-alive>
      <component :is="Component" />
    </keep-alive>
  </router-view>
  <ProjectConsultation />
</template>

<script setup>
import ProjectConsultation from '@/components/project-consultation/Index.vue';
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
