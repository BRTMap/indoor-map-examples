<template>
  <transition name="fade-slide">
    <div v-if="footerVisible" ref="footerRef" class="route-planning-footer fade-slide-bottom">
      <div v-if="!startPoi" class="tips start">
        <span>{{ t({ zh: "请选择起点", en: "Choose a start point" }) }}</span>
      </div>
      <div v-else-if="!endPoi" class="tips end">
        <span>{{ t({ zh: "请选择终点", en: "Choose a destination" }) }}</span>
      </div>
      <div v-else-if="planning && routeStatus !== 2" class="tips">
        <span>{{ t({ zh: "路线规划中...", en: "Planning route..." }) }}</span>
      </div>
      <PageError v-else-if="routeStatus < 0">{{ t({ zh: "未找到可用路线", en: "No available route" }) }}</PageError>
      <div v-else class="result-box">
        <div class="filters">
          <button
            v-for="option in routeOptions"
            :key="option.key"
            type="button"
            :class="{ active: option.key === routeOptionKey }"
            @click="$emit('route-option', option.key)"
          >
            <strong>{{ option.title }}</strong>
            <span>{{ option.duration }}</span>
            <small>{{ option.distance }}</small>
          </button>
        </div>
        <button type="button" class="simulate" @click="$emit('navi', 'simulate')">
          <span>{{ t({ zh: "模拟导航", en: "Simulate navigation" }) }}</span>
          <i class="brt-icon brt-nav"></i>
        </button>
        <div v-if="navigationEnabled" class="nav-buttons">
          <button v-if="routeMode === 'walk'" type="button" class="nav vr" @click="$emit('navi', 'ar')">
            {{ t({ zh: "AR导航", en: "AR navigation" }) }}
          </button>
          <button type="button" class="nav" @click="$emit('navi', routeMode)">
            {{ routeMode === "drive" ? t({ zh: "车行导航", en: "Driving navigation" }) : t({ zh: "步行导航", en: "Walking navigation" }) }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import PageError from "../../page-error/Index.vue";
import { onBeforeUnmount, ref, watch } from 'vue';

const footerRef = ref(null);
let observer;
watch(footerRef, (element) => {
  observer?.disconnect();
  if (!element) return;
  emit('height-change', element.clientHeight);
  observer = new globalThis.ResizeObserver(() => {
    emit('height-change', element.clientHeight);
  });
  observer.observe(element);
}, { flush: 'post' });
onBeforeUnmount(() => observer?.disconnect());

defineProps({
  endPoi: {
    type: Object,
    default: null,
  },
  footerVisible: Boolean,
  planning: Boolean,
  routeMode: String,
  navigationEnabled: Boolean,
  routeOptionKey: String,
  routeOptions: {
    type: Array,
    default: () => [],
  },
  routeStatus: Number,
  startPoi: {
    type: Object,
    default: null,
  },
  t: {
    type: Function,
    required: true,
  },
});

const emit = defineEmits(["navi", "route-option", "height-change"]);
</script>

<style scoped lang="less">
.route-planning-footer { position: absolute; left: 0; right: 0; bottom: 0; z-index: 20; border-radius: 16px 16px 0 0; background: #ffffff; box-shadow: var(--brt-box-shadow); pointer-events: auto; }
.route-planning-footer .tips { height: 100px; display: flex; align-items: center; justify-content: center; color: #666666; font-size: 15px; }
.route-planning-footer .result-box { padding-top: 18px; }
.route-planning-footer .filters { display: flex; gap: 10px; margin: 0 12px; padding: 4px; border-radius: 12px; background: #f7f6f4; overflow-x: auto; overflow-y: hidden; scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  > button { min-width: 120px; flex: 1; min-height: 64px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 4px; padding: 6px 8px; border-radius: 8px; border: 0; background: transparent; color: #333333; text-align: left;
    strong { color: #333333; font-size: 11px; font-weight: 500; }
    span { font-size: 15px; font-weight: 600; }
    small { color: #666666; font-size: 11px; }
    &.active { background: #ffffff; color: var(--brt-primary); strong, small { color: inherit; } }
  }
}
.route-planning-footer .simulate { width: 100%; height: 48px; display: flex; align-items: center; padding: 0 12px; border: 0; background: transparent; color: #666666; font-size: 13px; > span { flex: 1; text-align: left; } > .brt-icon { font-size: 20px; } }
.route-planning-footer .nav-buttons { display: flex; gap: 8px; margin: 0 12px 20px; }
.route-planning-footer .nav { flex: 1; height: 50px; border: 0; border-radius: 12px; background: var(--brt-primary-gradient-bg, var(--brt-primary)); color: #ffffff; font-size: 18px; font-weight: 600;
  &.vr { border: 1px solid var(--brt-primary); background: #ffffff; color: var(--brt-primary); }
}
.fade-slide-enter-active, .fade-slide-leave-active { transition: transform 0.2s ease; }
.fade-slide-bottom.fade-slide-enter-from, .fade-slide-bottom.fade-slide-leave-to { transform: translateY(100%); }
</style>
