<template>
  <div class="find-car-page" :class="{ 'keyboard-open': keyboardVisible }">
    <header class="page-header" :inert="view !== 'home'">
      <button
        type="button"
        class="icon-button"
        :aria-label="t({ zh: '返回', en: 'Back' })"
        @click="goBack"
      >
        <i class="brt-icon brt-back-b" />
      </button>
      <h1>{{ t({ zh: "停车寻车", en: "Find Car" }) }}</h1>
    </header>

    <main class="page-body" :inert="view !== 'home'">
      <section class="overview-band">
        <div>
          <span>{{ t({ zh: "剩余空车位", en: "Empty parking spaces" }) }}</span>
          <strong>{{ remainingSpaces }}</strong>
        </div>
        <img :src="findCarIcon" alt="" />
      </section>

      <section class="query-panel">
        <div class="query-tabs" role="tablist">
          <button
            v-for="item in queryTabs"
            :key="item.key"
            type="button"
            role="tab"
            :aria-selected="queryType === item.key"
            :class="{ active: queryType === item.key }"
            @click="switchQuery(item.key)"
          >
            {{ t(item.label) }}
          </button>
        </div>

        <form class="query-form" @submit.prevent="search">
          <p class="example">
            {{
              queryType === "plate"
                ? t({ zh: "例：渝A00000", en: "e.g. A00000" })
                : t({ zh: "例：A001", en: "e.g. A001" })
            }}
            <span v-if="queryType === 'plate'"> · {{ t({ zh: "模拟查询", en: "Demo lookup" }) }}</span>
          </p>
          <div class="code-input" :style="{ '--code-length': inputLength }">
            <button
              v-for="index in inputLength"
              :key="index"
              type="button"
              :aria-label="`${queryType === 'plate' ? t({ zh: '车牌号', en: 'Plate number' }) : t({ zh: '车位号', en: 'Space number' })} ${index}`"
              :class="{
                active: keyboardVisible && activeInputIndex === index - 1,
                'new-energy':
                  queryType === 'plate' &&
                  index === inputLength &&
                  !currentValue[index - 1],
              }"
              @click="openKeyboard(index - 1)"
            >
              <template v-if="currentValue[index - 1]">
                {{ currentValue[index - 1] }}
              </template>
              <span v-else-if="queryType === 'plate' && index === inputLength">
                {{ t({ zh: "新能源", en: "NEV" }) }}
              </span>
            </button>
          </div>
          <button
            type="submit"
            class="primary-button"
            :disabled="(queryType === 'space' && !currentValue) || searching"
          >
            {{
              searching
                ? t({ zh: "查询中...", en: "Searching..." })
                : queryButtonText
            }}
          </button>
        </form>

        <div v-if="currentHistory.length" class="history-block">
          <div class="section-heading">
            <span>{{ t({ zh: "历史记录", en: "History" }) }}</span>
            <button type="button" @click="findCarStore.clearHistory(queryType)">
              {{ t({ zh: "清除", en: "Clear" }) }}
            </button>
          </div>
          <div class="history-list">
            <button
              v-for="keyword in currentHistory"
              :key="keyword"
              type="button"
              @click="searchHistory(keyword)"
            >
              {{ keyword }}
            </button>
          </div>
        </div>
      </section>

      <section class="quick-actions">
        <button type="button" @click="router.push('/map')">
          <img :src="mapIcon" alt="" />
          <span>{{ t({ zh: "查看地图", en: "View Map" }) }}</span>
        </button>
        <button type="button" @click="router.push('/empty-parking-nav')">
          <img :src="parkingIcon" alt="" />
          <span>{{ t({ zh: "空车位导航", en: "Empty Parking" }) }}</span>
        </button>
      </section>
    </main>

    <section v-if="view === 'results'" class="subpage result-page">
      <header class="page-header">
        <button
          type="button"
          class="icon-button"
          :aria-label="t({ zh: '返回', en: 'Back' })"
          @click="view = 'home'"
        >
          <i class="brt-icon brt-back-b" />
        </button>
        <h1>{{ t({ zh: "搜索结果", en: "Search Results" }) }}</h1>
      </header>
      <main class="result-body">
        <p class="result-count">
          {{
            t({
              zh: `共找到 ${results.length} 条结果`,
              en: `${results.length} results found`,
            })
          }}
        </p>
        <ul class="result-list">
          <li v-for="item in results" :key="getResultKey(item)">
            <button
              type="button"
              class="result-row"
              @click="navigateToCar(item)"
            >
              <span class="result-icon">
                <img :class="{ 'result-photo': item.imgUrl }" :src="item.imgUrl || findCarIcon" alt="" />
              </span>
              <span class="result-content">
                <strong>{{ getResultName(item) }}</strong>
                <small><span>{{ getParkName(item) }}</span><span>{{ getSpaceLocation(item) }}</span></small>
              </span>
            </button>
          </li>
        </ul>
      </main>
    </section>

    <section
      v-if="view === 'detail' && selectedCar"
      class="subpage detail-page"
    >
      <header class="page-header detail-header">
        <button
          type="button"
          class="icon-button"
          :aria-label="t({ zh: '返回', en: 'Back' })"
          @click="closeDetail"
        >
          <i class="brt-icon brt-back-b" />
        </button>
        <h1>{{ t({ zh: "车辆详情", en: "Vehicle Details" }) }}</h1>
      </header>
      <main class="detail-body">
        <div class="vehicle-visual" :class="{ 'has-photo': selectedCar.imgUrl }">
          <img :src="selectedCar.imgUrl || findCarIcon" alt="" />
          <span>{{
            selectedCar.plateNo || t({ zh: "已找到车辆", en: "Vehicle found" })
          }}</span>
        </div>
        <dl class="vehicle-info">
          <div>
            <dt>{{ t({ zh: "车牌号", en: "Plate number" }) }}</dt>
            <dd class="plate-number">
              {{ selectedCar.plateNo || "--" }}
            </dd>
          </div>
          <div>
            <dt>{{ t({ zh: "车辆位置", en: "Vehicle location" }) }}</dt>
            <dd>{{ getResultLocation(selectedCar) || "--" }}</dd>
          </div>
          <div v-if="selectedCar.parkingTime">
            <dt>{{ t({ zh: "入场时间", en: "Entry time" }) }}</dt>
            <dd>{{ formatTime(selectedCar.parkingTime) }}</dd>
          </div>
          <div v-if="selectedCar.parkingTime">
            <dt>{{ t({ zh: "停车时长", en: "Parking duration" }) }}</dt>
            <dd>{{ formatDuration(selectedCar.parkingTime) }}</dd>
          </div>
        </dl>
        <button
          type="button"
          class="navigate-button"
          @click="navigateToCar(selectedCar)"
        >
          <i class="brt-icon brt-daozhequ" />
          {{ t({ zh: "到这里", en: "Go Here" }) }}
        </button>
      </main>
    </section>

    <PageError v-if="message && messageIsError">{{ message }}</PageError>
    <transition name="fade">
      <div v-if="message && !messageIsError" class="toast">{{ message }}</div>
    </transition>

    <CustomKeyboard
      :visible="keyboardVisible"
      :mode="keyboardMode"
      :show-switch="queryType === 'plate'"
      :disabled-keys="queryType === 'plate' ? ['I', 'O'] : []"
      @input="handleKeyboardInput"
      @backspace="handleKeyboardBackspace"
      @switch-mode="keyboardMode = $event"
      @close="closeKeyboard"
    />
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, onActivated, ref } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import i18n from "@/i18n";
import { getParkingSpaces } from "@/api";
import { getParkingSpacesFromMap } from "@/api/snapshot";
import { createDemoCarSearch } from "./demoCars";
import parkingPreview from "./parking-preview.png";
import { useAppStore, useFindCarStore } from "@/pinia";
import CustomKeyboard from "@/components/custom-keyboard/Index.vue";
import findCarIcon from "@/assets/home/menu-05.png";
import mapIcon from "@/assets/home/menu-02.png";
import parkingIcon from "@/assets/home/menu-06.png";

const router = useRouter();
const appStore = useAppStore();
const findCarStore = useFindCarStore();
const { history } = storeToRefs(findCarStore);

const queryTabs = [
  { key: "plate", label: { zh: "车牌号", en: "Plate Number" } },
  { key: "space", label: { zh: "查找车位", en: "Parking Space" } },
];

const queryType = ref("plate");
const plateValue = ref("渝");
const spaceValue = ref("");
const keyboardVisible = ref(false);
const keyboardMode = ref("province");
const activeInputIndex = ref(0);
const searching = ref(false);
const remainingSpaces = ref("--");
const view = ref("home");
const results = ref([]);
const selectedCar = ref(null);
const searchCars = createDemoCarSearch();
const message = ref("");
let messageTimer = null;

const t = (text) => i18n.global.t(text);
const inputLength = computed(() => (queryType.value === "plate" ? 8 : 6));
const currentValue = computed({
  get: () =>
    queryType.value === "plate" ? plateValue.value : spaceValue.value,
  set: (value) => {
    if (queryType.value === "plate") plateValue.value = value;
    else spaceValue.value = value;
  },
});
const currentHistory = computed(() => history.value[queryType.value] || []);
const queryButtonText = computed(() =>
  queryType.value === "plate"
    ? t({ zh: "查找爱车", en: "Find My Car" })
    : t({ zh: "查找车位", en: "Find Space" }),
);

const getFindCarProductId = () =>
  appStore.project?.functions?.find((item) => item.code === "find-car")
    ?.id || "";

const messageIsError = ref(true);
const showMessage = (content, isError = true) => {
  messageIsError.value = isError;
  globalThis.clearTimeout(messageTimer);
  message.value = content;
  messageTimer = globalThis.setTimeout(() => {
    message.value = "";
  }, 2200);
};

const closeKeyboard = () => {
  keyboardVisible.value = false;
};

const switchQuery = (type) => {
  queryType.value = type;
  openKeyboard(currentValue.value.length);
};

const openKeyboard = (index = currentValue.value.length) => {
  activeInputIndex.value = Math.min(
    index,
    currentValue.value.length,
    inputLength.value - 1,
  );
  keyboardMode.value =
    queryType.value === "plate" && activeInputIndex.value === 0
      ? "province"
      : "alnum";
  keyboardVisible.value = true;
};

const handleKeyboardInput = (value) => {
  const chars = currentValue.value.split("");
  chars[activeInputIndex.value] = value;
  currentValue.value = chars.join("").slice(0, inputLength.value);

  if (activeInputIndex.value >= inputLength.value - 1) {
    closeKeyboard();
    return;
  }
  activeInputIndex.value += 1;
  if (queryType.value === "plate") keyboardMode.value = "alnum";
};

const handleKeyboardBackspace = () => {
  const chars = currentValue.value.split("");
  if (chars[activeInputIndex.value]) {
    chars.splice(activeInputIndex.value, 1);
  } else if (activeInputIndex.value > 0) {
    activeInputIndex.value -= 1;
    chars.splice(activeInputIndex.value, 1);
  }
  currentValue.value = chars.join("");
  if (queryType.value === "plate" && activeInputIndex.value === 0)
    keyboardMode.value = "province";
};

const normalizePoi = (item = {}) => {
  const poi = item.poi || item;
  return {
    ...poi,
    POI_ID: poi.POI_ID || poi.poiId || item.poiId || item.spaceNo,
    NAME: poi.NAME || poi.name || item.spaceNo,
    NAME_EN: poi.NAME_EN || poi.nameEn || poi.NAME || item.spaceNo,
    FLOOR_NAME: poi.FLOOR_NAME || poi.floorName || item.floorName,
    FLOOR_ID: poi.FLOOR_ID || poi.floorId || item.floorId,
    FLOOR_NUMBER: poi.FLOOR_NUMBER ?? poi.floorNumber ?? item.floorNumber,
    BUILDING_ID: poi.BUILDING_ID || poi.buildingId || item.buildingId,
    LABEL_X: poi.LABEL_X ?? poi.x ?? item.x,
    LABEL_Y: poi.LABEL_Y ?? poi.y ?? item.y,
    REGION_NAME: poi.REGION_NAME || poi.regionName,
    REGION_EN: poi.REGION_EN || poi.regionEn,
  };
};

const normalizeSpace = (item = {}) => ({
  ...normalizePoi(item),
  spaceNo: item.spaceNo || item.poi?.NAME || item.NAME,
  status: item.status,
});

const search = async () => {
  const keyword = currentValue.value.trim();
  if (searching.value || (!keyword && queryType.value === "space")) return;
  closeKeyboard();
  const productId = getFindCarProductId();
  if (!productId && queryType.value === "space") {
    showMessage(
      t({ zh: "未找到寻车产品配置", en: "Find-car product is unavailable" }),
    );
    return;
  }

  searching.value = true;
  try {
    let items = [];
    if (queryType.value === "plate") {
      const spaces = await getParkingSpacesFromMap(appStore.project.building.id);
      items = searchCars(keyword, spaces).map(car => ({ ...car, imgUrl: parkingPreview }));
    } else {
      const response = await getParkingSpaces(productId);
      items = (response?.result || [])
        .filter((item) =>
          String(item.spaceNo || "")
            .toUpperCase()
            .includes(keyword),
        )
        .map(normalizeSpace);
    }

    if (!items.length) {
      results.value = [];
      view.value = "results";
      return;
    }

    findCarStore.addHistory(queryType.value, keyword);
    results.value = items;
    if (queryType.value === "plate" && items.length === 1) {
      selectedCar.value = items[0];
      view.value = "detail";
    } else if (queryType.value === "space" && items.length === 1) {
      navigateToCar(items[0]);
    } else {
      view.value = "results";
    }
  } catch (error) {
    showMessage(
      error?.message ||
        t({
          zh: "查询失败，请稍后重试",
          en: "Search failed. Please try again",
        }),
    );
  } finally {
    searching.value = false;
  }
};

const searchHistory = (keyword) => {
  currentValue.value = keyword;
  closeKeyboard();
  search();
};

const getResultKey = (item = {}) =>
  [item.plateNo, item.spaceNo, normalizePoi(item).POI_ID]
    .filter(Boolean)
    .join("-");
const getResultName = (item = {}) =>
  item.plateNo || item.spaceNo || normalizePoi(item).NAME || "--";
const getParkName = (item) => i18n.global.locale === "en"
  ? item.parkNameEn || appStore.project?.nameEn
  : item.parkName || appStore.project?.building?.name;
const getSpaceLocation = (item) =>
  [item.floorName || normalizePoi(item).FLOOR_NAME, item.spaceNo].filter(Boolean).join(" · ");
const getResultLocation = (item) =>
  [getParkName(item), getSpaceLocation(item)].filter(Boolean).join(" · ");

const closeDetail = () => { view.value = "home"; };

const formatTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return new Intl.DateTimeFormat(i18n.global.locale === "en" ? "en" : "zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
};

const formatDuration = (value) => {
  const start = new Date(value).getTime();
  if (!Number.isFinite(start)) return "--";
  const minutes = Math.max(0, Math.floor((Date.now() - start) / 60000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const restMinutes = minutes % 60;
  if (i18n.global.locale === "en")
    return [days && `${days}d`, hours && `${hours}h`, `${restMinutes}min`]
      .filter(Boolean)
      .join(" ");
  return [days && `${days}天`, hours && `${hours}小时`, `${restMinutes}分钟`]
    .filter(Boolean)
    .join("");
};

const navigateToCar = (item) => {
  const poi = normalizePoi(item);
  if (!poi.POI_ID) {
    showMessage(
      t({ zh: "未找到该车位的地图位置", en: "Map location is unavailable" }),
    );
    return;
  }
  const storageKey = `find-car:${Date.now()}:${poi.POI_ID}`;
  globalThis.sessionStorage.setItem(storageKey, JSON.stringify(poi));
  router.push({
    path: "/map",
    query: {
      poiId: poi.POI_ID,
      parkingPoiKey: storageKey,
      type: "2",
      routeMode: "walk",
      t: Date.now(),
    },
  });
};

const loadOverview = async () => {
  const productId = getFindCarProductId();
  if (!productId) return;
  try {
    const response = await getParkingSpaces(productId);
    const spaces = response?.result || [];
    remainingSpaces.value = spaces.filter(
      (item) => item.status === "IDLE",
    ).length;
  } catch {
    remainingSpaces.value = "--";
  }
};

const goBack = () => {
  if (view.value === "detail") closeDetail();
  else if (view.value === "results") view.value = "home";
  else router.back();
};

onActivated(() => {
  view.value = "home";
  closeKeyboard();
  loadOverview();
});
</script>

<style lang="less" scoped>
.find-car-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f5f6f8;
  color: #252525;
  font-size: 14px;
}

.page-header {
  position: relative;
  height: 45px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  background: #ffffff;
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05);

  h1 {
    position: absolute;
    left: 55px;
    right: 55px;
    margin: 0;
    overflow: hidden;
    font-size: 16px;
    line-height: 22px;
    font-weight: 600;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.icon-button {
  position: relative;
  z-index: 1;
  width: 45px;
  height: 45px;
  flex: 0 0 auto;
  border: 0;
  background: transparent;
  color: #333333;

  .brt-icon {
    font-size: 17px;
  }
}

.page-body,
.result-body,
.detail-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.page-body {
  padding: 12px 12px 28px;
  transition: padding-bottom 0.24s ease;
}

.keyboard-open .page-body {
  padding-bottom: 270px;
}

.overview-band {
  height: 116px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px;
  border-radius: 8px;
  background: #25374f;
  color: #ffffff;

  div {
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  span {
    color: rgba(255, 255, 255, 0.76);
    font-size: 13px;
  }

  strong {
    font-size: 30px;
    line-height: 34px;
    font-weight: 650;
  }

  img {
    width: 74px;
    height: 74px;
    object-fit: contain;
  }
}

.query-panel {
  margin-top: 12px;
  overflow: hidden;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 2px 10px rgba(26, 38, 55, 0.06);
}

.query-tabs {
  height: 48px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid #f0f1f3;

  button {
    position: relative;
    border: 0;
    background: transparent;
    color: #737373;
    font-size: 15px;

    &.active {
      color: #252525;
      font-weight: 600;

      &::after {
        content: "";
        position: absolute;
        left: 50%;
        bottom: 0;
        width: 28px;
        height: 3px;
        border-radius: 2px 2px 0 0;
        background: var(--brt-primary);
        transform: translateX(-50%);
      }
    }
  }
}

.query-form {
  padding: 20px 15px 16px;
}

.example {
  margin: 0 0 14px;
  color: #aaaaaa;
  font-size: 13px;
  text-align: center;
}

.code-input {
  display: grid;
  grid-template-columns: repeat(var(--code-length), 34px);
  justify-content: center;
  gap: 5px;

  button {
    width: 34px;
    height: 46px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border: 1px solid #dfe2e6;
    border-radius: 5px;
    background: #fafafa;
    font-size: 17px;
    font-weight: 600;

    &.new-energy {
      padding: 0 2px;
      border-color: #16b777;
      border-style: dashed;
      background: #ffffff;
      color: #16b777;
      font-size: 7px;
      line-height: 1;
      text-align: center;
      white-space: nowrap;
    }

    &.active {
      border-color: var(--brt-primary);
      box-shadow: 0 0 0 2px rgba(22, 119, 255, 0.12);
    }
  }
}

.primary-button,
.navigate-button {
  width: 100%;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: var(--brt-primary);
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;

  &:disabled {
    background: #dedfe2;
    color: #999999;
  }
}

.primary-button {
  margin-top: 20px;
}

.history-block {
  padding: 0 15px 16px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #888888;
  font-size: 13px;

  button {
    height: 30px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #999999;
    font-size: 12px;
  }
}

.history-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;

  button {
    min-height: 31px;
    padding: 0 13px;
    border: 0;
    border-radius: 6px;
    background: #f4f5f7;
    color: #555555;
    font-size: 13px;
  }
}

.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;

  button {
    height: 66px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    border: 0;
    border-radius: 8px;
    background: #ffffff;
    color: #333333;
    font-size: 14px;
  }

  img {
    width: 34px;
    height: 34px;
    object-fit: contain;
  }
}

.subpage {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  background: #f5f6f8;
}

.result-body {
  padding: 12px;
}

.result-count {
  margin: 0 0 10px;
  color: #777777;
  font-size: 13px;
}

.result-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.result-row {
  width: 100%;
  min-height: 150px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 8px;
  background: #ffffff;
  color: #252525;
  text-align: left;
}

.result-icon {
  height: 88px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #edf1f4;

  img {
    width: 64px;
    height: 64px;
    object-fit: contain;
  }

  .result-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }
}

.result-content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 12px 12px;

  strong,
  small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 15px;
    line-height: 20px;
  }

  small {
    display: flex;
    align-items: baseline;
    gap: 4px;
    color: #777777;
    font-size: 12px;
    line-height: 17px;

    span:first-child {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    span:last-child { flex: none; }
  }
}

.detail-body {
  padding-bottom: 28px;
}

.vehicle-visual {
  height: 178px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #25374f;
  color: rgba(255, 255, 255, 0.86);

  img {
    width: 92px;
    height: 92px;
    object-fit: contain;
  }

  &.has-photo {
    position: relative;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }

    span {
      position: absolute;
      inset: auto 0 0;
      padding: 32px 12px 16px;
      background: linear-gradient(transparent, rgba(0, 0, 0, 0.75));
      color: #fff;
      font-weight: 600;
      text-align: center;
    }
  }
}

.vehicle-info {
  margin: 12px;
  padding: 0 14px;
  border-radius: 8px;
  background: #ffffff;

  div {
    min-height: 59px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    border-bottom: 1px solid #f0f1f3;

    &:last-child {
      border-bottom: 0;
    }
  }

  dt {
    flex: 0 0 auto;
    color: #777777;
    font-size: 13px;
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere;
    color: #333333;
    font-size: 13px;
    line-height: 19px;
    text-align: right;
  }

  .plate-number {
    font-size: 18px;
    font-weight: 700;
  }
}

.navigate-button {
  width: calc(100% - 24px);
  margin: 0 12px;

  .brt-icon {
    margin-right: 6px;
  }
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 90px;
  z-index: 50;
  max-width: 86vw;
  padding: 9px 14px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.74);
  color: #ffffff;
  font-size: 13px;
  line-height: 19px;
  text-align: center;
  transform: translateX(-50%);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
