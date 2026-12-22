import { ref } from "vue";
import { defineStore } from "pinia";

const STORAGE_KEY = "poi-collect-list";

const getPoiId = (poi) => poi?.POI_ID || poi?.ID || poi?.poiId || "";

const readRecords = () => {
  try {
    const records = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
};

export const useCollectionStore = defineStore("collection", () => {
  const records = ref(readRecords());

  const persist = () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value));
  };

  const has = (poiOrId) => {
    const id = typeof poiOrId === "object" ? getPoiId(poiOrId) : poiOrId;
    return Boolean(id && records.value.some((poi) => getPoiId(poi) === id));
  };

  const add = (poi) => {
    const id = getPoiId(poi);
    if (!id || has(id)) return false;
    records.value.push(JSON.parse(JSON.stringify(poi)));
    persist();
    return true;
  };

  const remove = (poiIds = []) => {
    const ids = new Set(Array.isArray(poiIds) ? poiIds : [poiIds]);
    records.value = records.value.filter((poi) => !ids.has(getPoiId(poi)));
    persist();
  };

  const toggle = (poi) => {
    const id = getPoiId(poi);
    if (!id) return false;
    if (has(id)) {
      remove(id);
      return false;
    }
    add(poi);
    return true;
  };

  const clear = () => {
    records.value = [];
    persist();
  };

  return {
    records,
    has,
    add,
    remove,
    toggle,
    clear,
  };
});
