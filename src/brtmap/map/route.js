/* global window */
import i18n from "@/i18n";

export let $route = null;
export let startPoi = null;
export let endPoi = null;
export let startPoint = null;
export let endPoint = null;
export let routeParams = null;
export let routeResult = null;

let $map = null;
let startMarker = null;
let endMarker = null;
let routeView = null;
let routeRequestId = 0;

export function beginRouteView() {
  if (!$map || routeView) return;
  const floor = $map.getCurrentFloorInfo?.();
  routeView = {
    mode: $map.getFloorMode?.(),
    floor: floor && { buildingID: floor.buildingID, floor: floor.floorNumber ?? floor.floorID },
    camera: {
      center: $map.getCenter?.(), zoom: $map.getZoom?.(),
      pitch: $map.getPitch?.(), heading: $map.getHeading?.(),
    },
  };
}

export function restoreRouteView() {
  if (!routeView) return;
  routeRequestId += 1;
  const view = routeView;
  routeView = null;
  if (view.mode) $map?.setFloorMode?.(view.mode);
  if (view.floor) $map?.setFloor?.(view.floor);
  const camera = Object.fromEntries(Object.entries(view.camera).filter(([, value]) => value != null));
  $map?.jumpTo?.(camera);
}

const getMarkerClass = (type) => {
  const lang = i18n.global.locale === "en" ? " en" : "";
  return `map-route-planning-${type}-marker${lang}`;
};

const createMarker = (type) => {
  if (!window.brtmap?.Symbol?.DivMarker) return null;
  return new window.brtmap.Symbol.DivMarker({
    content: "<i></i>",
    mainClassName: "map-route-planning-marker-zindex",
    className: getMarkerClass(type),
    clickable: false,
    zIndex: 1000,
  }).addTo($map);
};

const ensureMarker = (type) => {
  if (type === "start") {
    if (!startMarker) startMarker = createMarker(type);
    return startMarker;
  }
  if (!endMarker) endMarker = createMarker(type);
  return endMarker;
};

export function getPoiLngLat(poi = {}) {
  poi = poi || {};
  const lng = Number(poi.LNG ?? poi.lng);
  const lat = Number(poi.LAT ?? poi.lat);
  if (Number.isFinite(lng) && Number.isFinite(lat)) return { lng, lat };

  const x = Number(poi.LABEL_X ?? poi.x);
  const y = Number(poi.LABEL_Y ?? poi.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return $map?.mercatorToLngLat?.(x, y) || null;
}

export async function focusPoiOnMap(poi, { buildingID, minZoom, isCurrent } = {}) {
  const map = $map;
  const center = getPoiLngLat(poi);
  if (!map || !Number.isFinite(center?.lng) || !Number.isFinite(center?.lat)) return false;

  const currentFloor = map.getCurrentFloorInfo?.();
  const targetBuildingID = poi.BUILDING_ID ?? poi.buildingID ?? poi.buildingId ?? buildingID ??
    currentFloor?.buildingID ?? map.getCurrentBuildingInfo?.()?.building?.buildingID;
  const floorNumber = poi.FLOOR_NUMBER ?? poi.floorNumber ?? poi.floor;
  const floorID = poi.FLOOR_ID ?? poi.floorID ?? poi.floorId;
  const targetFloor = (floorID && map.getFloorInfoById?.(floorID, targetBuildingID)) ||
    (floorNumber != null && floorNumber !== "" && floorNumber !== "all" &&
      (map.getFloorInfoByNumber?.(Number(floorNumber), targetBuildingID) ||
        map.getFloorInfoById?.(floorNumber, targetBuildingID)));
  if (targetFloor?.floorID && targetFloor.buildingID === targetBuildingID &&
    (targetFloor.floorID !== currentFloor?.floorID || targetBuildingID !== currentFloor?.buildingID)) {
    await new Promise((resolve) => {
      map.setFloor({ buildingID: targetBuildingID, floor: targetFloor.floorNumber ?? targetFloor.floorID }, resolve);
    });
  }

  if (map !== $map || isCurrent?.() === false) return false;
  const camera = { center };
  if (minZoom != null) camera.zoom = Math.max(map.getZoom?.() || 18, minZoom);
  map.jumpTo(camera);
  return true;
}

export function normalizeRoutePoint(poi = {}) {
  poi = poi || {};
  const lngLat = getPoiLngLat(poi);
  if (!lngLat) return null;
  return {
    x: poi.LABEL_X ?? poi.x,
    y: poi.LABEL_Y ?? poi.y,
    ...lngLat,
    floor: poi.FLOOR_NUMBER ?? poi.floor ?? poi.floorNumber ?? "all",
    buildingID: poi.BUILDING_ID ?? poi.buildingID ?? poi.buildingId,
    name: {
      zh: poi.NAME || poi.name || "",
      en: poi.NAME_EN || poi.EN || poi.nameEn || poi.name || "",
    },
  };
}

function setMarker(type, point) {
  ensureMarker(type)?.setCoords(point, point.floor ?? "all", point.buildingID ?? "all");
}

export function setStartMarkerVisible(visible) {
  if (visible) {
    if (startPoint) setMarker("start", startPoint);
    startMarker?.show?.();
  } else {
    startMarker?.hide?.();
  }
}

function formatWayPoints(points = []) {
  return points.map((point) => ({
    name: point.name,
    nameEn: point.nameEn,
    buildingID: point.buildingId ?? point.buildingID,
    gateType: point.inoutType ?? point.gateType,
    roadType: point.pointType ?? point.roadType,
    x: point.x,
    y: point.y,
    lng: point.lng,
    lat: point.lat,
    floor: point.floorNumber ?? point.floor,
  }));
}

export function createRoute(map, options = {}) {
  $map = map;
  if (!window.brtmap?.Route || !map || $route) return $route;

  $route = new window.brtmap.Route({
    width: 8,
    color: options.mapSetting?.unpassRouteColor || "#2f7dff",
    subColor: "rgba(47, 125, 255, 0.28)",
    arrow: true,
    altitude: options.mapSetting?.navRouteHeight || 0,
    lineProgress: options.mapSetting?.passedRouteColor
      ? { color: options.mapSetting.passedRouteColor }
      : undefined,
    wayPoints: formatWayPoints(options.routeWayPoints || []),
  }).addTo(map);

  return $route;
}

export function setStart(poi, isPlanning = true) {
  startPoi = poi || null;
  startPoint = normalizeRoutePoint(poi);
  if (startPoint) setMarker("start", startPoint);
  if (isPlanning) return routePlanning();
  return Promise.resolve(routeResult);
}

export function setEnd(poi, isPlanning = true) {
  endPoi = poi || null;
  endPoint = normalizeRoutePoint(poi);
  if (endPoint) setMarker("end", endPoint);
  if (isPlanning) return routePlanning();
  return Promise.resolve(routeResult);
}

export function setParams(params, isPlanning = true) {
  routeParams = params || null;
  if (isPlanning) return routePlanning();
  return Promise.resolve(routeResult);
}

export function routePlanning() {
  if (!$route || !startPoint || !endPoint) return Promise.resolve(null);

  const requestId = ++routeRequestId;
  beginRouteView();
  $route.clear?.();
  return $route.routePlanning(startPoint, endPoint, routeParams).then((res) => {
    if (requestId !== routeRequestId) return null;
    routeResult = res;
    return res;
  });
}

export function fitRouteBounds() {
  if (!startPoint || !endPoint || !routeResult) return;
  const routes = Array.isArray(routeResult) ? routeResult : [routeResult];
  const routeFloors = new Set(routes.flatMap((route) => (route?.features || [])
    .map((feature) => feature.properties?.floor).filter((floor) => floor != null)));
  const isCrossFloor = routeFloors.size > 1 || startPoint.floor !== endPoint.floor;
  if (isCrossFloor) {
    $map?.setFloorMode?.("multiple");
    $map?.easeTo?.({
      center: [startPoint.lng, startPoint.lat],
      zoom: 16,
      pitch: 50,
    });
    return;
  }

  if (routeView?.mode) $map?.setFloorMode?.(routeView.mode);
  if (routeView?.camera.pitch != null) $map?.jumpTo?.({ pitch: routeView.camera.pitch });

  const route = Array.isArray(routeResult) ? routeResult[0] : routeResult;
  const floorInfo = $map?.getCurrentFloorInfo?.();
  const feature = route?.features?.find?.((item) => item.properties?.floor === floorInfo?.floorNumber) || route?.features?.[0];
  const coordinates = feature?.geometry?.coordinates;
  if (!coordinates?.length) return;

  const bounds = coordinates.reduce((prev, coord) => {
    const [lng, lat] = coord;
    prev.min.lng = Math.min(prev.min.lng, lng);
    prev.min.lat = Math.min(prev.min.lat, lat);
    prev.max.lng = Math.max(prev.max.lng, lng);
    prev.max.lat = Math.max(prev.max.lat, lat);
    return prev;
  }, {
    min: { lng: coordinates[0][0], lat: coordinates[0][1] },
    max: { lng: coordinates[0][0], lat: coordinates[0][1] },
  });

  $map?.fitBounds?.(bounds, {
    zoomFactor: -1.5,
    padding: { top: 220, bottom: 260, left: 50, right: 50 },
  });
}

export function clearRoute() {
  routeRequestId += 1;
  restoreRouteView();
  $route?.clear?.();
  startMarker?.clear?.();
  endMarker?.clear?.();
  startPoi = null;
  endPoi = null;
  startPoint = null;
  endPoint = null;
  routeParams = null;
  routeResult = null;
}

export function destroyRoute() {
  clearRoute();
  startMarker?.remove?.();
  endMarker?.remove?.();
  startMarker = null;
  endMarker = null;
  $route = null;
  $map = null;
}
