<template>
  <div v-if="compass.visible && visible" ref="domRef" class="map-compass-control" :class="{ hidden: bottomStore.hideControls }">
    <button type="button" class="compass" @click="resetHeading">
      <img
        class="image"
        :src="compass.iconURL || compassIcon"
        :style="{ transform: `rotate(${angle}deg)` }"
        alt=""
      />
    </button>
  </div>
</template>

<script setup>
import { computed, onUnmounted, ref } from "vue";
import Config from "@/config";
import { mapReady } from "@/brtmap";
import { $loc, locationReady } from "@/brtmap/location";
import { bottomStore } from "@/stores/bottomStore";
import compassIcon from "@/assets/map/compass.png";

const props = defineProps({
  visible: {
    type: Boolean,
    default: true,
  },
  iconURL: {
    type: String,
    default: "",
  },
});

const visible = ref(true);
const angle = ref(0);
const domRef = ref(null);

let mapInstance = null;
let initAngle = 0;

const compass = computed(() => ({
  visible: true,
  iconURL: compassIcon,
  ...props,
  ...(Config.compass || {}),
}));

const updateAngle = () => {
  if (!mapInstance) return;
  angle.value = -Math.round((mapInstance.getHeading?.() || 0) + initAngle);
};

const resetHeading = () => {
  mapInstance?.easeTo?.({ heading: initAngle });
};

mapReady((map) => {
  mapInstance = map;
  updateAngle();
  map.on?.("heading", updateAngle);
});

locationReady(() => {
  initAngle = $loc?.initAngle || 0;
  updateAngle();
});

onUnmounted(() => {
  mapInstance?.off?.("heading", updateAngle);
});

defineExpose({
  get visible() {
    return visible.value;
  },
  show() {
    visible.value = true;
  },
  hide() {
    visible.value = false;
  },
  setStyles(styles = {}) {
    if (!domRef.value) return;
    Object.entries(styles).forEach(([key, value]) => {
      domRef.value.style[key] = value;
    });
  },
});
</script>

<style scoped lang="less">
.map-compass-control {
  position: absolute;
  top: var(--map-search-content-top);
  left: 12px;
  z-index: 10;
  transform: translateY(0);
  transition: transform 0.18s ease;

  &.hidden {
    pointer-events: none;
    transform: translateX(-56px);
  }

  .compass {
    width: auto;
    height: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    background: transparent;
  }

  .image {
    width: 38px;
    height: 38px;
    display: block;
    object-fit: contain;
  }
}
</style>
