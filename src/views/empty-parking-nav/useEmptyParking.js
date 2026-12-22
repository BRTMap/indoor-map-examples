import { onDeactivated, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/pinia';
import { $locatePoint, createLocation } from '@/brtmap/location';
import { $map } from '@/brtmap/map';
import i18n from '@/i18n';
import Config from '@/config';

export const t = (key, vars) => i18n.global.t(`emptyParking.${key}`, vars);

export function parkingResponse(response) {
  if (response?.code !== 0 || !Array.isArray(response.result)) throw new Error(response?.message || t('loadError'));
  return response.result;
}

export function useEmptyParking() {
  const router = useRouter();
  const appStore = useAppStore();
  const message = ref('');
  let messageTimer;
  const clearMessage = () => {
    globalThis.clearTimeout(messageTimer);
    message.value = '';
  };
  const notify = (key) => {
    clearMessage();
    message.value = t(key);
    messageTimer = globalThis.setTimeout(clearMessage, 4500);
  };
  onDeactivated(clearMessage);
  onUnmounted(clearMessage);

  const productId = () => {
    const id = appStore.project?.functions?.find((item) => item.code === 'find-car')?.id;
    if (!id) throw new Error(t('missingProduct'));
    return id;
  };
  const checkLocation = async () => {
    if (!appStore.project?.building?.id || !appStore.project?.building?.token) {
      notify('locationUnavailable');
      return null;
    }
    try {
      await createLocation($map);
    } catch {
      notify('locationUnavailable');
      return null;
    }
    const point = $locatePoint;
    if (!point || point.x == null || point.y == null) {
      notify('locationRequired');
      return null;
    }
    if (point.source !== 'RSSI') notify('outsideBluetooth');
    return { ...point };
  };
  const navigate = (poi) => {
    if (!poi?.POI_ID) return notify('missingPoi');
    const key = `empty-parking:${Date.now()}:${poi.POI_ID}`;
    globalThis.sessionStorage.setItem(key, JSON.stringify(poi));
    router.push({ path: '/map', query: {
      poiId: poi.POI_ID, parkingPoiKey: key, type: '2', routeMode: 'drive', emptyParkingType: '2', t: Date.now(),
    } });
  };
  const userId = () => {
    if (Config.userId) return Config.userId;
    const key = 'empty-parking-user-id';
    let id = localStorage.getItem(key);
    if (!id) {
      id = globalThis.crypto.randomUUID();
      localStorage.setItem(key, id);
    }
    return id;
  };
  const back = (fallback) => {
    if (globalThis.history.state?.back) router.back();
    else router.replace(fallback);
  };
  return { router, message, notify, productId, checkLocation, navigate, userId, back };
}
