<template>
  <div
    ref="domRef"
    class="brtcc-map-poi-detail"
    :class="{ visible, 'slider-ready': sliderReady }"
  >
    <template v-if="poi">
      <div ref="dragRef" class="drag"></div>
      <div class="fixed">
        <button
          type="button"
          class="btn"
          :class="{ collected: isCollected }"
          :aria-label="
            isCollected
              ? t({ zh: '取消收藏', en: 'Remove from collection' })
              : t({ zh: '收藏', en: 'Collect' })
          "
          @click="toggleCollection"
        >
          <i class="brt-icon brt-shoucang"></i>
        </button>
        <button
          type="button"
          class="btn"
          :aria-label="t('poiShare.share')"
          :disabled="sharing"
          @click="onShare"
        >
          <i class="brt-icon brt-fenxiang6"></i>
        </button>
        <button type="button" class="btn" @click="close">
          <i class="brt-icon brt-guanbi3"></i>
        </button>
      </div>

      <div
        ref="scrollRef"
        class="body"
        :class="{ scroll: slideStatus === 'full' }"
        slider-scroll
      >
        <div class="poi-intro">
          <h2>{{ poiName }}</h2>
          <div class="tags">
            <span v-if="categoryName">{{ categoryName }}</span>
            <span v-for="tag in poiTags" :key="tag" class="theme">{{
              tag
            }}</span>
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

        <div v-if="introText" class="poi-section">
          <h3>{{ t({ zh: "详情介绍", en: "Introduction" }) }}</h3>
          <div class="content" v-html="introText"></div>
        </div>

        <div v-if="mediaList.length" class="poi-media">
          <div v-for="url in mediaList" :key="url" class="media-item">
            <video
              v-if="isVideo(url)"
              :src="url"
              controls
              playsinline
              webkit-playsinline
            ></video>
            <img v-else :src="url" alt="" />
          </div>
        </div>

        <div v-if="hasBaseInfo" class="poi-section">
          <h3>{{ t({ zh: "基本信息", en: "Info" }) }}</h3>
          <p v-if="businessHours">
            <span>{{ t({ zh: "营业时间：", en: "Business Hours: " }) }}</span>
            <span>{{ businessHours }}</span>
          </p>
          <p v-if="poi.phone" class="tel" @click="callPhone">
            <span>{{ t({ zh: "电话：", en: "Phone: " }) }}</span>
            <span>{{ poi.phone }}</span>
            <i class="brt-icon brt-dianhua"></i>
          </p>
          <p v-if="poi.PER_COST">
            <span>{{ t({ zh: "人均消费：", en: "Avg. Price: " }) }}</span>
            <span>{{
              locale === "en"
                ? `${poi.PER_COST}/person`
                : `￥${poi.PER_COST}/人`
            }}</span>
          </p>
        </div>

      </div>

      <div class="footer">
        <button type="button" @click="goHere">
          {{ t({ zh: "到这去", en: "Go Here" }) }}
        </button>
      </div>
    </template>

    <PageError v-if="visible && message">{{ message }}</PageError>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { focusPoiOnMap } from "@/brtmap/map/route";
import { computed, nextTick, onUnmounted, ref } from "vue";
import { Math as BrtMath } from "brt-utils";
import i18n from "@/i18n";
import { $dom, $map } from "@/brtmap/map";
import { $locatePoint } from "@/brtmap/location";
import { TouchSlider } from "@/modules/search/touch-slider";
import { bottomStore } from "@/stores/bottomStore";
import pinia, { useAppStore, useCollectionStore } from "@/pinia";
import { Share } from '@/modules/share';

const collectionStore = useCollectionStore();
const emit = defineEmits(["share"]);

const visible = ref(false);
const poi = ref(null);
const domRef = ref(null);
const dragRef = ref(null);
const scrollRef = ref(null);
const slideStatus = ref(null);
const sliderReady = ref(false);
const message = ref("");

let marker = null;
let slider = null;
let slideParams = null;
let messageTimer = null;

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
const isCollected = computed(() => collectionStore.has(poi.value));
const businessHours = computed(() => {
  const business = poi.value?.business;
  const hours =
    locale.value === "en" ? business?.businessHoursEn : business?.businessHours;
  if (!hours) return "";
  return [
    hours.week,
    [hours.startTime, hours.endTime].filter(Boolean).join("~"),
  ]
    .filter(Boolean)
    .join(" ");
});
const introText = computed(() => {
  const intro = poi.value?.introduction;
  const text =
    locale.value === "en" ? intro?.introductionEn : intro?.introduction;
  return formatRichText(text);
});
const mediaList = computed(() => poi.value?.mediaList || []);
const distanceText = computed(() =>
  poi.value?.DISTANCE ? formatUnit(poi.value.DISTANCE) : "",
);
const hasBaseInfo = computed(() =>
  Boolean(poi.value?.phone || poi.value?.PER_COST || poi.value?.business),
);
const metaItems = computed(() => {
  if (!poi.value) return [];
  const regionName =
    locale.value === "en" ? poi.value.REGION_EN : poi.value.REGION_NAME;
  return [
    regionName,
    poi.value.ROOM_NUM,
    poi.value.FLOOR_NAME,
    distanceText.value,
  ].filter(Boolean);
});

const isVideo = (url = "") =>
  [".mp4", ".webm", ".ogg", ".mov", ".m3u8"].some((ext) =>
    String(url).toLowerCase().includes(ext),
  );

const formatRichText = (text) => {
  if (!text) return "";
  return String(text).replace(/\n/g, "<br/>").replace(/ /g, "&nbsp;");
};

const formatUnit = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return value;
  return num > 1000
    ? `${parseFloat((num / 1000).toFixed(1))}km`
    : `${parseInt(num, 10)}m`;
};

const getLngLat = (item) => {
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
  const locateFloor = Number(
    locatePoint.floor === "all" ? 0 : locatePoint.floor,
  );
  const poiFloor = Number(item.FLOOR_NUMBER ?? item.floor ?? 0);
  if (Number.isFinite(locateFloor) && Number.isFinite(poiFloor)) {
    const diff = locateFloor * poiFloor < 0 ? 1 : 0;
    distance += (Math.abs(locateFloor - poiFloor) - diff) * 20;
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

  const business = next.mode?.find?.(
    (item) => item.name === "business",
  )?.content;
  if (business) {
    next.business = {
      ...business,
      businessHours: business.businessHours?.[0],
      businessHoursEn: business.businessHoursEn?.[0],
    };
    if (!next.business.businessHours && !next.business.businessHoursEn)
      next.business = null;
  }

  next.introduction =
    next.mode?.find?.((item) => item.name === "introduction")?.content ||
    next.introduction ||
    null;
  next.mediaList = [
    ...(Array.isArray(next.images) ? next.images : []),
    ...(Array.isArray(next.videos) ? next.videos : []),
  ].filter(Boolean);
  next.DISTANCE = getDistance(next);
  return next;
};

const createMarker = () => {
  if (marker || !window.brtmap?.Symbol?.DivMarker || !$map) return;
  marker = new window.brtmap.Symbol.DivMarker({
    content: "<i></i>",
    mainClassName: "map-poi-detail-marker-zindex",
    className: "map-poi-detail-marker",
    clickable: false,
    zIndex: 9,
  }).addTo($map);
};

const moveMapToPoi = (item) => {
  const lngLat = getLngLat(item);
  if (!$map || !lngLat) return;

  createMarker();
  marker?.show?.();
  marker?.setCoords?.(
    lngLat,
    item.FLOOR_NUMBER ?? item.FLOOR_ID ?? "all",
    item.BUILDING_ID ?? "all",
  );

  focusPoiOnMap(item, {
    minZoom: 19,
    isCurrent: () => visible.value && poi.value === item,
  }).catch((error) => console.warn("[map POI] Focus failed", error));
};

const initSlider = async () => {
  if (!domRef.value || !dragRef.value) return;
  sliderReady.value = true;
  await nextTick();
  const minHeight = domRef.value.clientHeight;
  const nextParams = {
    dragElement: dragRef.value,
    height: minHeight,
    minHeight,
    maxHeight: window.innerHeight - 24,
  };
  if (slideParams) Object.assign(slideParams, nextParams);
  else slideParams = nextParams;
  if (!slider) {
    slider = new TouchSlider(domRef.value, slideParams);
    slider.on("start", () => {
      bottomStore.setDragging(true);
    });
    slider.on("change", (height) => {
      slideStatus.value = height >= slideParams.maxHeight - 1 ? "full" : null;
      if (visible.value) bottomStore.setBottom(height, "map-poi-detail");
    });
    slider.on("end", () => {
      bottomStore.setDragging(false);
    });
  }
  bottomStore.setBottom(minHeight, "map-poi-detail");
};

const showMessage = (content) => {
  window.clearTimeout(messageTimer);
  message.value = content;
  messageTimer = window.setTimeout(() => {
    message.value = "";
  }, 2000);
};

const show = async (source) => {
  if (!source) return;
  poi.value = normalizePoi(source);
  slider?.destroy?.();
  slider = null;
  slideParams = null;
  slideStatus.value = null;
  sliderReady.value = false;
  domRef.value?.style.removeProperty("height");
  domRef.value?.style.removeProperty("transition");
  visible.value = true;
  bottomStore.setDragging(false);
  $map?.setVisibilityMode?.("always");
  moveMapToPoi(poi.value);
  await nextTick();
  await initSlider();
};

const hide = (options = {}) => {
  if (!visible.value) return;
  const shouldRestoreSearch = poi.value?.fromSearch;
  const searchSource = poi.value?.searchSource;
  visible.value = false;
  bottomStore.reset("map-poi-detail");
  if (!options.preserveVisibilityMode) $map?.setVisibilityMode?.("auto");
  if ($dom) $dom.style.transform = "";
  marker?.clear?.();
  marker?.hide?.();
  if (shouldRestoreSearch && !options.suppressRestore)
    window.dispatchEvent(
      new CustomEvent("map-poi-detail.close-from-search", {
        detail: { source: searchSource },
      }),
    );
};

const close = () => {
  hide();
};

const toggleCollection = () => {
  if (!poi.value) return;
  const collected = collectionStore.toggle(poi.value);
  showMessage(
    collected
      ? t({ zh: "收藏成功", en: "Added to collection" })
      : t({ zh: "已取消收藏", en: "Removed from collection" }),
  );
};

const sharing = ref(false);
const onShare = async () => {
  const current = poi.value;
  if (!current || sharing.value) return;
  const project = useAppStore(pinia).project;
  const english = locale.value === "en";
  const name = english ? current.NAME_EN || current.EN : current.NAME;
  const buildingName = english
    ? current.BUILDING_EN || current.addressEn || project?.nameEn
    : current.BUILDING_NAME || current.address || project?.name;
  const sharePath = globalThis.location.href.split("#")[0].split("?")[0];
  sharing.value = true;
  try {
    await Share.toPage({
      buildingName,
      poiName: name,
      poiId: current.POI_ID,
      floorName: current.FLOOR_NAME,
      title: `${name} - ${current.FLOOR_NAME}`,
      path: `${sharePath}#/map?type=1&poiId=${encodeURIComponent(current.POI_ID)}&t=${Date.now()}`,
      imageUrl: "",
      poi: current,
    });
    emit("share", current);
  } catch (error) {
    console.error('POI share failed', error);
    showMessage(error?.code === 'WECHAT_MINI_PROGRAM' ? error.message : t('poiShare.failed'));
  } finally {
    sharing.value = false;
  }
};

const goHere = () => {
  window.dispatchEvent(
    new CustomEvent("map-poi-detail.goto", {
      detail: {
        poi: poi.value,
        returnState: { component: "map-poi-detail", poi: poi.value },
      },
    }),
  );
};

const callPhone = () => {
  const phone = String(poi.value?.phone || "");
  if (/^1\d{10}$/.test(phone)) location.href = `tel:${phone}`;
  else showMessage(t({ zh: "号码错误", en: "Number error" }));
};

onUnmounted(() => {
  window.clearTimeout(messageTimer);
  bottomStore.reset("map-poi-detail");
  slider?.destroy?.();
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
.brtcc-map-poi-detail {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  border-radius: 24px 24px 0 0;
  background: #ffffff;
  box-shadow: var(--brt-box-shadow);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  height: 200px;
  transform: translateY(100%);
  transition:
    transform 0.15s linear,
    opacity 0.15s linear,
    height 0.2s linear;

  &.visible {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateY(0);
  }

  &.slider-ready {
    display: flex;
    flex-direction: column;
  }

  > .drag {
    position: absolute;
    top: 0;
    left: 50%;
    height: 25px;
    padding: 6px 12px;
    display: flex;
    justify-content: center;
    transform: translateX(-50%);
    touch-action: none;

    &::before {
      content: "";
      display: block;
      width: 32px;
      height: 4px;
      border-radius: 3px;
      background: #dedede;
    }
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

      &.collected {
        color: #e6b800;
      }
    }
  }

  > .body {
    padding: 25px 12px 18px;
    overflow: hidden;

    &.scroll {
      overflow-x: hidden;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
  }

  > .footer {
    position: relative;
    z-index: 20;
    padding: 12px 12px 20px;
    background: #ffffff;
    box-shadow: var(--brt-box-shadow);

    > button {
      width: 100%;
      height: 50px;
      border: 0;
      border-radius: 12px;
      background: var(--brt-primary-gradient-bg, var(--brt-primary));
      color: #ffffff;
      font-size: 18px;
      font-weight: 600;
    }
  }

  &.slider-ready > .body {
    flex: 1;
    min-height: 0;
  }

  &.slider-ready > .footer {
    flex: 0 0 auto;
  }
}

.poi-intro {
  min-width: 0;

  > h2 {
    max-width: calc(100% - 130px);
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

.poi-media {
  height: 200px;
  margin-top: 24px;
  display: flex;
  gap: 8px;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;

  &::-webkit-scrollbar {
    display: none;
  }
}

.media-item {
  min-width: 100%;
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
  scroll-snap-align: start;

  > img,
  > video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.poi-section {
  padding-top: 20px;

  > h3 {
    margin: 0;
    padding: 6px 0;
    color: var(--brt-text-color, #232323);
    font-size: 14px;
    line-height: 20px;
    font-weight: 500;
  }

  > p,
  > .content {
    margin: 0;
    color: var(--brt-font-color-a2, rgba(35, 35, 35, 0.6));
    font-size: 12px;
    line-height: 18px;
    word-break: break-all;
  }

  > .content {
    font-size: 14px;
    line-height: 20px;
  }

  .tel > .brt-icon {
    margin-left: 4px;
    font-size: 14px;
  }
}

.empty {
  height: 160px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--brt-font-color-a3, rgba(35, 35, 35, 0.4));
  font-size: 12px;

  > .brt-icon {
    font-size: 30px;
    opacity: 0.4;
  }
}


.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<style lang="less">
.map-poi-detail-marker-zindex {
  z-index: 9 !important;
}

.map-poi-detail-marker {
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
