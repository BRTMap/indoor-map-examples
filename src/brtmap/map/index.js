import Config from "@/config";
import i18n from "@/i18n";
import { getMapConfig, getOutdoorConfig, getPoiDetail, getRouteWayPoints } from "@/api";
import { useAppStore } from "@/pinia";
import { createDebugLog } from "./debug-log";
import { configureMapSDK, getMapInitOptions, createMap as createIndoorMap } from "./map";
import { createAMap } from "./amap";
import { createBMap } from "./bmap";
import { createGMap } from "./gmap";
import { bindPoiClick } from "./poi-click";
import { createRoute, destroyRoute } from "./route";
// location
import { $loc, locationReady } from "@/brtmap/location";

export let $dom = null;
export let $map = null;
export let $worldMap = null;
export let mapSetting = null;
export let outdoorSetting = null;

let sdkPromise = null;
let $virtualDom = null;
let disposePoiClickControl = null;
const poiDetailPromises = new Map();

export function readPoiDetail(response) {
  if (response?.result) return response.result;
  if (response?.code === 0) return null;
  throw new Error(response?.message || i18n.global.t("map.poiDetailLoadError"));
}

function loadPoiDetail(poi = {}) {
  const poiId = poi.POI_ID || poi.ID;
  const buildingId = poi.BUILDING_ID || $map?.buildingID || String(poiId || "").slice(0, 8);
  const { projectId } = useAppStore();
  const key = `${buildingId}-${poiId}-${i18n.global.locale}`;
  if (!poiId || !buildingId || !projectId) return Promise.resolve(null);

  let promise = poiDetailPromises.get(key);
  if (!promise) {
    promise = getPoiDetail(projectId, buildingId, poiId).then((response) => {
      const detail = readPoiDetail(response);
      if (!detail) return null;

      const lngLat = $map?.mercatorToLngLat?.(detail.LABEL_X, detail.LABEL_Y);
      const building = $map?.getBuilding?.(detail.BUILDING_ID);
      const coords = lngLat && building?.invertCoordInProjector?.(lngLat, true);
      if (coords) {
        detail.LNG = coords.lng;
        detail.LAT = coords.lat;
        detail.LABEL_X = coords.x;
        detail.LABEL_Y = coords.y;
      } else if (lngLat) {
        detail.LNG = lngLat.lng;
        detail.LAT = lngLat.lat;
      }
      return detail;
    }).catch((error) => {
      poiDetailPromises.delete(key);
      throw error;
    });
    poiDetailPromises.set(key, promise);
  }
  return promise;
}

function loadMapSDK() {
  if (window.brtmap?.Map) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = Config.cdns.map.sdk();
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("BRT map SDK load failed"));
    document.head.appendChild(script);
  });
  return sdkPromise;
}

function getOutdoorCenter(setting) {
  const lng = Number(setting?.lng);
  const lat = Number(setting?.lat);
  return {
    lng: Number.isFinite(lng) ? lng : 0,
    lat: Number.isFinite(lat) ? lat : 0,
  };
}

function getMapType(setting) {
  return ((setting?.opening && setting?.mapType) || "").toLowerCase();
}

function getMapCreator(type) {
  if (["gaode", "amap"].includes(type)) return createAMap;
  if (["baidu", "bmap"].includes(type)) return createBMap;
  if (["google", "gmap"].includes(type)) return createGMap;
  return createIndoorMap;
}

function createMapDom() {
  $virtualDom = document.createElement("div");
  $virtualDom.style.width = `${window.innerWidth}px`;
  $virtualDom.style.height = `${window.innerHeight}px`;
  $virtualDom.style.position = "absolute";
  $virtualDom.style.visibility = "hidden";
  $virtualDom.style.pointerEvents = "none";
  $virtualDom.style.top = "-99999px";
  document.body.appendChild($virtualDom);

  $dom = document.createElement("div");
  $dom.className = "brtmap-dom";
  $dom.style.width = "100%";
  $dom.style.height = "100%";
  $virtualDom.appendChild($dom);
}

export function mapReady(callback) {
  if ($map) $map.mapReady(callback);
  else window.addEventListener("brtmap.ready", () => callback($map), { once: true });
}

export async function createMap(outdoorOpts, indoorOpts) {
  if ($map) return { $dom, $worldMap, $map };

  await loadMapSDK();
  configureMapSDK();

  const { productId, project } = useAppStore();
  const mapResponse = await getMapConfig(productId);
  if (mapResponse?.code !== 0 || !mapResponse.result) {
    throw new Error(mapResponse?.message || 'Map configuration is unavailable');
  }
  mapSetting = mapResponse.result;
  outdoorSetting = (await getOutdoorConfig(productId))?.result;
  const routeWayPoints = (await getRouteWayPoints(productId))?.result;

  createMapDom();

  const outdoorOptions = {
    appKey: outdoorSetting?.appKey,
    secretKey: outdoorSetting?.secretKey,
    mapId: outdoorSetting?.mapId,
    center: getOutdoorCenter(outdoorSetting),
    language: i18n.global.locale === "en" ? "en" : "zh-CN",
    ...outdoorOpts,
  };
  const indoorOptions = {
    buildingID: project.building.id,
    token: project.building.token,
    language: i18n.global.locale === "en" ? "en" : "zh-CN",
    floorControl: "hidden",
    compassControl: "hidden",
    zoomControl: "hidden",
    buildingControl: "hidden",
    ...getMapInitOptions(mapSetting, indoorOpts),
  };

  const newMap = getMapCreator(getMapType(outdoorSetting));
  ({ $worldMap, $map } = await newMap($dom, outdoorOptions, indoorOptions));
  createRoute($map, { mapSetting, routeWayPoints });
  disposePoiClickControl = bindPoiClick($map, $worldMap);

  $map.on("click", (event) => {
    if (!event?.poi) return;
    event.getDetail = () => loadPoiDetail(event.poi);
    $map.emit("poi.click", event);
  });

  $map.mapReady(() => {
    $map.resize();
    window.dispatchEvent(new CustomEvent("brtmap.ready"));
    // 加载debug
    locationReady(() => {
      if (Config.debug) createDebugLog($map, $loc);
    });
  });

  return { $dom, $worldMap, $map };
}

export function destroyMap() {
  disposePoiClickControl?.();
  disposePoiClickControl = null;
  destroyRoute();
  $map?.destroy();
  $map = null;
  $worldMap?.destroy?.();
  $worldMap = null;
  $dom?.parentNode?.removeChild($dom);
  $dom = null;
  $virtualDom?.parentNode?.removeChild($virtualDom);
  $virtualDom = null;
  mapSetting = null;
  outdoorSetting = null;
  poiDetailPromises.clear();
}
