<template>
  <div
    v-show="visible"
    class="brtcc-map-navi"
  >
    <transition name="map-navi-slide-down">
      <section
        v-show="headerVisible"
        class="map-navi-header"
      >
        <div class="instruction">
          <template v-if="message">
            <img
              v-if="message.image && !instructionIconFailed"
              :src="message.image"
              alt=""
              @error="instructionIconFailed = true"
            >
            <i
              v-else
              class="instruction-fallback"
            >{{ instructionFallback }}</i>
            <div class="instruction-copy">
              <strong>{{ message.title }}</strong>
              <span v-if="message.subtitle">{{ message.subtitle }}</span>
            </div>
          </template>
          <i
            v-else
            class="loading"
          />
          <button
            type="button"
            class="voice-speed"
            @click="cycleVoiceSpeed"
          >
            {{ text.speed }}：<i>‹</i><b>{{ speedLabel }}</b><i>›</i>
          </button>
        </div>
      </section>
    </transition>

    <transition name="map-navi-slide-up">
      <section
        v-show="footerVisible"
        ref="footerRef"
        class="map-navi-footer"
      >
        <div class="footer-main">
          <button
            type="button"
            class="action"
            @click="exitNavi"
          >
            <i class="brt-icon brt-exit-bold" /><span>{{ text.exit }}</span>
          </button>
          <button
            type="button"
            class="summary"
            @click="resumeFollowing"
          >
            <strong v-if="!mapFollowing">{{ text.continue }}</strong>
            <template v-else-if="footerMessage">
              <span>{{ text.current }} <b>{{ footerMessage.floorName }}</b> {{ text.destination }} <b>{{ endName }}</b></span>
              <small>{{ text.remaining }}{{ footerMessage.distance }}{{ text.meters }}</small>
            </template>
          </button>
          <button
            type="button"
            class="action"
            @click="toggleVoice"
          >
            <i :class="['brt-icon', voiceStatus ? 'brt-voice-on-bold' : 'brt-voice-off-bold']" />
            <span>{{ voiceStatus ? text.voiceOn : text.voiceOff }}</span>
          </button>
        </div>
        <div class="progress">
          <div
            class="progress-passed"
            :style="{ height: `${progress * 100}%` }"
          >
            <img
              :src="navWalk"
              alt=""
            >
          </div>
        </div>
      </section>
    </transition>
  </div>
</template>

<script setup>
/* global window, CustomEvent */
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import i18n from "@/i18n";
import { useAppStore } from "@/pinia";
import { setLocateMarkerVisible } from "@/brtmap/location";
import { mapReady, mapSetting } from "@/brtmap/map";
import { $route, setStartMarkerVisible } from "@/brtmap/map/route";
import { applyNavigationSettings, createNavigation, destroyNavigation, navMarker, navigationReady } from "@/brtmap/navigation";
import { bottomStore } from "@/stores/bottomStore";
import navWalk from "@/assets/map/nav-normal.png";
import { getOnlineNavigationCamera, startSimulation } from '@/brtmap/navigation/options';

const appStore = useAppStore();
const visible = ref(false);
const headerVisible = ref(false);
const footerVisible = ref(false);
const message = ref(null);
const footerMessage = ref(null);
const footerRef = ref(null);
const voiceStatus = ref(true);
const voiceSpeed = ref(Number(localStorage.getItem("__voice_speed__")) || 5);
const mapFollowing = ref(true);
const progress = ref(0);
const navOptions = ref(null);
const navPoint = ref(null);
const instructionIconFailed = ref(false);

let map = null;
let navigation = null;
let followingTimer = null;
let startTimer = null;
let lastHeading = null;
let startPoint = null;
let endPoint = null;
let indoorRouteParams = null;
let stops = [];
let navMode = null;
let navZoom = null;
let navStartedAt = 0;
let passedDistance = 0;
let pendingStartOptions = null;
let navigationCompleted = false;

const locale = computed(() => i18n.global.locale);
const text = computed(() => locale.value === "en" ? {
  exit: "Exit", current: "Current", destination: "Destination", remaining: "Remaining ", meters: " meters",
  continue: "Continue navigation", voiceOn: "On", voiceOff: "Off", speed: "Speed",
} : {
  exit: "退出", current: "当前", destination: "终点", remaining: "剩余", meters: "米",
  continue: "继续导航", voiceOn: "已开启", voiceOff: "已关闭", speed: "语速",
});
const endName = computed(() => locale.value === "en"
  ? navOptions.value?.endPoi?.NAME_EN || navOptions.value?.endPoi?.EN || navOptions.value?.endPoi?.NAME || ""
  : navOptions.value?.endPoi?.NAME || "");
const speedLabel = computed(() => {
  const labels = locale.value === "en" ? ["Slow", "Standard", "Fast"] : ["慢速", "标准", "快速"];
  return labels[[3, 5, 8].indexOf(voiceSpeed.value)] || labels[1];
});
const instructionFallback = computed(() => {
  const icon = String(message.value?.icon || "").toLowerCase();
  if (icon.includes("left")) return "↰";
  if (icon.includes("right")) return "↱";
  if (icon.includes("up")) return "↑";
  if (icon.includes("down")) return "↓";
  return "↑";
});

function getSettings(mode) {
  return appStore.locateNavigate?.[mode];
}

function updateFooterHeight() {
  nextTick(() => bottomStore.setBottom(footerVisible.value ? footerRef.value?.clientHeight || 0 : 0, 'map-navi'));
}

function pauseFollowing() {
  mapFollowing.value = false;
  window.clearTimeout(followingTimer);
  followingTimer = window.setTimeout(() => { mapFollowing.value = true; }, 5000);
}

function resumeFollowing() {
  mapFollowing.value = true;
  if (navPoint.value) followPoint(navPoint.value);
}

function followPoint(point) {
  if (!map || !point || !mapFollowing.value) return;
  map.jumpTo?.({ center: point, ...(navZoom != null ? { zoom: navZoom } : {}) });
  if (Number.isFinite(Number(point.angle)) && lastHeading !== point.angle) {
    lastHeading = point.angle;
    map.easeTo?.({ heading: point.angle });
  }
}

function onNav(point) {
  navPoint.value = point;
  followPoint(point);
  navMarker?.setCoords?.(point, "all");
  navMarker?.setAngle?.(point.angle);
}

function onMessage(nextMessage) {
  instructionIconFailed.value = false;
  message.value = { ...nextMessage, image: nextMessage.image || null };
  if (!navPoint.value || !navigation) return;
  const total = navigation.getRouteTotalDistance?.(navPoint.value);
  if (!total?.totalDistance) return;
  const distance = Math.max(0, Math.round(total.totalDistance - total.passedDistance));
  const floorInfo = map?.getCurrentFloorInfo?.() || map?.currentFloorInfo || {};
  footerMessage.value = { floorName: floorInfo.floorName || floorInfo.floorNumber || "", distance };
  passedDistance = total.passedDistance;
  progress.value = Math.min(1, Math.max(0, total.passedDistance / total.totalDistance));
}

function reroute(point, _, next, fail) {
  if (!$route || !point || !endPoint) return fail?.();
  $route.routePlanning(point, endPoint, { ...(indoorRouteParams || {}), ignoreStartMeters: true, ignoreEndMeters: true })
    .then((routes) => {
      if (!routes || (Array.isArray(routes) && !routes.length)) return fail?.();
      navigation.routeAnalyze?.(routes);
      next?.(routes);
    })
    .catch(() => fail?.());
}

function clearState() {
  message.value = null;
  footerMessage.value = null;
  navPoint.value = null;
  progress.value = 0;
  passedDistance = 0;
  lastHeading = null;
  navStartedAt = 0;
  navMode = null;
  navMarker?.clear?.();
  bottomStore.reset('map-navi');
}

function onEnded() {
  const payload = {
    startPoi: navOptions.value?.startPoi,
    endPoi: navOptions.value?.endPoi,
    distance: passedDistance,
    duration: navStartedAt ? Date.now() - navStartedAt : 0,
    mode: navMode,
  };
  navigationCompleted = true;
  setLocateMarkerVisible(true);
  setStartMarkerVisible(true);
  clearState();
  window.dispatchEvent(new CustomEvent("map-navi.simulation-ended", { detail: payload }));
  hide();
}

function onExit() {
  if (navigationCompleted) return;
  setLocateMarkerVisible(true);
  setStartMarkerVisible(true);
  clearState();
  hide();
  window.dispatchEvent(new CustomEvent("map-navi.exit"));
}

function startNavi(options = {}) {
  if (options.type !== "simulate" || !options.indoorRoutes) return;
  setLocateMarkerVisible(false);
  map?.setVisibilityMode?.("always");
  if (!navigation) {
    pendingStartOptions = options;
    visible.value = true;
    headerVisible.value = true;
    footerVisible.value = true;
    updateFooterHeight();
    return;
  }
  pendingStartOptions = null;
  navOptions.value = options;
  navigationCompleted = false;
  navMode = options.mode === "drive" ? "drive" : "walk";
  startPoint = options.startPoint;
  endPoint = options.endPoint;
  stops = Array.isArray(options.stopPoints) ? options.stopPoints : [];
  indoorRouteParams = options.indoorRouteParams || { roadType: navMode };
  const settings = getSettings(navMode) || {};
  applyNavigationSettings(settings);
  voiceStatus.value = navigation.voice;
  if (settings.voiceSpeed !== undefined) voiceSpeed.value = settings.voiceSpeed;
  else navigation.voiceSpeed = voiceSpeed.value;
  const camera = getOnlineNavigationCamera(settings, options, map);
  navZoom = camera.zoom;
  navMarker?.setMode?.(navMode);
  navMarker?.setLanguage?.(locale.value);
  navigation.routeAnalyze?.(options.indoorRoutes);
  navigation.outdoorRouteAnalyze?.(options.outdoorRoutes);
  setStartMarkerVisible(false);
  map?.setFloorMode?.("single");
  map?.easeTo?.({ center: startPoint, ...Object.fromEntries(Object.entries(camera).filter(([, value]) => value != null)) });
  const route = Array.isArray(options.indoorRoutes) ? options.indoorRoutes[0] : options.indoorRoutes;
  if (route?.start?.floor && route.start.floor !== "all") map?.setFloor?.(route.start.floor);
  visible.value = true;
  headerVisible.value = true;
  footerVisible.value = true;
  mapFollowing.value = true;
  navStartedAt = Date.now();
  updateFooterHeight();
  window.dispatchEvent(new CustomEvent("map-navi.start", { detail: { type: "simulate" } }));
  window.clearTimeout(startTimer);
  startTimer = window.setTimeout(() => startSimulation(navigation, settings), 500);
}

function exitNavi() {
  if (navStartedAt && Date.now() - navStartedAt >= 1000) navigation?.exit?.();
}

function toggleVoice() {
  voiceStatus.value = !voiceStatus.value;
  if (navigation) navigation.voice = voiceStatus.value;
}

function cycleVoiceSpeed() {
  const values = [3, 5, 8];
  voiceSpeed.value = values[(values.indexOf(voiceSpeed.value) + 1) % values.length];
  localStorage.setItem("__voice_speed__", voiceSpeed.value);
  if (navigation) navigation.voiceSpeed = voiceSpeed.value;
}

function show(options) {
  if (options?.type !== "simulate" || !options.indoorRoutes) return;
  window.dispatchEvent(new CustomEvent("map-navi.prepare", { detail: { type: "simulate" } }));
  startNavi(options);
}

function hide() {
  window.clearTimeout(startTimer);
  pendingStartOptions = null;
  visible.value = false;
  headerVisible.value = false;
  footerVisible.value = false;
  bottomStore.reset('map-navi');
  window.dispatchEvent(new CustomEvent("map-navi.hide"));
}

watch(locale, (language) => {
  if (navigation) navigation.language = language;
  navMarker?.setLanguage?.(language);
});
watch(footerVisible, updateFooterHeight);

onMounted(() => {
  mapReady(async (mapInstance) => {
    map = mapInstance;
    ({ $navigation: navigation } = await createNavigation(map, {
      language: locale.value,
      altitude: mapSetting?.navRouteHeight || 0,
    }));
    navigation.on?.("nav", onNav);
    navigation.on?.("message", onMessage);
    navigation.on?.("yaw", reroute);
    navigation.on?.("ended", onEnded);
    navigation.on?.("exit", onExit);
    navigation.on?.("stops.change", () => stops.shift());
    if (pendingStartOptions) startNavi(pendingStartOptions);
    const pause = () => visible.value && pauseFollowing();
    map?._renderer?.renderer?.domElement?.addEventListener("touchmove", pause, { passive: true });
    map?._renderer?.renderer?.domElement?.addEventListener("mousemove", pause, { passive: true });
  });
  navigationReady((instance) => {
    navigation = instance;
    if (pendingStartOptions) startNavi(pendingStartOptions);
  });
});

onUnmounted(() => {
  window.clearTimeout(followingTimer);
  window.clearTimeout(startTimer);
  destroyNavigation();
  bottomStore.reset('map-navi');
});

defineExpose({
  get visible() { return visible.value; },
  show,
  hide,
  startNavi,
  exitNavi,
  setMarkerSize: (size) => navMarker?.setSize?.(size),
  setVoiceStatus: (status) => { voiceStatus.value = Boolean(status); if (navigation) navigation.voice = voiceStatus.value; },
});
</script>

<style lang="less">
.brtcc-map-navi { position: absolute; left: 0; top: 0; bottom: 0; right: 0; pointer-events: none; }
.map-navi-header, .map-navi-footer { position: absolute; left: 0; right: 0; z-index: 10003; pointer-events: auto; }
.map-navi-header { top: 0; padding: 12px; }
.instruction { height: 80px; display: flex; align-items: center; gap: 10px; padding: 12px; overflow: hidden; border-radius: 12px; background: rgba(2, 31, 56, .9); color: #fff; position: relative; }
.instruction > img { width: 56px; height: 52px; flex: 0 0 auto; object-fit: contain; }
.instruction-fallback { width: 56px; height: 52px; display: flex; align-items: center; justify-content: center; flex: 0 0 auto; color: #fff; font-size: 42px; font-style: normal; font-weight: 300; }
.instruction-copy { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 4px; padding-right: 102px; }
.instruction-copy strong, .instruction-copy span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.instruction-copy strong { font-size: 24px; line-height: 28px; }.instruction-copy span { font-size: 15px; }
.loading { width: 32px; height: 32px; margin: 0 12px; border: 4px solid rgba(255,255,255,.9); border-top-color: transparent; border-radius: 50%; animation: map-navi-spin 1s linear infinite; }
.voice-speed { position: absolute; right: 10px; bottom: 8px; height: 28px; display: flex; align-items: center; gap: 2px; padding: 0 10px; border: 0; border-radius: 16px; background: rgba(2,31,56,.45); color: rgba(255,255,255,.72); font-size: 12px; white-space: nowrap; }.voice-speed i { height: 100%; display: inline-flex; align-items: center; padding: 0; color: rgba(255,255,255,.72); font-size: 18px; font-style: normal; line-height: 1; }.voice-speed b { color: #fff; font-weight: 500; }
.map-navi-footer { bottom: 0; border-radius: 16px 16px 0 0; background: #fff; box-shadow: 0 0 5px #ccc; }
.footer-main { display: flex; min-height: 78px; padding: 12px 0 16px; }.action { width: 60px; border: 0; background: transparent; color: #232323; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; font-size: 12px; }.action i { font-size: 20px; }
.summary { flex: 1; min-width: 0; border: 0; background: transparent; color: #232323; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 16px; font-weight: 600; }.summary span { overflow: hidden; max-width: 100%; text-overflow: ellipsis; white-space: nowrap; }.summary b { margin: 0 5px; color: var(--brt-primary); }.summary small { color: rgba(35,35,35,.6); font-size: 13px; font-weight: 400; }
.progress { width: 10px; height: 240px; position: absolute; right: 12px; bottom: calc(50vh - 120px); border-radius: 8px; background: #1890ff; }.progress-passed { width: 100%; position: absolute; bottom: 0; border-radius: 8px; background: #ccc; transition: height .5s linear; }.progress-passed img { width: 22px; height: 22px; position: absolute; top: 0; left: 50%; object-fit: contain; transform: translate(-50%, -50%); }
.map-navi-slide-down-enter-active, .map-navi-slide-down-leave-active, .map-navi-slide-up-enter-active, .map-navi-slide-up-leave-active { transition: transform .2s ease; }.map-navi-slide-down-enter-from, .map-navi-slide-down-leave-to { transform: translateY(-100%); }.map-navi-slide-up-enter-from, .map-navi-slide-up-leave-to { transform: translateY(100%); }
@keyframes map-navi-spin { to { transform: rotate(360deg); } }
</style>
