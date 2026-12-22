<template>
  <div
    v-show="visible"
    class="brtcc-map-navi-ended"
  >
    <button
      type="button"
      class="back"
      @click="close"
    >
      <i class="brt-icon brt-back-b" />
    </button>
    <section class="panel">
      <h2>{{ text.title }}</h2>
      <div class="points">
        <p v-if="data.startPoi">
          <i class="start" />
          <span>{{ poiName(data.startPoi) }}</span>
          <small>{{ poiMeta(data.startPoi) }}</small>
        </p>
        <p v-if="data.endPoi">
          <i class="end" />
          <span>{{ poiName(data.endPoi) }}</span>
          <small>{{ poiMeta(data.endPoi) }}</small>
        </p>
      </div>
      <footer>
        <p>
          <i class="brt-icon brt-dingzhiluxian" />
          {{ data.mode === "drive" ? text.drive : text.walk }}
          <b>{{ distance }}{{ text.meters }}</b>，{{ text.duration }}<b>{{ duration }}{{ text.minutes }}</b>
        </p>
        <div class="actions">
          <button
            type="button"
            class="primary"
            @click="close"
          >
            {{ text.done }}
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>

<script setup>

import { computed, reactive, ref } from "vue";
import i18n from "@/i18n";
import { $map } from "@/brtmap/map";

const visible = ref(false);
const data = reactive({ startPoi: null, endPoi: null, mode: "walk", distance: 0, duration: 0 });
const locale = computed(() => i18n.global.locale);
const text = computed(() => locale.value === "en" ? {
  title: "Navigation complete", walk: "Walk ", drive: "Travel ", meters: " meters", duration: "Takes ",
  minutes: " min", done: "Done",
} : {
  title: "导航结束", walk: "共步行", drive: "共行驶", meters: "米", duration: "用时", minutes: "分钟", done: "导航结束",
});
const distance = computed(() => Math.round(Number(data.distance) || 0));
const duration = computed(() => Math.max(1, Math.ceil((Number(data.duration) || 0) / 60000)));

const poiName = (poi) => locale.value === "en" ? poi.NAME_EN || poi.EN || poi.NAME : poi.NAME;
const poiMeta = (poi) => [poi.ROOM_NUM, poi.FLOOR_NAME].filter(Boolean).join(" · ");

const hide = () => {
  visible.value = false;
};

const close = () => {
  hide();
  window.dispatchEvent(new CustomEvent("map-navi-ended.close"));
};

const show = (nextData = {}) => {
  $map?.setVisibilityMode?.("always");
  Object.assign(data, {
    startPoi: nextData.startPoi || null,
    endPoi: nextData.endPoi || null,
    mode: nextData.mode || "walk",
    distance: nextData.distance || 0,
    duration: nextData.duration || 0,
  });
  visible.value = true;
};

defineExpose({ get visible() { return visible.value; }, show, hide, close });
</script>

<style scoped lang="less">
.brtcc-map-navi-ended { position: fixed; inset: 0; z-index: 10003; pointer-events: none; }
.back { width: 30px; height: 30px; position: absolute; top: 12px; left: 12px; z-index: 2; border: 0; border-radius: 50%; background: #fff; color: #232323; pointer-events: auto; }
.panel { position: absolute; right: 0; bottom: 0; left: 0; padding-bottom: 12px; border-radius: 24px 24px 0 0; background: #fff; box-shadow: 0 0 5px #ccc; pointer-events: auto; }
h2 { margin: 0; padding: 20px 0; color: #232323; font-size: 16px; text-align: center; }.points { margin-top: -20px; padding: 12px 24px; }.points p { min-height: 32px; display: flex; align-items: center; gap: 10px; margin: 0; color: #232323; font-size: 14px; }.points p > i { width: 8px; height: 8px; box-sizing: content-box; border: 3px solid; border-radius: 50%; }.points .start { border-color: #19be6b; }.points .end { border-color: #ed4014; }.points small { color: rgba(35,35,35,.6); font-size: 12px; }
footer { display: flex; align-items: center; gap: 12px; padding: 12px; border-top: 1px solid rgba(153,153,153,.15); } footer > p { flex: 1; min-width: 0; margin: 0; color: #232323; font-size: 14px; white-space: nowrap; } footer > p > i { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; margin-right: 6px; border-radius: 50%; background: rgba(var(--brt-primary-rgb), .1); color: var(--brt-primary); font-size: 13px; vertical-align: middle; } footer b { color: var(--brt-primary); font-weight: 400; }.actions { display: flex; gap: 6px; }.actions button { height: 30px; padding: 0 10px; border: 1px solid rgba(35,35,35,.1); border-radius: 8px; background: #fff; color: rgba(35,35,35,.8); font-size: 12px; }.actions .primary { border-color: var(--brt-primary); background: var(--brt-primary); color: #fff; }
</style>
