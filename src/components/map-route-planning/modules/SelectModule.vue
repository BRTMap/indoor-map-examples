<template>
  <div class="route-planning-select">
    <transition name="fade-slide">
      <button v-if="selectVisible" type="button" class="select-back fade-slide-left" @click="$emit('close')">
        <i class="brt-icon brt-back-b"></i>
      </button>
    </transition>
    <transition name="fade-slide">
      <div v-if="selectVisible" class="select-tips fade-slide-bottom">
        {{ t({ zh: "点击地图选择位置", en: "Tap map to pick a point" }) }}
      </div>
    </transition>
  </div>
</template>

<script setup>
defineProps({
  selectVisible: Boolean,
  t: {
    type: Function,
    required: true,
  },
});

defineEmits(["close"]);
</script>

<style scoped lang="less">
.select-back { position: absolute; left: 13px; top: 13px; z-index: 20; width: 30px; height: 30px; border: 0; border-radius: 50%; background: #ffffff; box-shadow: var(--brt-box-shadow); color: #333333; pointer-events: auto; }
.select-tips { position: absolute; left: 50%; bottom: 24px; z-index: 20; min-height: 38px; padding: 8px 12px; border-radius: 12px; background: rgba(0, 0, 0, 0.7); color: #ffffff; font-size: 14px; transform: translateX(-50%); pointer-events: none; }
.fade-slide-enter-active, .fade-slide-leave-active { transition: transform 0.2s ease; }
.fade-slide-left.fade-slide-enter-from, .fade-slide-left.fade-slide-leave-to { transform: translateX(-100%); }
.fade-slide-bottom.fade-slide-enter-from, .fade-slide-bottom.fade-slide-leave-to { transform: translate(-50%, 100%); }
</style>
