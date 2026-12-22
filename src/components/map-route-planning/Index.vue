<template>
  <div v-show="visible" class="brtcc-map-route-planning">
    <HeaderModule
      :end-value="endValue"
      :header-visible="headerVisible"
      :route-mode="routeMode"
      :available-modes="availableNavigationModes"
      :search-visible="searchVisible"
      :start-value="startValue"
      :t="t"
      @back="onBack"
      @end-value="endValue = $event"
      @focus="openSearch"
      @input="onInput"
      @map-select="openMapSelect"
      @route-mode="setRouteMode"
      @start-value="startValue = $event"
      @swap="swapPoint"
      @use-location="useMyLocation"
    />

    <SearchModule
      :can-load-more="canLoadMore"
      :get-poi-id="getPoiId"
      :history-records="historyRecords"
      :load-more-text="loadMoreText"
      :records="records"
      :search-value="searchValue"
      :search-visible="searchVisible"
      :t="t"
      @clear-history="clearHistory"
      @load-more="loadMore"
      @select="selectPoi"
    />

    <SelectModule
      :select-visible="selectVisible"
      :t="t"
      @close="closeMapSelect"
    />

    <FooterModule
      :navigation-enabled="hasNavigationMode(appStore.locateNavigate, routeMode)"
      :end-poi="endPoi"
      :footer-visible="footerVisible"
      :planning="planning"
      :route-mode="routeMode"
      :route-option-key="routeOptionKey"
      :route-options="routeOptions"
      :route-status="routeStatus"
      :start-poi="startPoi"
      :t="t"
      @navi="toNavi"
      @route-option="setRouteOption"
      @height-change="syncFooterHeight"
    />

    <PageError v-if="visible && message">{{ message }}</PageError>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import i18n from "@/i18n";
import { searchMapPois } from "@/api";
import { useAppStore } from "@/pinia";
import components from "@/components";
import { $map, mapReady } from "@/brtmap/map";
import { $locatePoint } from "@/brtmap/location";
import { bottomStore } from "@/stores/bottomStore";
import { hasNavigationMode, resolveRouteMode } from '@/brtmap/navigation/options';
import {
  $route,
  clearRoute,
  beginRouteView,
  restoreRouteView,
  endPoint,
  fitRouteBounds,
  getPoiLngLat,
  routePlanning,
  setEnd,
  setParams,
  setStart,
  startPoint,
} from "@/brtmap/map/route";
import FooterModule from "./modules/FooterModule.vue";
import HeaderModule from "./modules/HeaderModule.vue";
import SearchModule from "./modules/SearchModule.vue";
import SelectModule from "./modules/SelectModule.vue";

const emit = defineEmits([
  "close",
  "show",
  "hide",
  "route-planning",
  "to-navi",
  "height-change",
]);

const appStore = useAppStore();
const visible = ref(false);
const headerVisible = ref(false);
const footerVisible = ref(false);
const searchVisible = ref(false);
const selectVisible = ref(false);
const searchType = ref("end");
const startPoi = ref(null);
const endPoi = ref(null);
const startValue = ref("");
const endValue = ref("");
const searchValue = ref("");
const records = ref([]);
const historyRecords = ref([]);
const planning = ref(false);
const routeStatus = ref(0);
const routeMode = ref("walk");
const availableNavigationModes = computed(() => ['walk', 'drive'].filter(mode => hasNavigationMode(appStore.locateNavigate, mode)));
const routeOptionKey = ref("shortest");
const routeOptionInfos = ref([]);
const routeData = ref(null);
const returnState = ref(null);
const pageIndex = ref(0);
const pageTotal = ref(0);
const total = ref(0);
const loading = ref(false);
const message = ref("");

const pageSize = 20;
const historyKey = `map-route-planning-historys:${appStore.projectId}`;
let searchTimer = null;
let requestId = 0;
let messageTimer = null;
let unbindMapSelect = null;
let mapSelectPreviousState = null;
let planningModelsKey = "";
let planningModels = null;
let planningModelsRequest = null;
let analysisId = 0;

const t = (text, vars) => i18n.global.t(text, vars);
const routePlanningOptions = {
  drive: [
    {
      key: "drive",
      title: { zh: "推荐路线", en: "Recommended route" },
      params: {
        roadType: "drive",
        sameFloorFirst: true,
        ignoreStartMeters: true,
        ignoreEndMeters: true,
      },
    },
  ],
  walk: [
    {
      key: "shortest",
      title: { zh: "推荐路线", en: "Recommended route" },
      params: {
        roadType: "walk",
        sameFloorFirst: false,
        ignoreStartMeters: true,
        ignoreEndMeters: true,
      },
    },
    {
      key: "same-floor",
      title: { zh: "同层优先", en: "Same floor" },
      params: {
        roadType: "walk",
        sameFloorFirst: true,
        ignoreStartMeters: true,
        ignoreEndMeters: true,
      },
    },
    {
      key: "escalator",
      title: { zh: "扶梯", en: "Escalator" },
      params: {
        roadType: "walk",
        ignore: ["150012", "150013"],
        ignoreStartMeters: true,
        ignoreEndMeters: true,
      },
    },
    {
      key: "elevator",
      title: { zh: "电梯", en: "Elevator" },
      params: {
        roadType: "walk",
        ignore: ["150012", "150014"],
        ignoreStartMeters: true,
        ignoreEndMeters: true,
      },
    },
    {
      key: "stairs",
      title: { zh: "楼梯", en: "Stairs" },
      params: {
        roadType: "walk",
        ignore: ["150013", "150014"],
        ignoreStartMeters: true,
        ignoreEndMeters: true,
      },
    },
  ],
};
const canLoadMore = computed(
  () =>
    searchValue.value && !loading.value && records.value.length < total.value,
);
const loadMoreText = computed(() => {
  if (loading.value) return t({ zh: "加载中...", en: "Loading..." });
  if (!records.value.length) return "";
  return t({ zh: "没有更多了", en: "No more" });
});

const activeRoute = computed(() => {
  const result = routeData.value;
  return Array.isArray(result) ? result[0] : result;
});

const routeDistanceValue = computed(() => {
  const value = Number(
    activeRoute.value?.result?.distance ??
      activeRoute.value?.properties?.distance,
  );
  return Number.isFinite(value) ? value : 0;
});

const routeDistance = computed(() => {
  return formatRouteDistance(routeDistanceValue.value);
});

const formatRouteDistance = (distance) => {
  if (!distance) return "--";
  return distance >= 1000
    ? `${(distance / 1000).toFixed(1)}km`
    : `${Math.round(distance)}m`;
};

const formatRouteDuration = (distance, mode = routeMode.value) => {
  if (!distance) return "--";
  const speed = mode === "drive" ? 6 : 1.2;
  const minutes = Math.max(1, Math.round(distance / speed / 60));
  return t({ zh: "约{0}分钟", en: "About {0} min" }, [minutes]);
};

const getRouteOption = (key = routeOptionKey.value, mode = routeMode.value) => {
  return (
    routePlanningOptions[mode]?.find((option) => option.key === key) ||
    routePlanningOptions[mode]?.[0]
  );
};

const resetRouteOption = () => {
  routeOptionKey.value = routePlanningOptions[routeMode.value]?.[0]?.key || "";
};

const routeOptions = computed(() => {
  if (routeOptionInfos.value.length) return routeOptionInfos.value;
  const option = getRouteOption();
  if (!option) return [];
  return [
    {
      key: option.key,
      title: t(option.title),
      distance: routeDistance.value,
      duration: formatRouteDuration(routeDistanceValue.value),
    },
  ];
});

const getPoiId = (poi = {}) =>
  poi.POI_ID ||
  poi.ID ||
  `${poi.NAME || poi.name}-${poi.FLOOR_ID || poi.FLOOR_NUMBER || poi.floor || ""}`;

const getPoiName = (poi = {}) =>
  i18n.global.locale === "en"
    ? poi.NAME_EN ||
      poi.EN ||
      poi.NAME ||
      poi.name ||
      poi.CATEGORY_EN ||
      poi.CATEGORY_NAME
    : poi.NAME || poi.name || poi.CATEGORY_NAME || poi.CATEGORY_EN;

const getPoiInputValue = (poi = {}) =>
  [getPoiName(poi), poi.FLOOR_NAME || poi.floorName]
    .filter(Boolean)
    .join(" · ");

const hasRouteResult = (result) => {
  if (Array.isArray(result)) return result.length > 0;
  return Boolean(result);
};

const showMessage = (content) => {
  window.clearTimeout(messageTimer);
  message.value = content;
  messageTimer = window.setTimeout(() => {
    message.value = "";
  }, 2200);
};

const syncFooterHeight = (measuredHeight = 0) => {
  if (!visible.value || !footerVisible.value) return;
  bottomStore.setBottom(measuredHeight, "route-planning");
  emit("height-change", measuredHeight);
};

const loadHistory = () => {
  try {
    historyRecords.value = JSON.parse(
      window.localStorage.getItem(historyKey) || "[]",
    );
  } catch {
    historyRecords.value = [];
  }
};

const saveHistory = () => {
  window.localStorage.setItem(historyKey, JSON.stringify(historyRecords.value));
};

const addHistory = (poi) => {
  const id = getPoiId(poi);
  if (!id) return;
  const item = JSON.parse(JSON.stringify(poi));
  historyRecords.value = [
    item,
    ...historyRecords.value.filter((record) => getPoiId(record) !== id),
  ].slice(0, 10);
  saveHistory();
};

const clearHistory = () => {
  historyRecords.value = [];
  saveHistory();
};

const resetSearch = () => {
  records.value = [];
  pageIndex.value = 0;
  pageTotal.value = 0;
  total.value = 0;
};

const query = async (isClear = false) => {
  window.clearTimeout(searchTimer);
  if (isClear) resetSearch();
  if (!searchValue.value || !appStore.projectId) return;

  const id = Date.now();
  requestId = id;
  loading.value = true;
  searchTimer = window.setTimeout(async () => {
    try {
      const res = await searchMapPois(appStore.projectId, {
        allowNameEmpty: false,
        category3Ids: [],
        key: searchValue.value,
        pageNo: pageIndex.value,
        pageSize,
      });
      if (requestId !== id || res?.code !== 0) return;

      const { content = [], elemTotal = 0, pageTotal: pages = 0 } = res.result || {};
      total.value = elemTotal;
      pageTotal.value = pages;
      records.value =
        pageIndex.value === 0 ? content : records.value.concat(content);
    } finally {
      if (requestId === id) loading.value = false;
    }
  }, 200);
};

const loadMore = () => {
  if (!canLoadMore.value || pageIndex.value + 1 >= pageTotal.value) return;
  pageIndex.value += 1;
  query();
};

const onInput = (event) => {
  searchValue.value = event.target.value;
  query(true);
};

const openSearch = (type) => {
  window.dispatchEvent(
    new CustomEvent("map-route-planning.search-visible", { detail: true }),
  );
  components.trigger("map-poi-detail", "hide", {
    suppressRestore: true,
    preserveVisibilityMode: true,
  });
  components.hide("map-poi-intro");
  searchType.value = type;
  searchValue.value = "";
  if (type === "start") {
    startValue.value = "";
    if (endPoi.value) endValue.value = getPoiInputValue(endPoi.value);
  } else {
    endValue.value = "";
    if (startPoi.value) startValue.value = getPoiInputValue(startPoi.value);
  }
  searchVisible.value = true;
  footerVisible.value = false;
  loadHistory();
};

const closeSearch = () => {
  window.dispatchEvent(
    new CustomEvent("map-route-planning.search-visible", { detail: false }),
  );
  searchVisible.value = false;
  searchValue.value = "";
  resetSearch();
  if (startPoi.value) startValue.value = getPoiInputValue(startPoi.value);
  if (endPoi.value) endValue.value = getPoiInputValue(endPoi.value);
  footerVisible.value = visible.value && !selectVisible.value;
};

const applyPoint = async (poi, type = searchType.value, shouldFit = true) => {
  const lngLat = getPoiLngLat(poi);
  if (!lngLat) {
    showMessage(
      t({
        zh: "该点缺少坐标，无法规划路线",
        en: "This point has no coordinate",
      }),
    );
    return;
  }

  const nextPoi = { ...poi, LNG: lngLat.lng, LAT: lngLat.lat };
  resetRouteOption();
  if (type === "start") {
    startPoi.value = nextPoi;
    startValue.value = getPoiInputValue(nextPoi);
    await setStart(nextPoi, false);
  } else {
    endPoi.value = nextPoi;
    endValue.value = getPoiInputValue(nextPoi);
    await setEnd(nextPoi, false);
  }

  if (startPoi.value && endPoi.value) await analyzeRoute(shouldFit);
};

const selectPoi = async (poi) => {
  addHistory(poi);
  await applyPoint(poi);
  closeSearch();
};

const getLocatePoi = () => {
  const point = $locatePoint;
  if (!point) return null;
  return {
    POI_ID: "my-locate-poi",
    NAME: "我的位置",
    NAME_EN: "My Location",
    LNG: point.lng,
    LAT: point.lat,
    LABEL_X: point.x,
    LABEL_Y: point.y,
    FLOOR_NUMBER: point.floor,
    BUILDING_ID: point.buildingID,
  };
};

const useMyLocation = async () => {
  const poi = getLocatePoi();
  if (!poi) {
    showMessage(
      t({ zh: "暂未获取到当前位置", en: "Current location unavailable" }),
    );
    return;
  }
  await applyPoint(poi);
  closeSearch();
};

const setRouteMode = async (mode) => {
  if (!hasNavigationMode(appStore.locateNavigate, mode)) return;
  if (routeMode.value === mode) return;
  routeMode.value = mode;
  routeOptionKey.value = mode === "drive" ? "drive" : "shortest";
  await analyzeRoute(true);
};

const getRoutePointsKey = () =>
  [startPoint, endPoint]
    .map((point) =>
      [point?.lng, point?.lat, point?.floor, point?.buildingID].join(","),
    )
    .join("|");

const getPlanningModels = () => {
  const key = getRoutePointsKey();
  if (key === planningModelsKey) return Promise.resolve(planningModels);
  if (planningModelsRequest?.key === key) return planningModelsRequest.promise;

  const promise = Promise.resolve(
    $route?.getPlanningModels?.(
      startPoint,
      endPoint,
      routePlanningOptions.walk[0].params,
    ),
  )
    .then((models) => {
      const model = Array.isArray(models) ? models[0] : models;
      if (key === getRoutePointsKey()) {
        planningModelsKey = key;
        planningModels = model;
      }
      return model;
    })
    .finally(() => {
      if (planningModelsRequest?.key === key) planningModelsRequest = null;
    });

  planningModelsRequest = { key, promise };
  return promise;
};

const getRouteOptionInfos = async () => {
  const options = routePlanningOptions[routeMode.value] || [];
  if (routeMode.value === "drive") {
    return options.map((option) => ({
      key: option.key,
      title: t(option.title),
      distance: routeDistance.value,
      duration: formatRouteDuration(routeDistanceValue.value, "drive"),
    }));
  }

  try {
    const model = await getPlanningModels();
    return options
      .map((option) => ({ option, distance: Number(model?.[option.key]) }))
      .filter(({ distance }) => Number.isFinite(distance) && distance > 0)
      .map(({ option, distance }) => ({
        key: option.key,
        title: t(option.title),
        distance: formatRouteDistance(distance),
        duration: formatRouteDuration(distance, "walk"),
      }));
  } catch (error) {
    console.warn(error);
    return [];
  }
};

const setRouteOption = async (key) => {
  if (routeOptionKey.value === key || !getRouteOption(key)) return;
  routeOptionKey.value = key;
  components.show("loading");
  try {
    await analyzeRoute(true, true);
  } finally {
    components.hide("loading");
  }
};

const analyzeRoute = async (shouldFit = false, keepCurrentResult = false) => {
  if (!startPoi.value || !endPoi.value) return;
  const requestId = ++analysisId;
  planning.value = true;
  if (!keepCurrentResult) {
    routeStatus.value = 1;
    routeData.value = null;
    routeOptionInfos.value = [];
  }
  const option = getRouteOption();
  setParams(option?.params, false);
  try {
    const result = await routePlanning();
    if (!visible.value || requestId !== analysisId) return;
    routeData.value = result;
    routeStatus.value = hasRouteResult(result) ? 2 : -1;
    if (hasRouteResult(result)) {
      routeOptionInfos.value = await getRouteOptionInfos();
      if (!visible.value || requestId !== analysisId) return;
      if (shouldFit) fitRouteBounds();
    }
    emit("route-planning", {
      startPoi: startPoi.value,
      endPoi: endPoi.value,
      indoorRouteParams: option?.params,
    });
  } catch (error) {
    if (!visible.value || requestId !== analysisId) return;
    routeStatus.value = -1;
    console.warn(error);
  } finally {
    if (requestId === analysisId) planning.value = false;
  }
};

const swapPoint = async () => {
  const oldStart = startPoi.value;
  const oldStartValue = startValue.value;
  startPoi.value = endPoi.value;
  startValue.value = endValue.value;
  endPoi.value = oldStart;
  endValue.value = oldStartValue;
  resetRouteOption();
  await setStart(startPoi.value, false);
  await setEnd(endPoi.value, false);
  await analyzeRoute(true);
};

const getMapSelectPoi = (event = {}) => {
  const lngLat = event.lngLat || event.coord || event.coordinate || event.point;
  const lng = Number(lngLat?.lng ?? lngLat?.[0] ?? event.lng);
  const lat = Number(lngLat?.lat ?? lngLat?.[1] ?? event.lat);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;

  const floorInfo = $map?.getCurrentFloorInfo?.();
  return {
    POI_ID: `map-point-${Date.now()}`,
    NAME: "地图选点",
    NAME_EN: "Picked point",
    LNG: lng,
    LAT: lat,
    FLOOR_NUMBER: floorInfo?.floorNumber ?? event.floor ?? "all",
    BUILDING_ID: floorInfo?.buildingID ?? event.buildingID,
  };
};

const resetMapSelect = () => {
  selectVisible.value = false;
  mapSelectPreviousState = null;
  unbindMapSelect?.();
  unbindMapSelect = null;
};

const bindMapSelect = () => {
  const selection = mapSelectPreviousState;
  mapReady((map) => {
    if (selection !== mapSelectPreviousState) return;
    const handler = async (event) => {
      if (!selectVisible.value || event?.poi) return;
      const poi = getMapSelectPoi(event);
      if (!poi) return;
      await applyPoint(poi);
      if (selection === mapSelectPreviousState) closeMapSelect(false);
    };
    map?.on?.("click", handler);
    unbindMapSelect = () => map?.off?.("click", handler);
  });
};

const openMapSelect = () => {
  if (selectVisible.value) return;
  mapSelectPreviousState = {
    headerVisible: headerVisible.value,
    footerVisible: footerVisible.value,
    searchVisible: searchVisible.value,
  };
  searchVisible.value = false;
  footerVisible.value = false;
  headerVisible.value = false;
  selectVisible.value = true;
  window.dispatchEvent(
    new CustomEvent("map-route-planning.search-visible", { detail: false }),
  );
  bindMapSelect();
};

const closeMapSelect = (restorePrevious = true) => {
  const previous = mapSelectPreviousState;
  resetMapSelect();
  components.hide("map-poi-intro");
  headerVisible.value =
    restorePrevious && previous ? previous.headerVisible : true;
  searchVisible.value =
    restorePrevious && previous ? previous.searchVisible : false;
  footerVisible.value =
    restorePrevious && previous ? previous.footerVisible : visible.value;
  window.dispatchEvent(
    new CustomEvent("map-route-planning.search-visible", { detail: searchVisible.value }),
  );
};

const show = async (options = {}) => {
  const shouldFit = options.fitInitialRoute !== false;
  beginRouteView();
  if (options.returnState && !visible.value)
    returnState.value = options.returnState;
  routeMode.value = resolveRouteMode(options.routeMode || routeMode.value, appStore.locateNavigate);
  resetRouteOption();
  components.trigger("map-poi-detail", "hide", {
    suppressRestore: true,
    preserveVisibilityMode: true,
  });
  visible.value = true;
  $map?.setVisibilityMode?.("always");
  mapReady((map) => {
    if (visible.value) map?.setVisibilityMode?.("always");
  });
  headerVisible.value = true;
  footerVisible.value = true;
  searchVisible.value = false;
  window.dispatchEvent(
    new CustomEvent("map-route-planning.search-visible", { detail: false }),
  );
  resetMapSelect();
  emit("show");
  window.dispatchEvent(new CustomEvent("map-route-planning.show"));
  if (options.forceLocateStart) {
    const locatePoi = getLocatePoi();
    if (locatePoi) await applyPoint(locatePoi, "start", shouldFit);
  }
  if (options.startPoi) await applyPoint(options.startPoi, "start", shouldFit);
  if (options.endPoi) await applyPoint(options.endPoi, "end", shouldFit);
  if (options.autoLocateStart && !startPoi.value) {
    const locatePoi = getLocatePoi();
    if (locatePoi) await applyPoint(locatePoi, "start", shouldFit);
  }
};

const hide = ({ preserveRoute = false } = {}) => {
  analysisId += 1;
  planning.value = false;
  if (!preserveRoute) restoreRouteView();
  visible.value = false;
  headerVisible.value = false;
  footerVisible.value = false;
  searchVisible.value = false;
  window.dispatchEvent(
    new CustomEvent("map-route-planning.search-visible", { detail: false }),
  );
  resetMapSelect();
  bottomStore.reset("route-planning");
  emit("height-change", 0);
  emit("hide");
  window.dispatchEvent(new CustomEvent("map-route-planning.hide"));
};

const clear = () => {
  clearRoute();
  startPoi.value = null;
  endPoi.value = null;
  startValue.value = "";
  endValue.value = "";
  routeStatus.value = 0;
  routeData.value = null;
  routeOptionInfos.value = [];
  planningModelsKey = "";
  planningModels = null;
  planningModelsRequest = null;
};

const close = () => {
  const previousState = returnState.value;
  components.hide("map-poi-intro");
  clear();
  returnState.value = null;
  hide();
  emit("close");
  if (previousState?.component && previousState?.poi)
    components.show(previousState.component, previousState.poi);
};

const reset = () => {
  clear();
  returnState.value = null;
  hide();
};

const onBack = () => {
  if (selectVisible.value) {
    closeMapSelect();
    return;
  }
  if (searchVisible.value) {
    closeSearch();
    return;
  }
  close();
};

const toNavi = (type) => {
  if (type !== 'simulate' && !hasNavigationMode(appStore.locateNavigate, routeMode.value)) return;
  if (type !== "simulate" && !getLocatePoi()) {
    showMessage(
      t({
        zh: "未检测到定位，无法导航",
        en: "Location not detected. Navigation unavailable",
      }),
    );
    return;
  }
  const options = {
    type,
    mode: routeMode.value,
    startPoi: startPoi.value,
    endPoi: endPoi.value,
    startPoint,
    endPoint,
    indoorRouteParams: { roadType: routeMode.value },
    indoorRoutes: routeData.value,
    distance: routeDistanceValue.value,
  };
  emit("to-navi", options);
  window.dispatchEvent(
    new CustomEvent("map-navi.prepare", { detail: { type } }),
  );
  components.show("map-navi", options);
  hide({ preserveRoute: true });
};

const syncRouteFloorMarks = () => {
  const getFloor = (poi) =>
    Number(poi?.FLOOR_NUMBER ?? poi?.floor ?? poi?.floorNumber);
  window.dispatchEvent(
    new CustomEvent("map-route-planning.floors", {
      detail: {
        startFloor: visible.value ? getFloor(startPoi.value) : null,
        endFloor: visible.value ? getFloor(endPoi.value) : null,
      },
    }),
  );
};

watch([visible, footerVisible], ([shown, footerShown]) => {
  if (!shown || !footerShown) {
    bottomStore.reset("route-planning");
    emit("height-change", 0);
  }
});
watch([visible, startPoi, endPoi], syncRouteFloorMarks, { immediate: true });

const hideFooterForPoiIntro = () => {
  if (!visible.value) return;
  footerVisible.value = false;
};

const restoreFooterAfterPoiIntro = () => {
  if (visible.value && !searchVisible.value && !selectVisible.value)
    footerVisible.value = true;
};

onMounted(() => {
  loadHistory();
  window.addEventListener(
    "map-route-planning.poi-intro-show",
    hideFooterForPoiIntro,
  );
  window.addEventListener("map-poi-intro.hide", restoreFooterAfterPoiIntro);
});

onUnmounted(() => {
  window.clearTimeout(searchTimer);
  window.clearTimeout(messageTimer);
  resetMapSelect();
  bottomStore.reset("route-planning");
  restoreRouteView();
  window.removeEventListener(
    "map-route-planning.poi-intro-show",
    hideFooterForPoiIntro,
  );
  window.removeEventListener("map-poi-intro.hide", restoreFooterAfterPoiIntro);
});

defineExpose({
  get visible() {
    return visible.value;
  },
  show,
  hide,
  close,
  reset,
  clear,
  setStart: (poi) => {
    show();
    return applyPoint(poi, "start");
  },
  setEnd: (poi) => {
    show();
    return applyPoint(poi, "end");
  },
  refreshRoute: () => analyzeRoute(true),
});
</script>

<style lang="less">
.brtcc-map-route-planning {
  position: absolute;
  inset: 0;
  z-index: 10000;
  pointer-events: none;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.map-route-planning-marker-zindex {
  z-index: 1000 !important;
}
.map-route-planning-start-marker,
.map-route-planning-end-marker {
  display: block;
  width: 0;
  height: 0;
  z-index: 1000 !important;
  &::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -4px;
    width: 30px;
    height: 42px;
    background: center no-repeat;
    background-size: 100% auto;
    transform: translateX(-50%);
  }
}
.map-route-planning-start-marker::after {
  background-image: url("@/assets/map/start.png");
}
.map-route-planning-start-marker.en::after {
  background-image: url("@/assets/map/start-en.png");
}
.map-route-planning-end-marker::after {
  background-image: url("@/assets/map/end.png");
}
.map-route-planning-end-marker.en::after {
  background-image: url("@/assets/map/end-en.png");
}
</style>
