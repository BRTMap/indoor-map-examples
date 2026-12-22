<template>
  <div
    v-if="visible && buildingVisible && floors.length"
    ref="domRef"
    class="map-floor-control"
    :class="{ hidden: bottomStore.hideControls, dragging: bottomStore.dragging }"
    :style="controlStyle"
  >
    <div class="box">
      <div class="buttons">
        <button type="button" class="mode" @click="changeFloorMode">
          <i v-if="floorMode === 'single'" class="brt-icon brt-louceng"></i>
          <i v-else class="brt-icon brt-a-2D"></i>
        </button>
      </div>
      <button type="button" class="arrow up" :class="{ disabled: isToTop }" @click="scrollFloor(-1)">
        <i class="brt-icon brt-back-b"></i>
      </button>
      <div ref="scrollRef" class="floors">
        <ul>
          <li
            v-for="item in floors"
            :key="item.floorID"
            :class="{ active: item.floorID === current?.floorID }"
            @click="changeFloor(item)"
          >
            <div>
              <span>{{ item.floorName }}</span>
              <i v-if="item.floorNumber === startFloor" class="route-floor-mark start"></i>
              <i v-if="item.floorNumber === endFloor" class="route-floor-mark end"></i>
            </div>
          </li>
        </ul>
      </div>
      <button type="button" class="arrow down" :class="{ disabled: isToBottom }" @click="scrollFloor(1)">
        <i class="brt-icon brt-back-b"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { $dom, mapReady } from "@/brtmap";
import { $locatePoint } from "@/brtmap/location";
import { bottomStore } from "@/stores/bottomStore";

const visible = ref(true);
const buildingVisible = ref(false);
const floors = ref([]);
const current = ref(null);
const scrollRef = ref(null);
const domRef = ref(null);
const isToTop = ref(true);
const isToBottom = ref(false);
const floorMode = ref("single");
const startFloor = ref(null);
const endFloor = ref(null);
const controlStyle = computed(() => ({
  bottom: `${24 + bottomStore.bottom}px`,
}));

let currentBuildingId = "";
let mapInstance = null;
let floorChangeRequest = 0;
let mapDom = null;

const cancelFloorCentering = () => {
  floorChangeRequest += 1;
};

const updateScrollState = () => {
  const el = scrollRef.value;
  if (!el) return;
  isToTop.value = el.scrollTop <= 0;
  isToBottom.value = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
};

const scrollToCurrent = () => {
  nextTick(() => {
    const el = scrollRef.value;
    const active = el?.querySelector(".active");
    if (!el || !active) return;
    el.scrollTop = active.offsetTop - el.clientHeight / 2 + active.clientHeight / 2;
    updateScrollState();
  });
};

const setBuildingInfo = (buildingInfo) => {
  buildingVisible.value = Boolean(buildingInfo);
  if (!buildingInfo) return;

  currentBuildingId = buildingInfo.building?.buildingID;
  floors.value = [...(buildingInfo.floorInfos || [])].sort((a, b) => b.floorNumber - a.floorNumber);
  current.value = floors.value.find((item) => item.floorID === buildingInfo.currentFloorID) || current.value;
  nextTick(updateScrollState);
};

const changeFloor = (item) => {
  if (item.floorID === current.value?.floorID) return;
  current.value = item;
  const request = ++floorChangeRequest;
  mapReady((map) => {
    if (request !== floorChangeRequest) return;
    if (map.getCurrentFloorInfo?.()?.floorID === item.floorID) return;
    map.setFloor?.({
      buildingID: item.buildingID,
      floor: item.floorNumber ?? item.floorID,
    }, () => {
      if (request !== floorChangeRequest) return;
      cancelFloorCentering();

      const floor = map.getCurrentFloorInfo?.();
      const point = $locatePoint;
      if (!floor || floor.floorID !== item.floorID || point?.floor == null || point.floor === "all") return;
      if (String(point.floor) !== String(floor.floorNumber)) return;
      if (point.buildingID != null && String(point.buildingID) !== String(floor.buildingID)) return;
      if (!Number.isFinite(point.lng) || !Number.isFinite(point.lat)) return;

      map.jumpTo?.({ center: point });
    });
  });
};

const setRouteFloors = (event) => {
  const detail = event.detail || {};
  startFloor.value = Number.isFinite(detail.startFloor) ? detail.startFloor : null;
  endFloor.value = Number.isFinite(detail.endFloor) ? detail.endFloor : null;
};

const changeFloorMode = () => {
  const map = mapInstance;
  if (!map) return;

  floorMode.value = floorMode.value === "single" ? "multiple" : "single";
  const center = map.getCurrentFloorInfo?.()?.center;
  if (floorMode.value === "multiple") {
    map.setFloorMode?.("multiple");
    map.easeTo?.({ zoom: 14, pitch: 60, center });
  } else {
    map.easeTo?.({ zoom: 16.5, center }, () => {
      map.setFloorMode?.("single");
    });
  }
};

const scrollFloor = (direction) => {
  const el = scrollRef.value;
  if (!el) return;
  el.scrollBy({ top: direction * 37 * 3, behavior: "smooth" });
};

mapReady((map) => {
  mapInstance = map;
  mapDom = $dom;
  mapDom?.addEventListener("pointerdown", cancelFloorCentering, true);
  setBuildingInfo(map.getCurrentBuildingInfo?.());
  current.value = map.getCurrentFloorInfo?.() || null;
  floorMode.value = map.getFloorMode?.() || "single";
  scrollToCurrent();

  map.on?.("buildingChanged", (buildingInfo) => {
    setBuildingInfo(buildingInfo);
    current.value = map.getCurrentFloorInfo?.() || null;
    scrollToCurrent();
  });

  map.on?.("floorChanged", (floorInfo) => {
    if (floorInfo?.buildingID !== currentBuildingId) return;
    current.value = { ...floorInfo };
    scrollToCurrent();
  });

  map.on?.("buildingVisibilityChanged", (value) => {
    buildingVisible.value = value;
  });

  map.on?.("floorModeChanged", (mode) => {
    floorMode.value = mode;
  });
});

onMounted(() => {
  scrollRef.value?.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("map-route-planning.floors", setRouteFloors);
});

onUnmounted(() => {
  cancelFloorCentering();
  mapDom?.removeEventListener("pointerdown", cancelFloorCentering, true);
  window.removeEventListener("map-route-planning.floors", setRouteFloors);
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
.map-floor-control {
  position: absolute;
  left: 12px;
  bottom: 24px;
  z-index: 1001;
  transform: translateY(0);
  transition: bottom 0.2s linear, transform 0.18s ease;

  &.dragging {
    transition: transform 0.18s ease;
  }

  &.hidden {
    pointer-events: none;
    transform: translateX(-56px);
  }

  > .box {
    width: 45px;
    border-radius: var(--map-control-radius);
    background: var(--map-control-bg);
    box-shadow: var(--map-control-shadow);
    overflow: hidden;
  }

  .buttons {
    position: relative;

    &::before {
      content: "";
      position: absolute;
      left: 5px;
      right: 5px;
      bottom: 0;
      border-bottom: 1px solid rgba(153, 153, 153, 0.1);
    }

    .mode {
      width: 100%;
      height: 45px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0;
      background: transparent;
      color: #333333;

      &:active {
        background: rgba(153, 153, 153, 0.1);
      }

      > .brt-icon {
        font-size: 22px;
      }
    }
  }

  .arrow {
    width: 100%;
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: #666666;

    &.disabled {
      color: #cccccc;
    }

    > .brt-icon {
      font-size: 10px;
    }

    &.up > .brt-icon {
      transform: rotate(90deg);
    }

    &.down > .brt-icon {
      transform: rotate(-90deg);
    }
  }

  .floors {
    max-height: 185px;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    scroll-behavior: smooth;
    position: relative;

    li {
      width: 100%;
      height: 37px;
      display: flex;
      align-items: center;
      justify-content: center;

      > div {
        width: 32px;
        height: 32px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        color: #333333;
        font-size: 14px;
        font-weight: 500;
        transition: background-color 0.1s linear;

        > .route-floor-mark {
          position: absolute;
          top: 3px;
          width: 5px;
          height: 5px;
          border-radius: 50%;

          &.start { left: 3px; background: #19be6b; }
          &.end { right: 3px; background: #ed4014; }
        }
      }

      &.active {
        > div {
          color: #ffffff;
          background: var(--brt-primary);
        }
      }
    }
  }
}
</style>
