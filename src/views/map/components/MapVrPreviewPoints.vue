<template>
  <PageError v-if="visible && messageKey">{{ i18n.global.t(messageKey) }}</PageError>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { onBeforeUnmount, ref, watch } from "vue";
import { getVrPreviewPoints } from "@/api";
import { mapReady } from "@/brtmap";
import { createVrPreviewMarkers, getVrMarkerPoint } from "@/brtmap/map/vr-preview";
import i18n from "@/i18n";
import { useAppStore } from "@/pinia";

const props = defineProps({ visible: Boolean, focusAllowed: Boolean });
const emit = defineEmits(["change"]);
const appStore = useAppStore();
const messageKey = ref("");
let controller;
let disposed = false;

mapReady(async (map) => {
  if (disposed || !map) return;
  try {
    const points = await getVrPreviewPoints(appStore.project?.building?.id, appStore.product?.updateTime);
    if (disposed) return;
    const markers = points.map((item) => ({ item, point: getVrMarkerPoint(item) }))
      .filter(({ point }) => point);
    if (!markers.length) return;

    controller = createVrPreviewMarkers(map, markers, (item) => emit("change", item));
    controller.update(props.visible, props.focusAllowed);
  } catch (error) {
    if (disposed) return;
    if (error.response?.status === 404 || error.code === "NO_LOCAL_RESOURCE") return;
    console.warn("[map vr] Configuration request failed", error.config?.url, error.response?.status, error);
    messageKey.value = "vr.loadError";
  }
});

watch(
  () => [props.visible, props.focusAllowed],
  ([visible, focusAllowed]) => controller?.update(visible, focusAllowed),
);

onBeforeUnmount(() => {
  disposed = true;
  controller?.destroy();
});
</script>

<style>
.map-vr-preview-point-marker {
  display: inline-block;
  width: 1px;
  height: 1px;
  z-index: 1;
  pointer-events: auto;
}

.map-vr-preview-point-marker > i {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-position: center;
  background-repeat: no-repeat;
  background-size: 100% 100%;
  color: #fff;
  font-size: 22px;
  transform: translate(-50%, -50%);
}
</style>
