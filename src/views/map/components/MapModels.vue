<template></template>

<script setup>
import { onUnmounted } from "vue";
import { getMapModels } from "@/api";
import { mapReady } from "@/brtmap";
import Config from "@/config";
import { useAppStore } from "@/pinia";

const appStore = useAppStore();
const markers = [];
const modelPromises = new Map();

let librariesPromise = null;
let disposed = false;

const loadScript = (src) => new Promise((resolve, reject) => {
  const script = document.querySelector(`script[src="${src}"]`);
  if (script) {
    if (script.dataset.loaded === "true") resolve();
    else script.addEventListener("load", resolve, { once: true });
    return;
  }

  const nextScript = document.createElement("script");
  nextScript.src = src;
  nextScript.onload = () => {
    nextScript.dataset.loaded = "true";
    resolve();
  };
  nextScript.onerror = () => reject(new Error(`Model library load failed: ${src}`));
  document.head.appendChild(nextScript);
});

const loadModelLibraries = () => {
  if (librariesPromise) return librariesPromise;

  librariesPromise = (async () => {
    if (!window.THREE) await loadScript(Config.cdns.threejs.sdk());
    if (!window.THREE?.GLTFLoader) await loadScript(Config.cdns.gltfLoader.sdk());
    if (!window.THREE?.DRACOLoader) await loadScript(Config.cdns.dracoLoader.sdk());
  })();

  return librariesPromise;
};

const getModel = (loader, url) => {
  if (!modelPromises.has(url)) {
    modelPromises.set(url, new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    }));
  }
  return modelPromises.get(url);
};

const setModelTransform = (marker, model) => {
  const object = marker.object;
  if (!object) return;

  const rotationX = Number(model.rotationX);
  const rotationY = Number(model.rotationY);
  const rotationZ = Number(model.rotationZ);
  const scaleX = Number(model.scaleX);
  const scaleY = Number(model.scaleY);
  const scaleZ = Number(model.scaleZ);
  const altitude = Number(model.alt);

  if (Number.isFinite(rotationZ)) object.rotation.z = (rotationZ + 180) * Math.PI / 180;
  if (Number.isFinite(rotationX)) object.rotation.x = -rotationX * Math.PI / 180;
  if (Number.isFinite(rotationY)) object.rotation.y = -rotationY * Math.PI / 180;
  if (Number.isFinite(altitude)) object.position.z = altitude;
  if ([scaleX, scaleY, scaleZ].every(Number.isFinite)) object.scale.set(scaleX * 1.088, scaleY * 1.088, scaleZ);
};

const addModel = async (map, loader, model) => {
  if (!model.model_url) return;

  const gltf = await getModel(loader, model.model_url);
  if (disposed) return;

  const object = gltf.scene.clone();
  object.rotation.x = Math.PI / 2;

  const bounds = new window.THREE.Box3().setFromObject(object);
  const center = bounds.getCenter(new window.THREE.Vector3());
  object.position.set(-center.x, -center.y, -bounds.min.z);

  const building = map.getBuilding?.(model.buildingID);
  const coords = building?.invertCoordInProjector?.({ lng: model.lng, lat: model.lat }) || { lng: model.lng, lat: model.lat };
  const marker = new window.brtmap.Symbol.Model({
    model: object,
    size: 1,
    minZoom: model.displayZoomLevelMin,
    maxZoom: model.displayZoomLevelMax,
    isVisible() {
      return map.getFloorMode?.() !== "multiple" && map.getVisibilityMode?.() !== "always";
    },
  }).addTo(map).setCoords(
    coords,
    model.ignoreFloor ? "all" : (model.floorNumber ?? "all"),
    model.ignoreFloor ? "all" : (model.buildingID ?? "all"),
  );

  setModelTransform(marker, model);
  markers.push(marker);
};

const loadModels = async (map) => {
  const mapFunctions = appStore.product?.mapFunc;
  if (!mapFunctions?.includes?.("3D_MODEL")) return;

  const buildingId = appStore.project?.building?.id;
  const models = await getMapModels(buildingId, appStore.product?.updateTime);
  if (!models.length || disposed) return;

  await loadModelLibraries();
  const loader = new window.THREE.GLTFLoader();
  const dracoLoader = new window.THREE.DRACOLoader();
  dracoLoader.setDecoderPath(Config.cdns.dracoDecoder.sdk());
  loader.setDRACOLoader(dracoLoader);

  await Promise.all(models.map((model) => addModel(map, loader, model).catch((error) => {
    console.warn("[map models]", model.name || model.model_url, error);
  })));
};

mapReady((map) => {
  loadModels(map).catch((error) => console.warn("[map models]", error));
});

onUnmounted(() => {
  disposed = true;
  markers.splice(0).forEach((marker) => marker.remove?.());
});
</script>
