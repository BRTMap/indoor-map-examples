<template>
  <div class="tabs-layout">
    <button type="button" class="back" @click="$emit('close')">
      <i class="brt-icon brt-back-b"></i>
    </button>
    <div class="title">{{ locale === "en" ? "Guide" : "导览" }}</div>
    <div class="body">
      <ul class="tabs">
        <li v-for="tab in tabs" :key="tab.key">
          <button type="button" :class="{ active: active === tab.key }" @click="changeTab(tab.key)">
            {{ tab.label[locale] }}
          </button>
        </li>
      </ul>

      <div v-if="active === 'area'" class="content area-list">
        <button v-for="item in areaList" :key="item.ID" type="button" @click="openCategory(item)">
          <img :src="item.IMAGE_URL" alt="" />
          <span>{{ item[locale === "en" ? "CATEGORY_EN" : "CATEGORY_NAME"] }}</span>
          <small>{{ locale === "en" ? "Exhibition Area" : "展区" }}</small>
        </button>
        <div v-if="!areaList.length && stateText" class="empty">{{ stateText }}</div>
      </div>

      <div v-else class="content hall-list">
        <div class="regions" v-if="regions.length">
          <button
            v-for="region in regions"
            :key="region.id || region.name"
            type="button"
            :class="{ active: currentRegion === region }"
            @click="selectRegion(region)"
          >
            {{ locale === "en" ? region.nameEn : region.name }}
          </button>
        </div>
        <div class="hall-body">
          <div class="floors" v-if="currentRegion?.floors?.length">
            <button
              v-for="floor in currentRegion.floors"
              :key="floor.id"
              type="button"
              :class="{ active: currentFloor?.id === floor.id }"
              @click="selectRegion(currentRegion, floor)"
            >
              {{ floor.name }}
            </button>
          </div>
          <div class="pois" @scroll="onScroll">
            <button v-for="poi in pois" :key="poi.POI_ID" type="button" @click="openPoi(poi)">
              <img :src="poi.ICON" alt="" />
              <span>{{ locale === "en" ? poi.NAME_EN : poi.NAME }}</span>
              <small>{{ [poi[locale === "en" ? "REGION_EN" : "REGION_NAME"], poi.FLOOR_NAME].filter(Boolean).join(" / ") }}</small>
            </button>
            <PageError v-if="!pois.length && !loading && hallError">{{ stateText }}</PageError>
            <div v-else-if="!pois.length && stateText" class="empty">{{ stateText }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getHotSelected, searchMapPois, searchPoiRegions } from "@/api";
import { useAppStore } from "@/pinia";

const props = defineProps({
  locale: {
    type: String,
    default: "zh",
  },
});

defineEmits(["close"]);

const router = useRouter();
const appStore = useAppStore();
const active = ref("area");
const loading = ref(false);
const areaList = ref([]);
const regions = ref([]);
const currentRegion = ref(null);
const currentFloor = ref(null);
const pois = ref([]);
const pageNo = ref(0);
const pageSize = 20;
const hallError = ref(false);
let pageTotal = 0;
const tabs = [
  { key: "area", label: { zh: "展区", en: "Area" } },
  { key: "hall", label: { zh: "展厅", en: "Hall" } },
];

const stateText = computed(() => {
  if (loading.value) return props.locale === "en" ? "Loading" : "加载中";
  if (active.value === "hall" && hallError.value) return props.locale === "en" ? "Failed to load" : "加载失败";
  return "";
});

const openMap = (query) => {
  router.push({ path: "/map", query: { ...query, t: Date.now() } });
};

const loadArea = async () => {
  if (!appStore.projectId || !appStore.project?.building?.id) return;
  loading.value = true;
  try {
    const res = await getHotSelected(appStore.projectId, appStore.project.building.id, "Zone");
    areaList.value = res?.result?.RECOMMENDS || [];
  } finally {
    loading.value = false;
  }
};

const hallSearchParams = () => ({
  allowNameEmpty: false,
  category3Ids: [],
  key: props.locale === "en" ? "Exhibition Hall" : "展厅",
});

const queryHall = async (reset = false) => {
  if (!appStore.projectId || loading.value) return;
  loading.value = true;
  hallError.value = false;
  const nextPage = reset ? 0 : pageNo.value + 1;
  if (reset) {
    pageNo.value = 0;
    pageTotal = 0;
    pois.value = [];
  }
  try {
    const res = await searchMapPois(appStore.projectId, {
      ...hallSearchParams(),
      pageNo: nextPage,
      pageSize,
      ...(currentRegion.value && { regionIds: currentRegion.value.regionIds }),
      ...(currentFloor.value && { floorId: currentFloor.value.id }),
    });
    if (res?.code !== 0 || !Array.isArray(res.result?.content)) throw new Error("POI search failed");
    pageNo.value = nextPage;
    pageTotal = res.result.pageTotal || 0;
    pois.value = pois.value.concat(res.result.content);
  } catch {
    hallError.value = true;
  } finally {
    loading.value = false;
  }
};

const selectRegion = (region, floor = region?.floors[0]) => {
  if (loading.value) return;
  currentRegion.value = region;
  currentFloor.value = floor;
  return queryHall(true);
};

const loadHall = async () => {
  if (!appStore.projectId || loading.value) return;
  loading.value = true;
  hallError.value = false;
  try {
    regions.value = await searchPoiRegions(appStore.projectId, hallSearchParams());
  } catch {
    hallError.value = true;
    return;
  } finally {
    loading.value = false;
  }
  await selectRegion(regions.value[0]);
};

const changeTab = (key) => {
  active.value = key;
  if (key === "area" && !areaList.value.length) loadArea();
  if (key === "hall" && !regions.value.length && !pois.value.length) loadHall();
};

const onScroll = (event) => {
  const { scrollTop, scrollHeight, clientHeight } = event.target;
  if (scrollTop + clientHeight < scrollHeight - 10 || loading.value ||
      active.value !== "hall" || pageNo.value + 1 >= pageTotal) return;
  queryHall();
};

const openCategory = (item) => {
  openMap({
    searchVisible: "1",
    pageSource: "home",
    searchText: props.locale === "en" ? item.CATEGORY_EN : item.CATEGORY_NAME,
    searchType: "1",
  });
};

const openPoi = (poi) => {
  openMap({ poiId: poi.POI_ID, type: "1" });
};

onMounted(loadArea);
</script>

<style scoped lang="less">
.tabs-layout {
  display: flex;
  flex-direction: column;
  position: relative;
  height: 100%;
  pointer-events: all;
  overflow: hidden;

  .back {
    position: absolute;
    top: 12px;
    left: 12px;
    z-index: 2;
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 0 12px rgba(0, 0, 0, 0.15);
  }

  .title {
    line-height: 54px;
    color: #ffffff;
    font-weight: 600;
    font-size: 16px;
    text-align: center;
    flex-shrink: 0;
  }

  .body {
    flex: 1;
    margin: 0 12px;
    border-radius: 12px 12px 0 0;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(5px);
    -webkit-backdrop-filter: blur(5px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .tabs {
    display: flex;
    border-bottom: 1px solid #eeeeee;
    flex-shrink: 0;

    > li {
      flex: 1;
    }

    button {
      width: 100%;
      height: 45px;
      border: 0;
      background: transparent;
      color: #333333;
      font-size: 18px;

      &.active {
        font-weight: 600;
        border-bottom: 3px solid #333333;
      }
    }
  }

  .content {
    flex: 1;
    overflow: hidden;
  }

  .area-list,
  .pois {
    overflow-y: auto;
  }

  .area-list button,
  .pois button {
    width: 100%;
    border: 0;
    background: transparent;
    display: grid;
    grid-template-columns: 46px 1fr;
    gap: 10px;
    padding: 15px;
    text-align: left;
    align-items: center;

    &:not(:last-child) {
      border-bottom: 1px solid #eeeeee;
    }

    img {
      grid-row: span 2;
      width: 46px;
      height: 46px;
      object-fit: contain;
    }

    span {
      color: #000000;
      font-weight: 500;
      font-size: 15px;
    }

    small {
      color: #4a4a4a;
      font-size: 13px;
    }
  }

  .hall-list {
    display: flex;
    flex-direction: column;
  }

  .regions {
    margin: 12px 12px 6px;
    padding: 6px 12px;
    border-radius: 12px;
    background: #f7f6f4;
    display: flex;
    overflow-x: auto;
    flex-shrink: 0;

    button {
      min-width: 78px;
      height: 43px;
      padding: 0 12px;
      border: 0;
      border-radius: 12px;
      background: transparent;
      color: #666666;
      font-size: 16px;
      white-space: nowrap;
      flex-shrink: 0;

      &.active {
        background: #ffffff;
        color: #333333;
        font-weight: 600;
      }
    }
  }

  .hall-body {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  .floors {
    min-width: 74px;
    background: rgba(255, 255, 255, 0.9);
    overflow-y: auto;

    button {
      width: 100%;
      min-height: 57px;
      border: 0;
      background: transparent;
      color: #333333;
      font-size: 16px;

      &.active {
        background: #f9f7f3;
        color: var(--brt-primary);
        font-weight: 600;
      }
    }
  }

  .pois {
    flex: 1;
  }

  .empty {
    min-height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666666;
  }
}
</style>
