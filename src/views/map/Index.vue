<template>
  <div :class="['map-page', { 'ar-navigating': arNavigating }]">
    <div ref="mapRef" class="map-container"></div>
    <PageError v-if="poiError">{{ poiError }}</PageError>
    <p v-if="syncLoading" class="map-sync-status" role="status">
      {{ i18n.global.t("home.loading") }}
    </p>
    <MapModels />
    <MapStickers />
    <MapVrPreviewPoints
      :visible="vrMarkersVisible"
      :focus-allowed="vrMarkerFocusAllowed"
      @change="openVrPoint"
    />
    <MapControlTransition direction="left">
      <CompassControl
        v-show="!navigating && !navigationEnded && !routePlanningVisible"
      />
    </MapControlTransition>
    <MapControlTransition direction="right">
      <QuickMenuBar
        v-show="!navigating && !navigationEnded && !routePlanningVisible"
      />
    </MapControlTransition>
    <MapControlTransition direction="left">
      <FloorControl v-show="!navigating && !navigationEnded && !searching" />
    </MapControlTransition>
    <MapControlTransition direction="right">
      <LocateButton ref="locateButtonRef" v-show="!navigating && !navigationEnded && !searching" />
    </MapControlTransition>
    <MapControlTransition direction="top">
      <MapSearch
        v-show="!navigating && !navigationEnded && !routePlanningVisible"
        :show-page-back="showPageBack"
        ref="searchRef"
        @back="router.back()"
        @body-visible="searching = $event"
      />
    </MapControlTransition>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  onActivated,
  onDeactivated,
  ref,
  watch,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  createLocation,
  createMap,
  destroyLocation,
  destroyMap,
  mapReady,
  readPoiDetail,
  requestCompassAuthorization,
} from "@/brtmap";
import { focusPoiOnMap } from "@/brtmap/map/route";
import { getGuideScreenInfo, getPoiDetail } from "@/api";
import { useAppStore } from "@/pinia";
import components from "@/components";
import i18n from "@/i18n";
import MapSearch from "@/modules/search";
import CompassControl from "./components/CompassControl.vue";
import FloorControl from "./components/FloorControl.vue";
import LocateButton from "./components/LocateButton.vue";
import QuickMenuBar from "./components/QuickMenuBar.vue";
import MapControlTransition from "./components/MapControlTransition.vue";
import MapModels from "./components/MapModels.vue";
import MapStickers from "./components/MapStickers.vue";
import MapVrPreviewPoints from "./components/MapVrPreviewPoints.vue";
//
const route = useRoute();
const router = useRouter();
const appStore = useAppStore();
const mapRef = ref(null);
const searchRef = ref(null);
const locateButtonRef = ref(null);
const routePlanningVisible = ref(false);
const navigating = ref(false);
const arNavigating = ref(false);
const navigationEnded = ref(false);
const searching = ref(false);
const syncLoading = ref(false);
const poiError = ref("");
let poiErrorTimer;
let poiErrorMap;

const clearPoiError = () => {
  window.clearTimeout(poiErrorTimer);
  poiError.value = "";
};

const showPoiError = (error) => {
  if (route.path !== "/map") return;
  clearPoiError();
  poiError.value = error?.message || i18n.global.t("map.poiDetailLoadError");
  poiErrorTimer = window.setTimeout(clearPoiError, 3000);
};
const showPageBack = computed(
  () =>
    router.getRoutes().find((item) => item.path === "/")?.redirect !== "/map",
);
const vrMarkersVisible = computed(() =>
  route.path === "/map" && !syncLoading.value && !searching.value &&
  !routePlanningVisible.value && !navigating.value && !navigationEnded.value,
);
const vrMarkerFocusAllowed = computed(() =>
  vrMarkersVisible.value && !route.query.poiid && !route.query.poiId && !route.query.endpoiid &&
  !components.hasVisible(["map-poi-detail", "map-poi-intro"]),
);
let openingVrPoint = false;

async function openVrPoint(point) {
  if (!vrMarkersVisible.value || openingVrPoint) return;
  openingVrPoint = true;
  try {
    const poiId = point.poiId ?? point.poi?.POI_ID;
    await router.push({
      name: "live-vr",
      query: { id: String(point.id), poiId: poiId ? String(poiId) : undefined, t: Date.now() },
      state: { fromMapVr: true, vrPoint: point },
    });
  } finally {
    openingVrPoint = false;
  }
}

let handledPoiQueryKey = "";
let poiQueryRequest = 0;

const showSearch = () => {
  searchRef.value?.show();
};

const showRoutePlanning = () => {
  routePlanningVisible.value = true;
  searchRef.value?.suspend();
};

const hideRoutePlanning = () => {
  routePlanningVisible.value = false;
  showSearch();
};
const showNavi = (event) => {
  navigating.value = true;
  arNavigating.value = event?.detail?.type === "ar";
  searchRef.value?.bodyHide();
  nextTick(() => mapReady((map) => map?.resize?.()));
};
const hideNavi = () => {
  navigating.value = false;
  arNavigating.value = false;
  nextTick(() => mapReady((map) => map?.resize?.()));
};
const resetAfterNavigation = () => {
  routePlanningVisible.value = false;
  navigating.value = false;
  arNavigating.value = false;
  navigationEnded.value = false;
  searching.value = false;
  searchRef.value?.reset();
};
const getStoredPoi = (key) => {
  if (!key) return null;
  try {
    return JSON.parse(sessionStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};
const resolvePoiFromQuery = async (poiId, buildingId) => {
  if (!poiId || !appStore.projectId) return null;
  const activeBuildingId =
    buildingId ||
    appStore.project?.building?.id ||
    appStore.product?.buildingId;
  const response = await getPoiDetail(
    appStore.projectId,
    activeBuildingId,
    poiId,
  );
  return readPoiDetail(response);
};
const resolveGuideScreenStart = async (screenId) => {
  const product = appStore.project?.applications?.find(
    (item) => item.code === "guide-screen",
  );
  if (!product?.id) return null;
  const { result } = await getGuideScreenInfo(product.id, screenId);
  if (
    !result ||
    result.x == null ||
    result.y == null ||
    result.floorNumber == null
  )
    return null;
  return {
    ...result,
    BUILDING_ID: result.buildingID || appStore.project?.building?.id,
  };
};
const resolveCoordinateStart = ({ x, y, floor, name, nameEn }) => {
  const values = [x, y, floor];
  if (
    !values.every(
      (value) =>
        typeof value === "string" &&
        value.trim() &&
        Number.isFinite(Number(value)),
    )
  )
    return null;
  return {
    x: Number(x),
    y: Number(y),
    FLOOR_NUMBER: Number(floor),
    NAME: typeof name === "string" ? name : "",
    NAME_EN: typeof nameEn === "string" ? nameEn : "",
    BUILDING_ID: appStore.project?.building?.id || appStore.product?.buildingId,
  };
};
const handlePoiQuery = async (query = route.query) => {
  if (route.path !== "/map") return;
  const planning = String(query.type) === "2";
  const legacyRoute = planning && Boolean(query.endpoiid);
  const coordinateRoute =
    planning &&
    [query.x, query.y, query.floor].some((value) => value !== undefined);
  const syncedRoute = coordinateRoute || legacyRoute;
  const poiId = coordinateRoute
    ? query.poiId
    : legacyRoute
      ? query.endpoiid
      : query.poiid || query.poiId;
  if (!poiId) {
    clearPoiError();
    poiQueryRequest += 1;
    handledPoiQueryKey = "";
    syncLoading.value = false;
    return;
  }
  const key = [
    poiId,
    query.poiid,
    query.screenId,
    query.buildingId,
    query.type,
    query.routeMode,
    query.parkingPoiKey,
    query.t,
    query.x,
    query.y,
    query.floor,
    query.name,
    query.nameEn,
  ].join("|");
  if (handledPoiQueryKey === key) return;
  clearPoiError();
  handledPoiQueryKey = key;
  const request = ++poiQueryRequest;
  syncLoading.value = syncedRoute || Boolean(query.poiid);
  const isCurrent = () => request === poiQueryRequest && route.path === "/map";
  try {
    const [poi, startPoi] = await Promise.all([
      getStoredPoi(query.parkingPoiKey) ||
        resolvePoiFromQuery(poiId, query.buildingId),
      coordinateRoute
        ? resolveCoordinateStart(query)
        : legacyRoute &&
          (query.poiid
            ? resolvePoiFromQuery(query.poiid, query.startBuildingId)
            : query.screenId && resolveGuideScreenStart(query.screenId)),
    ]);
    if (!isCurrent()) return;
    if (!poi || (syncedRoute && !startPoi)) return;
    await new Promise((resolve) => mapReady(resolve));
    if (!isCurrent()) return;
    locateButtonRef.value?.stopFollowing();
    if (planning) {
      const focused = await focusPoiOnMap(poi, { buildingID: query.buildingId, isCurrent });
      if (!isCurrent()) return;
      components.show("map-route-planning", {
        fitInitialRoute: !focused,
        startPoi: startPoi || undefined,
        endPoi: poi,
        autoLocateStart: !syncedRoute,
        forceLocateStart: !syncedRoute && Boolean(query.emptyParkingType),
        routeMode: (
          legacyRoute ? query.routeMode !== "drive" : query.routeMode === "walk"
        )
          ? "walk"
          : "drive",
      });
    } else {
      components.show("map-poi-detail", {
        ...poi,
        BUILDING_ID: poi.BUILDING_ID ?? poi.buildingID ?? poi.buildingId ?? query.buildingId,
        isDetail: true,
      });
    }
  } catch (error) {
    if (!isCurrent()) return;
    showPoiError(error);
    console.warn("[map sync] Failed to load POI or route", error);
  } finally {
    if (isCurrent()) syncLoading.value = false;
  }
};
const showNavigationEnded = () => {
  routePlanningVisible.value = false;
  navigating.value = false;
  arNavigating.value = false;
  navigationEnded.value = true;
  searching.value = false;
  searchRef.value?.bodyHide();
};
//
onMounted(async () => {
  window.addEventListener("map-route-planning.show", showRoutePlanning);
  window.addEventListener("map-route-planning.hide", hideRoutePlanning);
  window.addEventListener("map-navi.prepare", showNavi);
  window.addEventListener("map-navi.start", showNavi);
  window.addEventListener("map-navi.hide", hideNavi);
  window.addEventListener("map-navi.ended", showNavigationEnded);
  window.addEventListener("map-navi-ended.close", resetAfterNavigation);
  try {
    // create map
    const { $dom, $map } = await createMap();
    await nextTick();
    mapRef.value?.appendChild($dom);
    $map?.resize();
    poiErrorMap = $map;
    poiErrorMap?.on?.("poi.detail-error", showPoiError);
    await createLocation($map);
    if (route.path === "/map") requestCompassAuthorization();
  } catch (error) {}
});
//
onActivated(() => {
  requestCompassAuthorization();
  searchRef.value?.query(route.query);
  handlePoiQuery(route.query).catch(() => {});
  nextTick(() => {
    mapReady((map) => map?.resize?.());
  });
});

watch(
  () => route.query,
  (query) => {
    if (route.path !== "/map") return;
    searchRef.value?.query(query);
    handlePoiQuery(query).catch(() => {});
  },
);

onDeactivated(() => {
  clearPoiError();
  poiQueryRequest += 1;
  if (syncLoading.value) handledPoiQueryKey = "";
  syncLoading.value = false;
  components.hide([
    "map-poi-detail",
    "map-poi-intro",
    "map-route-planning",
    "map-navi",
    "map-navi-ended",
  ]);
  searchRef.value?.bodyHide();
  routePlanningVisible.value = false;
  navigating.value = false;
  arNavigating.value = false;
  searching.value = false;
});

onUnmounted(() => {
  clearPoiError();
  poiErrorMap?.off?.("poi.detail-error", showPoiError);
  window.removeEventListener("map-route-planning.show", showRoutePlanning);
  window.removeEventListener("map-route-planning.hide", hideRoutePlanning);
  window.removeEventListener("map-navi.prepare", showNavi);
  window.removeEventListener("map-navi.start", showNavi);
  window.removeEventListener("map-navi.hide", hideNavi);
  window.removeEventListener("map-navi.ended", showNavigationEnded);
  window.removeEventListener("map-navi-ended.close", resetAfterNavigation);
  destroyLocation();
  destroyMap();
});
</script>

<style lang="less" scoped>
.map-page,
.map-container {
  width: 100%;
  height: 100%;
}

.map-page {
  position: relative;
  overflow: hidden;
  background: #f5f7fb;
}

.map-sync-status {
  position: absolute;
  left: 50%;
  bottom: 15%;
  z-index: 2;
  transform: translateX(-50%);
  width: max-content;
  max-width: 90%;
  padding: 8px 16px;
  border-radius: 8px;
  background: #fff;
  text-align: center;
}

.map-page.ar-navigating .map-container {
  position: absolute;
  left: -16%;
  bottom: 0;
  width: 132%;
  height: 31%;
  overflow: hidden;
  background: #f5f7fb;
  -webkit-clip-path: ellipse(60% 100% at 50% 100%);
  clip-path: ellipse(60% 100% at 50% 100%);
  z-index: 10002;
}
</style>
