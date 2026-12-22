<template>
  <section class="parking-list">
    <header class="page-header">
      <button
        type="button"
        :aria-label="t('back')"
        @click="back('/empty-parking-nav')"
      >
        <i class="brt-icon brt-back-b" />
      </button>
      <h1>{{ t(isFacility ? 'facilityTitle' : 'nearbyTitle') }}</h1>
    </header>
    <nav
      v-if="floors.length"
      class="floors"
      :aria-label="t('selectFloor')"
    >
      <button
        v-for="floor in floors"
        :key="floor.name"
        type="button"
        :class="{ active: selectedFloor === floor.name }"
        :aria-pressed="selectedFloor === floor.name"
        @click="selectFloor(floor)"
      >
        <i
          v-if="location?.floor === floor.number"
          class="brt-icon brt-dingwei2"
        />{{ floor.name }}{{ t('floorSuffix') }}
      </button>
    </nav>
    <main
      ref="body"
      class="body"
      :aria-busy="loading"
      @scroll="onScroll"
    >
      <p
        v-if="loading"
        class="state"
      >
        {{ t('loading') }}
      </p>
      <PageError v-else-if="error">
        {{ error }}
        <button type="button" @click="load">{{ t('retry') }}</button>
      </PageError>
      <ul
        v-else-if="visibleItems.length"
        class="results"
      >
        <li
          v-for="(poi, index) in visibleItems"
          :key="poi.POI_ID || index"
        >
          <button
            type="button"
            class="poi-layout"
            @click="navigate(poi)"
          >
            <i class="icon brt-icon brt-dingwei3" />
            <span class="content">
              <strong>{{ poiName(poi) }}</strong>
              <small v-if="isFacility">{{ t('facilityRemaining') }}<em>{{ poi.count }}</em></small>
              <small v-else>{{ [i18n.global.locale === 'en' ? poi.REGION_EN : poi.REGION_NAME, poi.ROOM_NUM, poi.FLOOR_NAME].filter(Boolean).join(' · ') }}</small>
            </span>
            <span class="go"><img
              src="https://brtmap.com/prod/nav/app/v5/assets/images/go/icon-01.png"
              :alt="t('navigate')"
            ><span v-if="poi.DISTANCE_UNIT">{{ poi.DISTANCE_UNIT }}</span></span>
          </button>
        </li>
      </ul>
      <button
        v-if="visibleItems.length < results.length && !loading"
        class="more"
        type="button"
        @click="visibleCount += 20"
      >
        {{ t('more') }}
      </button>
      <PageError v-if="message">{{ message }}</PageError>
      <PageError v-if="recommendError">{{ t('recommendError') }}</PageError>
    </main>
    <div
      v-if="recommended"
      class="modal-mask"
    >
      <section
        class="recommend-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="t('recommendTitle')"
      >
        <h2>{{ t('recommendTitle') }}</h2>
        <strong>{{ poiName(recommended) }} {{ recommended.FLOOR_NAME }}</strong>
        <p>{{ t('recommendDescription') }}</p>
        <div class="actions">
          <button
            type="button"
            autofocus
            @click="dismissRecommendation"
          >
            {{ t('decline') }}({{ countdown }})
          </button><button
            type="button"
            class="primary"
            @click="acceptRecommendation"
          >
            {{ t('accept') }}
          </button>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, onActivated, onDeactivated, onUnmounted, ref, watch } from 'vue';
import { getParkingSpaces, getParkingFacilities, getNearbyParkingSpaces, recommendIdleSpaceNearbyFacility } from '@/api';
import { parkingFloors, parkingPoi, parkingResults } from '@/brtmap/map/parking';
import i18n from '@/i18n';
import { parkingResponse, t, useEmptyParking } from './useEmptyParking';

const props = defineProps({ mode: { type: String, required: true } });
const { message, productId, checkLocation, navigate, userId, back } = useEmptyParking();
const isFacility = computed(() => props.mode === 'facility');
const loading = ref(false);
const error = ref('');
const recommendError = ref(false);
const floors = ref([]);
const selectedFloor = ref('');
const location = ref(null);
const results = ref([]);
const facilities = ref([]);
const visibleCount = ref(20);
const visibleItems = computed(() => results.value.slice(0, visibleCount.value));
const recommended = ref(null);
const countdown = ref(5);
const body = ref(null);
let generation = 0;
let selection = 0;
let active = false;
let timer;
const poiName = (poi) => i18n.global.locale === 'en' ? poi.NAME_EN || poi.NAME || poi.POI_ID : poi.NAME || poi.POI_ID;
const dismissRecommendation = () => {
  globalThis.clearInterval(timer);
  recommended.value = null;
};
const acceptRecommendation = () => {
  const poi = recommended.value;
  dismissRecommendation();
  navigate(poi);
};
const recommend = async (facility, token) => {
  if (!facility?.POI_ID || !location.value) return;
  try {
    const response = await recommendIdleSpaceNearbyFacility(productId(), {
      ...location.value, calcMethod: 'ROUTE_VEHICLE', poiId: facility.POI_ID, userId: userId(),
    });
    if (token !== generation || !active) return;
    if (response?.code !== 0) throw new Error(t('recommendError'));
    if (!response.result?.poi) return;
    recommended.value = parkingPoi(response.result.poi);
    countdown.value = 5;
    timer = globalThis.setInterval(() => {
      countdown.value -= 1;
      if (countdown.value <= 0) dismissRecommendation();
    }, 1000);
  } catch {
    if (token === generation) recommendError.value = true;
  }
};
const selectFloor = async (floor) => {
  const token = ++selection;
  const loadToken = generation;
  selectedFloor.value = floor.name;
  visibleCount.value = 20;
  results.value = [];
  error.value = '';
  if (body.value) body.value.scrollTop = 0;
  if (isFacility.value) {
    results.value = facilities.value.filter((poi) => poi.FLOOR_NAME === floor.name);
    return;
  }
  if (!location.value) return;
  loading.value = true;
  try {
    const items = parkingResponse(await getNearbyParkingSpaces(productId(), { ...location.value, floor: floor.number, pageSize: 60 }));
    if (token === selection && loadToken === generation) results.value = parkingResults(items).filter((poi) => poi.FLOOR_NAME === floor.name);
  } catch (cause) {
    if (token === selection && loadToken === generation) error.value = cause?.message || t('loadError');
  } finally {
    if (token === selection && loadToken === generation) loading.value = false;
  }
};
const load = async () => {
  const token = ++generation;
  selection += 1;
  dismissRecommendation();
  error.value = '';
  recommendError.value = false;
  floors.value = [];
  facilities.value = [];
  results.value = [];
  selectedFloor.value = '';
  loading.value = true;
  try {
    const id = productId();
    location.value = await checkLocation();
    if (token !== generation || !active) return;
    if (!location.value) {
      error.value = t('locationRequired');
      return;
    }
    const [spacesResponse, facilitiesResponse] = await Promise.all([
      getParkingSpaces(id), isFacility.value ? getParkingFacilities(id) : Promise.resolve(null),
    ]);
    if (token !== generation || !active) return;
    const spaces = parkingResponse(spacesResponse);
    const sourceFacilities = isFacility.value ? parkingResponse(facilitiesResponse) : [];
    floors.value = parkingFloors(spaces, sourceFacilities);
    facilities.value = parkingResults(sourceFacilities, true);
    const floor = floors.value.find((item) => item.number === location.value.floor) || floors.value[0];
    if (floor) await selectFloor(floor);
    if (isFacility.value && token === generation) recommend(facilities.value[0], token);
  } catch (cause) {
    if (token === generation) error.value = cause?.message || t('loadError');
  } finally {
    if (token === generation) loading.value = false;
  }
};
const onScroll = ({ target }) => {
  if (target.scrollTop + target.clientHeight >= target.scrollHeight - 10) visibleCount.value += 20;
};
onActivated(() => { active = true; load(); });
watch(() => props.mode, () => { if (active) load(); });
const cleanup = () => { active = false; generation += 1; selection += 1; dismissRecommendation(); };
onDeactivated(cleanup);
onUnmounted(cleanup);
</script>

<style scoped lang="less">
@import './styles/index.less';
.parking-list { height: 100%; display: flex; flex-direction: column; background: var(--empty-parking-background); color: #333; font-size: 14px; }
.floors { display: flex; flex-wrap: wrap; gap: 6px 12px; padding: 12px; background: #fff;
  button { padding: 0 12px; height: 33px; display: flex; align-items: center; gap: 3px; border-radius: 18px; background: #f5f5f5; font-size: 13px; }
  .active { color: #fff; background: var(--brt-primary); }
}
.body { flex: 1; min-height: 0; padding: 12px 12px 30px; overflow-y: auto; }
.results { border-radius: 12px; overflow: hidden; }
.poi-layout { display: flex; align-items: center; position: relative; padding: 12px; width: 100%; background: #fff; text-align: left; line-height: normal;
  &::after { content: ''; position: absolute; bottom: 0; left: 12px; right: 12px; border-bottom: 1px solid #f2f2f4; }
  .icon { margin-right: 8px; font-size: 24px; }
  .content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; strong { font-size: 14px; font-weight: 400; } small { font-size: 13px; color: #666; } em { color: #00b578; font-style: normal; } }
  .go { flex-shrink: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 3px; margin-left: 12px; font-size: 10px; img { height: 28px; } }
}
.more { display: block; margin: 12px auto; color: #666; }
.modal-mask { position: absolute; inset: 0; z-index: 100; background: rgba(0,0,0,.45); display: flex; align-items: flex-end; }
.recommend-modal { width: 100%; padding: 24px 16px max(20px, env(safe-area-inset-bottom)); background: #fff; text-align: center; border-radius: 12px 12px 0 0;
  h2 { font-size: 18px; font-weight: 500; }
  >strong { display: block; font-size: 20px; margin: 16px 0; }
  p { font-size: 13px; color: #666; line-height: 1.6; }
  .actions { margin-top: 20px; display: flex; gap: 12px; button { flex: 1; height: 40px; border: 1px solid #eee; border-radius: 8px; } .primary { color: #fff; border: 0; background: var(--brt-primary); } }
}
</style>
