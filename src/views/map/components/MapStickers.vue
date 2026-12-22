<template></template>

<script setup>
import { onUnmounted } from "vue";
import { getMapStickers } from "@/api";
import { mapReady } from "@/brtmap";
import { useAppStore } from "@/pinia";

const appStore = useAppStore();
const markers = [];

let disposed = false;
let removeListeners = null;

const shouldCreateMarker = (item, floorNumber, zoom) => {
  const itemFloorNumber = item.floorNumber ?? "all";
  const floorMatched = itemFloorNumber === "all" || (floorNumber != null && itemFloorNumber === floorNumber);
  if (!floorMatched || zoom == null) return false;

  const { displayZoomLevelMin, displayZoomLevelMax } = item.extendStr || {};
  return zoom >= displayZoomLevelMin && zoom <= displayZoomLevelMax;
};

const createMarker = (map, item) => {
  const { buildingID, floorNumber, extendStr = {} } = item;
  const { coord, rotate, scale, displayZoomLevelMin, displayZoomLevelMax } = extendStr;
  if (!coord || !item.image) return null;

  const marker = new window.brtmap.Symbol.Marker({
    url: item.image,
    offset: [0.5, 0.5],
    size: [Number(scale?.x ?? 1), Number(scale?.y ?? 1)],
    viewType: "map",
    zoomType: "vector",
    toLayerId: "model",
    minZoom: displayZoomLevelMin,
    maxZoom: displayZoomLevelMax,
    isVisible() {
      return map.getFloorMode?.() !== "multiple";
    },
  }).addTo(map).setCoords(coord, floorNumber ?? "all", buildingID ?? "all");

  if (marker.object) {
    marker.object.material.depthWrite = false;
    marker.object.material.depthTest = true;
    marker.object.material.needsUpdate = true;
    marker.object.position.z = coord.alt ?? 0;
    marker.object.rotation.x = Number(rotate?.x ?? 0) * Math.PI / 180;
    marker.object.rotation.y = Number(rotate?.y ?? 0) * Math.PI / 180;
    marker.object.rotation.z = Number(rotate?.z ?? 0) * Math.PI / 180;
  }

  markers.push(marker);
  return marker;
};

const syncMarkers = (map, stickers) => {
  if (disposed) return;

  const floorNumber = map.getCurrentFloorInfo?.()?.floorNumber;
  const zoom = map.getZoom?.();
  stickers.forEach((item) => {
    if (item.marker) item.marker.show();
    else if (shouldCreateMarker(item, floorNumber, zoom)) item.marker = createMarker(map, item);
  });
};

const loadStickers = async (map) => {
  if (!appStore.product?.mapFunc?.includes?.("CHART_LET")) return;

  const buildingId = appStore.project?.building?.id;
  const stickers = await getMapStickers(buildingId, appStore.product?.updateTime);
  if (disposed || !stickers.length) return;

  const sync = () => syncMarkers(map, stickers);
  map.on?.("floorChanged", sync);
  map.on?.("zoom", sync);
  removeListeners = () => {
    map.off?.("floorChanged", sync);
    map.off?.("zoom", sync);
  };
  sync();
};

mapReady((map) => {
  loadStickers(map).catch((error) => console.warn("[map stickers]", error));
});

onUnmounted(() => {
  disposed = true;
  removeListeners?.();
  markers.splice(0).forEach((marker) => marker.remove?.());
});
</script>
