import Config from "@/config";
import { useAppStore } from "@/pinia";
import { outdoorSetting } from "@/brtmap/map";
import locateIcon from "@/assets/map/locate.png";
import locateVirtualIcon from "@/assets/map/locate-virtual.png";
import locateGpsIcon from "@/assets/map/locate-gps.png";
import { getOnlineLocationOptions } from './options';

export let $loc = null;
export let $locatePoint = null;

let sdkPromise = null;
let locateMarker = null;
let locateMarkerVisible = true;
let locationMap = null;

function loadLocationSDK() {
  if (window.brtloc?.Location) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = Config.cdns.location.sdk();
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("BRT location SDK load failed"));
    document.head.appendChild(script);
  });
  return sdkPromise;
}

function getCoordType() {
  const type = (outdoorSetting?.mapType || "").toLowerCase();
  if (["gaode", "amap"].includes(type)) return "GCJ02";
  if (["baidu", "bmap"].includes(type)) return "BD09";
  return "WGS84";
}

function emitLocationReady() {
  window.dispatchEvent(new CustomEvent("brtloc.ready"));
}

function setLocateMarker(map, point) {
  if (!map || !window.brtmap?.Symbol?.Marker) return;

  if (!locateMarker) {
    const createMarker = (url) => new window.brtmap.Symbol.Marker({
      url,
      size: 0.8,
      offset: [0.5, 0.36],
      viewType: "map",
      zoomType: "pixel",
      clickable: false,
      zIndex: 40,
    }).addTo(map);
    locateMarker = {
      mode: "RSSI",
      marker: createMarker(locateIcon),
      virtual: createMarker(locateVirtualIcon),
      gpsMarker: createMarker(locateGpsIcon),
      setCoords(...args) {
        if (this.mode === "RSSI") {
          this.gpsMarker.hide?.();
          this.marker.setCoords?.(...args);
        } else {
          this.marker.hide?.();
          this.gpsMarker.setCoords?.(...args);
        }
        this[locateMarkerVisible ? "show" : "hide"]();
      },
      setAngle(angle) {
        if (angle || angle === 0) {
          this.marker.setRotate?.(angle);
          this.virtual.setRotate?.(angle);
          this.gpsMarker.setRotate?.(angle);
        }
      },
      setMode(mode) {
        this.mode = mode;
      },
      show() {
        this.virtual.hide?.();
        this.gpsMarker[this.mode === "GPS" ? "show" : "hide"]?.();
        this.marker[this.mode === "RSSI" ? "show" : "hide"]?.();
      },
      hide() {
        this.marker.hide?.();
        this.virtual.hide?.();
        this.gpsMarker.hide?.();
      },
      remove() {
        this.marker.remove?.();
        this.virtual.remove?.();
        this.gpsMarker.remove?.();
      },
    };
  }

  locateMarker.setMode(point.GPS || point.source === "GPS" ? "GPS" : "RSSI");
  locateMarker.setCoords(point, point.floor ?? "all", point.buildingID ?? "all");
}

export function setLocateMarkerVisible(visible) {
  locateMarkerVisible = Boolean(visible);
  locateMarker?.[locateMarkerVisible ? "show" : "hide"]?.();
}

export function locationReady(callback) {
  if ($loc) callback($loc);
  else window.addEventListener("brtloc.ready", () => callback($loc), { once: true });
}

export function requestCompassAuthorization() {
  if (!window.isSecureContext || typeof window.DeviceMotionEvent?.requestPermission !== "function") return;
  $loc?.useCompassAuth?.();
}

export async function createLocation(map) {
  if (map) locationMap = map;
  if ($loc) {
    if (locationMap && $locatePoint) setLocateMarker(locationMap, $locatePoint);
    return { $loc };
  }

  await loadLocationSDK();
  Object.assign(window.brtloc.Config, Config.cdns.location.api || {});

  const { project, locateNavigate } = useAppStore();
  const building = project?.building;
  if (!building?.id || !building?.token) return { $loc: null };

  $loc = new window.brtloc.Location({
    buildingID: building.id,
    token: building.token,
    coordType: getCoordType(),
    locateMode: "roam",
    ...getOnlineLocationOptions(locateNavigate?.location),
  });
  $loc.$locateState = 1;

  $loc.on("location", (point) => {
    if (!point) return;
    $locatePoint = point;
    $loc.$locatePoint = point;
    $loc.$locateCoords = point;
    if ($loc.$locateState !== 2) $loc.emit("locate.state", ($loc.$locateState = 2));
    setLocateMarker(locationMap, point);
  });

  $loc.on("compass", (angle) => {
    locateMarker?.setAngle?.(angle || 0);
  });

  emitLocationReady();
  return { $loc };
}

export function destroyLocation() {
  locateMarker?.remove?.();
  locateMarker = null;
  locateMarkerVisible = true;
  $loc?.destroy?.();
  $loc = null;
  $locatePoint = null;
  locationMap = null;
}
