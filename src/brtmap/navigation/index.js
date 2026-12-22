/* global window, CustomEvent */
import Config from "@/config";
import { getCrossFloorImages } from "@/api";
import { useAppStore } from "@/pinia";
import navIconZh from "@/assets/map/nav-icon-zh.png";
import navIconEn from "@/assets/map/nav-icon-en.png";
import navWalk from "@/assets/map/nav-normal.png";
import navDrive from "@/assets/map/nav-car.png";
import { getOnlineNavigationOptions, navigationNumberKeys, navigationBooleanKeys } from './options';

export let $navigation = null;
export let navMarker = null;

let sdkPromise = null;
let navigationDefaults = null;

function loadNavigationSDK() {
  if (window.brtmap?.Navigation) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = Config.cdns.navigation.sdk();
    script.onload = resolve;
    script.onerror = () => reject(new Error("BRT navigation SDK load failed"));
    document.head.appendChild(script);
  });
  return sdkPromise;
}

function createNavMarker(map, altitude = 0) {
  if (navMarker || !window.brtmap?.Symbol?.Marker) return navMarker;

  const create = (url, zIndex, offset) => new window.brtmap.Symbol.Marker({
    url,
    size: 0.65,
    offset,
    viewType: "map",
    zoomType: "pixel",
    zIndex,
    altitude: Number(altitude) || 0,
  }).addTo(map);
  //
  const marker = {
    mode: "walk",
    zh: create(navIconZh, 98),
    en: create(navIconEn, 98),
    walk: create(navWalk, 99, [0.5, 0.54]),
    drive: create(navDrive, 99, [0.5, 0.54]),
    setMode(mode) {
      this.mode = mode === "drive" ? "drive" : "walk";
      this.walk?.[this.mode === "walk" ? "show" : "hide"]?.();
      this.drive?.[this.mode === "drive" ? "show" : "hide"]?.();
    },
    setCoords(point, floor = "all") {
      this.zh?.setCoords?.(point, floor);
      this.en?.setCoords?.(point, floor);
      this[this.mode]?.setCoords?.(point, floor);
    },
    setAngle(angle) {
      if (Number.isFinite(Number(angle))) this[this.mode]?.setRotate?.(Number(angle));
    },
    setSize(size) {
      [this.zh, this.en, this.walk, this.drive].forEach((item) => item?.setSize?.(size));
    },
    setLanguage(language) {
      this.zh?.[language === "en" ? "hide" : "show"]?.();
      this.en?.[language === "en" ? "show" : "hide"]?.();
    },
    clear() {
      [this.zh, this.en, this.walk, this.drive].forEach((item) => item?.clear?.());
    },
    remove() {
      [this.zh, this.en, this.walk, this.drive].forEach((item) => item?.remove?.());
    },
  };
  marker.setMode("walk");
  marker.setLanguage("zh");
  navMarker = marker;
  return marker;
}

function loadAcrossFloorImages() {
  const { projectId } = useAppStore();
  if (!projectId || !window.brtmap?.Navigation?.Config?.acrossFloorImages) return;
  getCrossFloorImages(projectId).then((response) => {
    const images = window.brtmap.Navigation.Config.acrossFloorImages;
    (response?.result || []).forEach((item) => {
      const facilityId = { stairs: "150012", elevators: "150013", escalators: "150014" }[item.code];
      if (!facilityId || !images[facilityId]) return;
      if (item.upImage) images[facilityId].up = item.upImage;
      if (item.downImage) images[facilityId].down = item.downImage;
    });
  }).catch(() => {});
}

export function navigationReady(callback) {
  if ($navigation) callback($navigation);
  else window.addEventListener("brtmap.navigation.ready", () => callback($navigation), { once: true });
}

export async function createNavigation(map, options = {}) {
  if ($navigation) return { $navigation, navMarker };
  await loadNavigationSDK();
  const { altitude, ...navigationOptions } = options;

  if (Config.cdns.navigation.api?.onlineVoiceURL) {
    window.brtmap.Navigation.Config.onlineVoiceURL = Config.cdns.navigation.api.onlineVoiceURL;
  }

  $navigation = new window.brtmap.Navigation({
    language: options.language || "zh",
    ...navigationOptions,
  }).addTo(map);
  // Restore SDK defaults between modes so an omitted drive setting cannot inherit walk values.
  navigationDefaults = Object.fromEntries([...navigationNumberKeys, ...navigationBooleanKeys, 'voice'].map(key => [key, $navigation[key]]));
  createNavMarker(map, altitude);
  loadAcrossFloorImages();
  window.dispatchEvent(new CustomEvent("brtmap.navigation.ready"));
  return { $navigation, navMarker };
}

export function applyNavigationSettings(settings = {}) {
  if (!$navigation) return;
  Object.assign($navigation, navigationDefaults, getOnlineNavigationOptions(settings));
}

export function destroyNavigation() {
  navMarker?.remove?.();
  navMarker = null;
  $navigation?.clear?.();
  $navigation = null;
  navigationDefaults = null;
}
