<template>
  <div
    v-show="visible"
    ref="domRef"
    class="map-locate-button"
    :class="{ hidden: bottomStore.hideControls, dragging: bottomStore.dragging }"
    :style="controlStyle"
  >
    <button type="button" class="button" @click="locate">
      <i v-if="status === 0" class="brt-icon brt-locate-off"></i>
      <i v-else-if="status === 1" class="brt-icon brt-loading"></i>
      <i v-else-if="status === -1" class="brt-icon brt-bluetooth-off"></i>
      <i v-else-if="status === -2" class="brt-icon brt-gps-off"></i>
      <i v-else-if="status === 3" class="brt-icon brt-locate-nav active"></i>
      <i v-else class="brt-icon brt-locate-on"></i>
    </button>
    <PageError v-if="visible && messageVisible && status <= 0">{{ statusText }}</PageError>
    <div v-if="status > 0" class="message" :class="{ show: messageVisible }">
      <span>{{ statusText }}</span>
    </div>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, onUnmounted, ref } from "vue";
import i18n from "@/i18n";
import { $dom, mapReady } from "@/brtmap";
import { $locatePoint, locationReady } from "@/brtmap/location";
import { bottomStore } from "@/stores/bottomStore";

const visible = ref(true);
const status = ref(1);
const messageVisible = ref(false);
const domRef = ref(null);
const controlStyle = computed(() => ({
  bottom: `${24 + bottomStore.bottom}px`,
}));

let messageTimer = null;
let lastCompassTime = 0;
let mapInstance = null;
let mapDom = null;
let mounted = true;
const mapPointers = new Map();

const statusText = computed(() => {
  const texts = i18n.global.locale === "en"
    ? {
        "-2": "Location service is off",
        "-1": "Bluetooth is off",
        0: "Locate failed",
        1: "Locating",
        2: "Located",
        3: "Following",
      }
    : {
        "-2": "位置服务未开启",
        "-1": "蓝牙未开启",
        0: "定位失败",
        1: "定位中",
        2: "定位成功",
        3: "跟随定位",
      };
  return texts[status.value] || texts[2];
});

const showMessage = () => {
  window.clearTimeout(messageTimer);
  messageVisible.value = true;
  messageTimer = window.setTimeout(() => {
    messageVisible.value = false;
  }, 3000);
};

const moveToPoint = (point = $locatePoint) => {
  if (!point || !mapInstance) return;

  const move = () => {
    if (!mounted || status.value !== 3 || mapPointers.size) return;
    mapInstance.jumpTo?.({ center: point });
  };
  const currentFloor = mapInstance.getCurrentFloorInfo?.();
  if (point.floor != null && point.floor !== "all" && currentFloor &&
    !isOnLocationFloor(point, currentFloor)) {
    mapInstance.setFloor?.({
      buildingID: point.buildingID,
      floor: point.floor,
    }, move);
  } else {
    move();
  }
};

const locate = () => {
  if (status.value >= 2 && $locatePoint) {
    status.value = status.value === 2 ? 3 : 2;
    if (status.value === 3) moveToPoint();
    return;
  }

  status.value = 1;
  showMessage();
  locationReady((loc) => {
    loc?.reset?.();
    loc?.getLatestLocation?.();
  });
};

const isOnLocationFloor = (point, floor) =>
  String(point.floor) === String(floor.floorNumber) &&
  (point.buildingID == null || String(point.buildingID) === String(floor.buildingID));

const canFollowPoint = (point) => {
  if (!mounted || !mapInstance || status.value !== 3 || !point || mapPointers.size) return false;

  const floor = mapInstance?.getCurrentFloorInfo?.();
  if (point.floor === "all") return true;
  return Boolean(floor && point.floor != null && isOnLocationFloor(point, floor));
};

const onMapPointerDown = (event) => {
  if (status.value !== 3) return;
  mapPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
};

const stopFollowing = () => {
  mapPointers.clear();
  if (status.value === 3) status.value = 2;
};

const onMapPointerMove = (event) => {
  const start = mapPointers.get(event.pointerId);
  if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) return;

  stopFollowing();
};

const onMapPointerEnd = (event) => {
  mapPointers.delete(event.pointerId);
};

mapReady((map) => {
  if (!mounted) return;
  mapInstance = map;
  mapDom = $dom;
  mapDom?.addEventListener("pointerdown", onMapPointerDown, true);
  window.addEventListener("pointermove", onMapPointerMove, true);
  window.addEventListener("pointerup", onMapPointerEnd, true);
  window.addEventListener("pointercancel", onMapPointerEnd, true);
});

locationReady((loc) => {
  status.value = loc?.$locateState || 1;
  showMessage();

  loc?.on?.("locate.state", (state) => {
    if (!mounted) return;
    status.value = state || 0;
    showMessage();
  });

  loc?.on?.("location", (point) => {
    if (!canFollowPoint(point)) return;
    mapInstance.jumpTo?.({ center: point });
  });

  loc?.on?.("compass", (angle) => {
    if (!canFollowPoint($locatePoint)) return;
    const now = Date.now();
    if (now - lastCompassTime < 500) return;
    lastCompassTime = now;
    mapInstance.jumpTo?.({ center: $locatePoint, heading: angle || 0 });
  });
});

onUnmounted(() => {
  mounted = false;
  window.clearTimeout(messageTimer);
  mapDom?.removeEventListener("pointerdown", onMapPointerDown, true);
  window.removeEventListener("pointermove", onMapPointerMove, true);
  window.removeEventListener("pointerup", onMapPointerEnd, true);
  window.removeEventListener("pointercancel", onMapPointerEnd, true);
});

defineExpose({
  stopFollowing,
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
.map-locate-button {
  position: absolute;
  right: 12px;
  bottom: 24px;
  z-index: 1001;
  transform: translateY(0);
  transition: bottom 0.2s linear, transform 0.18s ease;

  &.dragging {
    transition: transform 0.18s ease;
  }

  &.hidden {
    pointer-events: none;
    transform: translateX(56px);
  }

  > .button {
    width: 45px;
    height: 45px;
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: var(--map-control-radius);
    background: var(--map-control-bg);
    box-shadow: var(--map-control-shadow);
    color: #666666;

    > .brt-icon {
      font-size: 22px;

      &.active {
        color: var(--brt-primary);
      }

      &.brt-loading {
        font-size: 20px;
        animation: locateRotate 1.6s linear infinite;
      }
    }
  }

  > .message {
    position: absolute;
    top: 3px;
    right: 50%;
    z-index: 1;
    height: 39px;
    max-width: 0;
    display: flex;
    align-items: center;
    overflow: hidden;
    border-radius: var(--map-control-radius) 0 0 var(--map-control-radius);
    background: rgba(0, 0, 0, 0.7);
    color: rgba(255, 255, 255, 0.9);
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    transition: max-width 0.3s linear;

    &.show {
      max-width: 260px;
    }

    > span {
      padding: 0 34px 0 14px;
    }
  }
}

@keyframes locateRotate {
  from {
    transform: rotate(0);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>

<style lang="less">
.map-locate-marker {
  width: 1px;
  height: 1px;
  pointer-events: none;

  > div {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 22px;
    height: 22px;
    border: 3px solid #ffffff;
    border-radius: 50%;
    background: var(--brt-primary);
    box-shadow: 0 0 0 8px rgba(var(--brt-primary-rgb), 0.16);
    transform: translate(-50%, -50%);

    > i {
      position: absolute;
      left: 50%;
      top: -13px;
      width: 0;
      height: 0;
      border-left: 5px solid transparent;
      border-right: 5px solid transparent;
      border-bottom: 12px solid var(--brt-primary);
      transform: translateX(-50%);
    }
  }
}
</style>
