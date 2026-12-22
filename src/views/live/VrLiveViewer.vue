<script setup>
import PageError from "@/components/page-error/Index.vue";
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import { Viewer } from "photo-sphere-viewer";
import "photo-sphere-viewer/dist/photo-sphere-viewer.css";
import i18n from "@/i18n";

const props = defineProps({
  point: { type: Object, default: null },
  loading: Boolean,
  message: { type: String, default: "" },
});
const emit = defineEmits(["back"]);
const t = i18n.global.t;
const emptyImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='31' fill='%2356b9e9'/%3E%3Cpath d='M2 43 20 27l12 10 9-8 21 18v14H2z' fill='%23b8d957'/%3E%3Cpath d='m23 29 9-9 12 12-12 9z' fill='%23fff' fill-opacity='.85'/%3E%3C/svg%3E";
const vrContainer = ref(null);
const tips = ref(false);
const name = ref("");
const guid = ref(0);
const imageFailed = ref(false);
let viewer;
let animationTimer;
let titleTimer;
let lastImageUrl;
const pendingPanoramas = new Set();

function resetGuide() {
  clearTimeout(animationTimer);
  clearTimeout(titleTimer);
  tips.value = false;
  name.value = "";
  guid.value = 0;
}

function cancel() {
  tips.value = false;
  if (![0, 4, 5].includes(guid.value)) guid.value = 4;
}

async function showGuide(instance, point, firstImage, isCurrent) {
  const locale = i18n.global.locale;
  const { poi, extendStr } = point;
  name.value = (locale === "en" ? poi?.NAME_EN || poi?.NAME : poi?.NAME || poi?.NAME_EN) || "";
  let position = poi?.VRPOSITION;
  if (!poi && extendStr?.sphereCorrection) {
    const angle = Number(extendStr.sphereCorrection.pan || 0) + 1.5 * Math.PI;
    position = instance.dataHelper.vector3ToSphericalCoords({
      x: Math.cos(angle),
      y: 0,
      z: Math.sin(angle),
    });
  }

  try {
    const completed = await instance.animate({ longitude: 0, latitude: 0, speed: "15rpm", ...position });
    if (!completed || !isCurrent()) return;
    guid.value = 1;
    animationTimer = setTimeout(() => {
      guid.value = 2;
      titleTimer = setTimeout(() => {
        guid.value = 3;
        if (firstImage) tips.value = true;
      }, 500);
    }, 0);
  } catch {
    // The viewer cancels its animation when the user takes control.
  }
}

watch([() => props.point, vrContainer], async ([point, container], _, onCleanup) => {
  let current = true;
  onCleanup(() => { current = false; });
  resetGuide();
  imageFailed.value = false;
  const image = point?.image;

  if (!image || !container) return;
  await nextTick();
  if (!current) return;

  const firstImage = !lastImageUrl;
  try {
    if (!viewer) {
      viewer = new Viewer({
        container,
        navbar: false,
        defaultLat: 0,
        defaultLong: 0,
        defaultZoomLvl: 0,
        loadingImg: emptyImage,
      });
    }
    const instance = viewer;
    instance.autoSize();
    if (lastImageUrl !== image) {
      const loading = instance.setPanorama(image);
      pendingPanoramas.add(loading);
      try {
        if (!await loading || !current) return;
      } finally {
        pendingPanoramas.delete(loading);
      }
      lastImageUrl = image;
    }
    await showGuide(instance, point, firstImage, () => current);
  } catch (error) {
    if (!current) return;
    console.warn("[live vr] Panorama image failed", error);
    lastImageUrl = null;
    imageFailed.value = true;
  }
}, { flush: "post" });

onBeforeUnmount(async () => {
  resetGuide();
  const instance = viewer;
  viewer = null;
  if (!instance) return;

  // Viewer 4 services still use the viewer while loads and cancelled inertia settle.
  instance.stopAutorotate();
  await Promise.allSettled([instance.stopAnimation(), ...pendingPanoramas]);
  await instance.stopAnimation();
  instance.destroy();
});
</script>

<template>
  <div class="poi-live-template">
    <button class="back" type="button" :aria-label="t('vr.back')" @click="emit('back')">
      <i class="brt-icon brt-left-a"></i>
    </button>
    <div
      v-show="point?.image && !imageFailed"
      ref="vrContainer"
      class="vr-container"
      @touchstart="cancel"
      @pointerdown="cancel"
    ></div>
    <PageError v-if="!loading && (message || imageFailed)">{{ message || t("vr.imageError") }}</PageError>
    <div v-if="loading || imageFailed" class="empty" role="status">
      <img :src="emptyImage" alt="" />
      <span v-if="loading">{{ t("vr.loading") }}</span>
    </div>
    <div v-if="name" class="guid" :state="guid">
      <div class="wrap">
        <div class="title">{{ name }}</div>
        <div class="line"></div>
        <div class="circle"></div>
      </div>
    </div>
    <div v-show="tips" class="tips" role="status">
      <i class="brt-icon brt-duquanjing"></i>
      <span>{{ t("vr.tips") }}</span>
    </div>
  </div>
</template>

<style scoped>
  .poi-live-template {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    color: rgba(35, 35, 35, 0.6);
    background: #fff;
  }
  .vr-container {
    width: 100%;
    height: 100%;
  }
  .back {
    position: fixed;
    top: 15px;
    left: 15px;
    z-index: 2;
    width: 44px;
    height: 44px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 50%;
    color: #fff;
    background: rgba(0, 0, 0, 0.5);
    cursor: pointer;
  }
  .back:active {
    opacity: 0.8;
  }
  .back .brt-icon {
    font-size: 18px;
  }
  .empty {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .empty img {
    width: 64px;
    height: 64px;
  }
  .empty span {
    max-width: 90%;
    margin-top: 10px;
    text-align: center;
    color: rgba(35, 35, 35, 0.4);
    font-size: 14px;
  }
  .tips {
    position: absolute;
    bottom: 50px;
    left: 50%;
    z-index: 9999;
    width: 60%;
    padding: 15px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    color: rgba(35, 35, 35, 0.8);
    background: rgba(255, 255, 255, 0.6);
    transform: translateX(-50%);
  }
  .tips i {
    font-size: 40px;
  }
  .tips span {
    margin-top: 5px;
    font-size: 16px;
  }
  .guid {
    position: absolute;
    bottom: 50%;
    left: 50%;
    z-index: 100;
    color: #4385fc;
    transform: translateX(-50%);
  }
  .guid .wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow: hidden;
    transition: height 0.3s linear;
  }
  .guid[state="0"],
  .guid[state="5"] {
    display: none;
  }
  .guid[state="1"] .wrap {
    height: 20px;
  }
  .guid[state="1"] .title {
    display: none;
  }
  .guid[state="2"] .wrap,
  .guid[state="3"] .wrap,
  .guid[state="4"] .wrap {
    height: 50vh;
  }
  .guid[state="2"] .title {
    display: block;
    opacity: 0;
  }
  .guid[state="3"] .title,
  .guid[state="4"] .title {
    display: block;
    opacity: 1;
  }
  .guid[state="4"] .line,
  .guid[state="4"] .circle {
    display: none;
  }
  .guid .line {
    flex: 1;
    width: 2px;
    background: #4385fc;
  }
  .guid .title {
    flex-shrink: 0;
    margin-top: 12px;
    padding: 0 12px;
    border: 2px solid #fff;
    border-radius: 22px;
    color: #fff;
    background: rgba(0, 0, 0, 0.5);
    font-size: 16px;
    line-height: 36px;
    transition: opacity 0.5s linear;
    white-space: nowrap;
  }
  .guid .circle {
    position: relative;
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    overflow: hidden;
    border-radius: 50%;
    background: rgba(67, 133, 252, 0.3);
  }
  .guid .circle::after {
    position: absolute;
    inset: 0;
    display: block;
    border-radius: 50%;
    background: #4385fc;
    content: "";
    animation: guide-scale 1s infinite;
  }
  @keyframes guide-scale {
    from {
      opacity: 0.1;
      transform: scale(0);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
</style>
