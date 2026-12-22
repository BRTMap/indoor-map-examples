<template>
  <transition name="fade-slide">
    <div v-if="headerVisible" class="route-planning-header fade-slide-top">
      <div class="layer">
        <button type="button" class="back" @click="$emit('back')">
          <i class="brt-icon brt-back-b"></i>
        </button>
        <div class="inputs">
          <label class="input-row start">
            <input
              :value="startValue"
              type="text"
              :placeholder="t({ zh: '输入起点', en: 'Start' })"
              @focus="$emit('focus', 'start')"
              @input="onStartInput"
            />
          </label>
          <label class="input-row end">
            <input
              :value="endValue"
              type="text"
              :placeholder="t({ zh: '输入终点', en: 'Destination' })"
              @focus="$emit('focus', 'end')"
              @input="onEndInput"
            />
          </label>
        </div>
        <button type="button" class="change" @click="$emit('swap')">
          <i class="brt-icon brt-qiehuan"></i>
        </button>
      </div>

      <div v-if="searchVisible" class="quick-actions">
        <button type="button" @click="$emit('use-location')">
          <i class="brt-icon brt-locate-on"></i>
          <span>{{ t({ zh: "我的位置", en: "My Location" }) }}</span>
        </button>
        <button type="button" @click="$emit('map-select')">
          <i class="brt-icon brt-marker-fill"></i>
          <span>{{ t({ zh: "地图选点", en: "Pick on Map" }) }}</span>
        </button>
      </div>

      <div v-else-if="routeMode && availableModes.length > 1" class="route-tabs">
        <button v-if="availableModes.includes('walk')" type="button" :class="{ active: routeMode === 'walk' }" @click="$emit('route-mode', 'walk')">
          <i class="brt-icon brt-walk"></i>
          <span>{{ t({ zh: "步行", en: "Walk" }) }}</span>
        </button>
        <button v-if="availableModes.includes('drive')" type="button" :class="{ active: routeMode === 'drive' }" @click="$emit('route-mode', 'drive')">
          <i class="brt-icon brt-car"></i>
          <span>{{ t({ zh: "车行", en: "Drive" }) }}</span>
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup>
defineProps({
  headerVisible: Boolean,
  searchVisible: Boolean,
  routeMode: String,
  availableModes: { type: Array, default: () => [] },
  startValue: String,
  endValue: String,
  t: {
    type: Function,
    required: true,
  },
});

const emit = defineEmits([
  "back",
  "focus",
  "input",
  "map-select",
  "route-mode",
  "swap",
  "end-value",
  "start-value",
  "use-location",
]);

const onStartInput = (event) => {
  emit("start-value", event.target.value.trim());
  emit("input", event);
};

const onEndInput = (event) => {
  emit("end-value", event.target.value.trim());
  emit("input", event);
};
</script>

<style scoped lang="less">
.route-planning-header { position: absolute; left: 0; right: 0; top: 0; z-index: 30; padding: 13px; border-radius: 0 0 16px 16px; background: #ffffff; box-shadow: var(--brt-box-shadow); pointer-events: auto;
  > .layer { display: flex; align-items: center; border-radius: var(--map-control-radius); background: #f7f6f4; }
  button { border: 0; background: transparent; color: #333333; }
}
.route-planning-header .back, .route-planning-header .change { width: 48px; height: 80px; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; > .brt-icon { font-size: 18px; } }
.route-planning-header .inputs { flex: 1; min-width: 0; padding: 4px 0; position: relative;
  &::before { content: ""; position: absolute; left: 4px; top: 28px; bottom: 28px; width: 1px; background-image: radial-gradient(#cccccc 0.5px, transparent 0.5px); background-size: 1px 6px; }
}
.route-planning-header .input-row { height: 40px; display: flex; align-items: center; position: relative;
  &::before { content: ""; width: 8px; height: 8px; flex: 0 0 auto; margin-right: 10px; border: 2px solid #19be6b; border-radius: 50%; background: #ffffff; position: relative; z-index: 1; }
  &.end::before { border-color: #ed4014; }
  > input { width: 100%; height: 100%; min-width: 0; padding-right: 8px; border-bottom: 1px solid #eeeeee; color: #333333; font-size: 14px; text-overflow: ellipsis; }
  &.end > input { border-bottom: 0; }
}
.route-planning-header .quick-actions, .route-planning-header .route-tabs { height: 45px; display: flex; margin-bottom: -12px;
  > button { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: 0; background: transparent; color: #333333; font-size: 14px; > .brt-icon { font-size: 16px; } }
}
.route-planning-header .quick-actions .brt-locate-on { color: #1890ff; }
.route-planning-header .quick-actions .brt-marker-fill { color: #f96443; }
.route-planning-header .route-tabs { gap: 12px; padding: 8px 16px 0; > button { height: 30px; border-radius: 15px; &.active { background: rgba(var(--brt-primary-rgb), 0.12); color: var(--brt-primary); } } }
.fade-slide-enter-active, .fade-slide-leave-active { transition: transform 0.2s ease; }
.fade-slide-top.fade-slide-enter-from, .fade-slide-top.fade-slide-leave-to { transform: translateY(-100%); }
</style>
