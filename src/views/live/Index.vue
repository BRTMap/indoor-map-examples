<template>
  <VrLiveViewer
    :point="point"
    :loading="loading"
    :message="message"
    @back="goBack"
  />
</template>

<script setup>
import { computed, shallowRef, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getVrLivePoint } from "@/api";
import i18n from "@/i18n";
import { useAppStore } from "@/pinia";
import VrLiveViewer from "./VrLiveViewer.vue";

defineOptions({ name: "VrLivePage" });

const route = useRoute();
const router = useRouter();
const appStore = useAppStore();
const point = shallowRef(null);
const loading = shallowRef(true);
const messageKey = shallowRef("");
const message = computed(() => messageKey.value && i18n.global.t(messageKey.value));

function goBack() {
  if (window.history.state?.fromMapVr) router.back();
  else router.replace("/map");
}

watch(() => route.path === "/live" ? route.fullPath : null, async (path, _, onCleanup) => {
  if (!path) return;
  let current = true;
  onCleanup(() => { current = false; });
  const { id, poiId, t: timestamp } = route.query;
  const buildingId = appStore.project?.building?.id;
  const source = window.history.state?.vrPoint;
  point.value = null;
  messageKey.value = "";
  loading.value = true;
  try {
    point.value = !poiId && source?.image && source.buildingId === buildingId &&
      String(source.id) === id
      ? source
      : null;
    if (point.value) return;

    const result = await getVrLivePoint(buildingId, { id, poiId, timestamp });
    if (!current) return;
    point.value = result || null;
  } catch (error) {
    if (!current) return;
    if (error.response?.status === 404 || error.code === "NO_LOCAL_RESOURCE") return;
    console.warn("[live vr] Configuration request failed", error.config?.url, error.response?.status, error);
    messageKey.value = "vr.loadError";
  } finally {
    if (current) loading.value = false;
  }
}, { immediate: true });
</script>
