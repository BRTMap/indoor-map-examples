<template>
  <div ref="domRef" class="brtcc-map-poi-intro" :class="{ visible }">
    <template v-if="poi">
      <div class="fixed">
        <button type="button" class="btn" @click="close">
          <i class="brt-icon brt-guanbi3"></i>
        </button>
      </div>

      <div class="intro">
        <h2>{{ poiName }}</h2>
        <div class="tags">
          <span v-if="!poi.IS_WORLD_POI && categoryName">{{
            categoryName
          }}</span>
          <span v-for="tag in poiTags" :key="tag" class="theme">{{ tag }}</span>
        </div>
        <div class="meta">
          <template
            v-for="(item, index) in metaItems"
            :key="`${item}-${index}`"
          >
            <i v-if="index"></i>
            <span>{{ item }}</span>
          </template>
        </div>
      </div>

      <div class="buttons">
        <button
          v-if="!poi.IS_ESCAPE_POINT"
          type="button"
          class="border"
          @click="setStart"
        >
          {{ t({ zh: "\u4ece\u8fd9\u51fa\u53d1", en: "From Here" }) }}
        </button>
        <button type="button" class="theme" @click="setEnd">
          {{ t({ zh: "\u5230\u8fd9\u53bb", en: "To Here" }) }}
        </button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, nextTick, onUnmounted, ref } from "vue";
import { Math as BrtMath } from "brt-utils";
import i18n from "@/i18n";
import { $map } from "@/brtmap/map";
import { $locatePoint } from "@/brtmap/location";
import { bottomStore } from "@/stores/bottomStore";

const emit = defineEmits([
  "close",
  "show",
  "hide",
  "set-start",
  "set-end",
  "height-change",
]);

const visible = ref(false);
const poi = ref(null);
const domRef = ref(null);

let marker = null;

const locale = computed(() => i18n.global.locale);
const t = (text) => i18n.global.t(text);
const poiName = computed(() =>
  locale.value === "en"
    ? poi.value?.NAME_EN || poi.value?.EN || poi.value?.NAME
    : poi.value?.NAME,
);
const categoryName = computed(() =>
  locale.value === "en" ? poi.value?.CATEGORY_EN : poi.value?.CATEGORY_NAME,
);
const poiTags = computed(() =>
  Array.isArray(poi.value?.TAGS) ? poi.value.TAGS.filter(Boolean) : [],
);
const distanceText = computed(() =>
  poi.value?.DISTANCE ? formatUnit(poi.value.DISTANCE) : "",
);
const metaItems = computed(() => {
  if (!poi.value) return [];

  const regionName =
    locale.value === "en" ? poi.value.REGION_EN : poi.value.REGION_NAME;
  const address =
    locale.value === "en"
      ? poi.value.ADDRESS_EN || poi.value.ADDRESS
      : poi.value.ADDRESS;
  const base = poi.value.IS_WORLD_POI
    ? [address]
    : [regionName, poi.value.ROOM_NUM, poi.value.FLOOR_NAME];

  return [...base, distanceText.value].filter(Boolean);
});

const formatUnit = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return value;
  return num > 1000
    ? `${parseFloat((num / 1000).toFixed(1))}km`
    : `${parseInt(num, 10)}m`;
};

const getLngLat = (item = {}) => {
  const lng = Number(item.LNG ?? item.lng);
  const lat = Number(item.LAT ?? item.lat);
  if (Number.isFinite(lng) && Number.isFinite(lat)) return { lng, lat };

  const x = Number(item.LABEL_X ?? item.x);
  const y = Number(item.LABEL_Y ?? item.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return $map?.mercatorToLngLat?.(x, y) || null;
};

const getDistance = (item) => {
  if (item.DISTANCE) return item.DISTANCE;
  const locatePoint = $locatePoint;
  const lngLat = getLngLat(item);
  if (!locatePoint || !lngLat || !BrtMath?.LngLatDistance) return "";

  let distance = Math.floor(
    BrtMath.LngLatDistance(locatePoint, [lngLat.lng, lngLat.lat]),
  );
  if (!item.IS_WORLD_POI) {
    const locateFloor = Number(
      locatePoint.floor === "all" ? 0 : locatePoint.floor,
    );
    const poiFloor = Number(item.FLOOR_NUMBER ?? item.floor ?? 0);
    if (Number.isFinite(locateFloor) && Number.isFinite(poiFloor)) {
      const diff = locateFloor * poiFloor < 0 ? 1 : 0;
      distance += (Math.abs(locateFloor - poiFloor) - diff) * 20;
    }
  }
  return distance;
};

const normalizePoi = (source) => {
  const next = JSON.parse(JSON.stringify(source || {}));
  const lngLat = getLngLat(next);
  if (lngLat) {
    next.LNG = lngLat.lng;
    next.LAT = lngLat.lat;
  }
  next.DISTANCE = getDistance(next);
  return next;
};

const createMarker = () => {
  if (marker || !window.brtmap?.Symbol?.DivMarker || !$map) return;
  marker = new window.brtmap.Symbol.DivMarker({
    content: "<i></i>",
    mainClassName: "map-poi-intro-marker-zindex",
    className: "map-poi-intro-marker",
    clickable: false,
    zIndex: 99,
  }).addTo($map);
};

const moveMarker = (item) => {
  const lngLat = getLngLat(item);
  if (!lngLat) return;

  createMarker();
  marker?.show?.();
  marker?.setCoords?.(
    lngLat,
    item.FLOOR_NUMBER ?? item.floor ?? "all",
    item.BUILDING_ID ?? item.buildingID ?? "all",
  );
};

const syncHeight = () => {
  nextTick(() => {
    const height =
      visible.value && domRef.value ? domRef.value.clientHeight : 0;
    bottomStore.setBottom(height, "map-poi-intro");
    emit("height-change", height);
  });
};

const show = async (source) => {
  if (!source) return;
  poi.value = normalizePoi(source);
  visible.value = true;
  moveMarker(poi.value);
  emit("show", poi.value);
  window.dispatchEvent(
    new CustomEvent("map-poi-intro.show", { detail: poi.value }),
  );
  await nextTick();
  syncHeight();
};

const hide = () => {
  if (!visible.value) return;
  visible.value = false;
  marker?.clear?.();
  marker?.hide?.();
  bottomStore.reset("map-poi-intro");
  emit("hide");
  window.dispatchEvent(new CustomEvent("map-poi-intro.hide"));
};

const close = () => {
  hide();
  emit("close");
};

const setStart = () => {
  emit("set-start", poi.value);
  window.dispatchEvent(
    new CustomEvent("map-poi-intro.set-start", {
      detail: {
        poi: poi.value,
        returnState: { component: "map-poi-intro", poi: poi.value },
      },
    }),
  );
};

const setEnd = () => {
  emit("set-end", poi.value);
  window.dispatchEvent(
    new CustomEvent("map-poi-intro.set-end", {
      detail: {
        poi: poi.value,
        returnState: { component: "map-poi-intro", poi: poi.value },
      },
    }),
  );
};

onUnmounted(() => {
  bottomStore.reset("map-poi-intro");
  marker?.remove?.();
});

defineExpose({
  get visible() {
    return visible.value;
  },
  show,
  hide,
  close,
});
</script>

<style scoped lang="less">
.brtcc-map-poi-intro {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10001;
  border-radius: 24px 24px 0 0;
  background: #ffffff;
  box-shadow: var(--brt-box-shadow);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(100%);
  transition:
    transform 0.15s linear,
    opacity 0.15s linear;

  &.visible {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateY(0);
  }

  > .fixed {
    position: absolute;
    top: 22px;
    right: 15px;
    z-index: 10;
    display: flex;
    gap: 12px;

    > .btn {
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0;
      border-radius: 50%;
      background: #f7f6f4;
      color: #333333;

      > .brt-icon {
        font-size: 15px;
      }
    }
  }
}

.intro {
  min-width: 0;
  padding: 25px 12px 18px;

  > h2 {
    max-width: 77%;
    margin: 0;
    color: var(--brt-text-color, #232323);
    font-size: 18px;
    line-height: 24px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 20px;
  margin-top: 8px;

  > span {
    display: inline-flex;
    align-items: center;
    min-height: 20px;
    padding: 2px 4px;
    border-radius: 2px;
    background: rgba(179, 142, 114, 0.1);
    color: #4a4a4a;
    font-size: 11px;
    line-height: 16px;
  }
}

.meta {
  display: flex;
  align-items: center;
  min-height: 18px;
  margin-top: 8px;
  color: #666666;
  font-size: 12px;
  line-height: 18px;

  > span {
    max-width: 46%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  > i {
    width: 3px;
    height: 3px;
    flex: 0 0 auto;
    margin: 0 6px;
    border-radius: 50%;
    background: #666666;
  }
}

.buttons {
  display: flex;
  gap: 8px;
  padding: 12px 12px 20px;
  border-top: 1px solid rgba(153, 153, 153, 0.15);
  background: #ffffff;

  > button {
    flex: 1;
    height: 50px;
    border-radius: 12px;
    font-size: 18px;
    font-weight: 600;

    &.border {
      border: 1px solid rgba(35, 35, 35, 0.2);
      background: transparent;
      color: var(--brt-text-color, #232323);
    }

    &.theme {
      border: 0;
      background: var(--brt-primary-gradient-bg, var(--brt-primary));
      color: #ffffff;
    }
  }
}
</style>

<style lang="less">
.map-poi-intro-marker-zindex {
  z-index: 99 !important;
}

.map-poi-intro-marker {
  display: block;
  width: 0;
  height: 0;
  z-index: 98 !important;

  > i {
    position: absolute;
    left: 50%;
    bottom: -4px;
    display: block;
    width: 45px;
    height: 55px;
    background: url("@/assets/map/selected.png") center bottom no-repeat;
    background-size: auto 100%;
    transform: translateX(-50%);
  }
}
</style>
