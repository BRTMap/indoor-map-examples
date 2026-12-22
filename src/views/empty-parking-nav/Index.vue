<template>
  <section class="empty-parking-nav-container">
    <header class="page-header">
      <button
        type="button"
        :aria-label="t('back')"
        @click="back('/home')"
      >
        <i class="brt-icon brt-back-b" />
      </button>
      <h1>{{ t('title') }}</h1>
    </header>
    <main class="body">
      <section
        class="floors"
        :aria-busy="loading"
      >
        <h2><i class="brt-icon brt-parking-leisure" />{{ t('remaining') }}</h2>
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
        <ul v-else-if="floors.length">
          <li
            v-for="floor in floors"
            :key="floor.name"
          >
            <span>{{ floor.name }}{{ t('floorSuffix') }}:</span><strong>{{ floor.count }}</strong>
          </li>
        </ul>
      </section>
      <ul class="entries">
        <li
          v-for="entry in entries"
          :key="entry.mode"
        >
          <button
            type="button"
            :class="entry.mode"
            :disabled="locating"
            @click="open(entry.mode)"
          >
            <span>{{ t(entry.mode === 'nearby' ? 'nearbyTitle' : 'facilityTitle') }}</span>
            <img
              :src="entry.icon"
              alt=""
            >
          </button>
        </li>
      </ul>
      <section class="tips">
        <h2>{{ t('tips') }}</h2><p
          v-for="key in ['tipLocation', 'tipNearby', 'tipFacility']"
          :key="key"
        >
          {{ t(key) }}
        </p>
      </section>
      <PageError v-if="message">{{ message }}</PageError>
    </main>
  </section>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { onActivated, onDeactivated, ref } from 'vue';
import { getParkingSpaces } from '@/api';
import { parkingFloors } from '@/brtmap/map/parking';
import { parkingResponse, t, useEmptyParking } from './useEmptyParking';
const { router, message, productId, checkLocation, notify, back } = useEmptyParking();
const floors = ref([]);
const loading = ref(false);
const error = ref('');
const locating = ref(false);
let generation = 0;
let active = false;
const entries = [
  { mode: 'nearby', icon: 'https://brtmap.com/prod/nav/app/v5/assets/images/empty-parking-nav/icon3.png' },
  { mode: 'facility', icon: 'https://brtmap.com/prod/nav/app/v5/assets/images/empty-parking-nav/icon2.png' },
];
const load = async () => {
  const token = ++generation;
  loading.value = true;
  error.value = '';
  floors.value = [];
  try {
    const spaces = parkingResponse(await getParkingSpaces(productId()));
    if (token === generation) floors.value = parkingFloors(spaces);
  } catch (cause) {
    if (token === generation) error.value = cause?.message || t('loadError');
  } finally {
    if (token === generation) loading.value = false;
  }
};
const open = async (mode) => {
  if (locating.value) return;
  locating.value = true;
  try {
    productId();
    if (await checkLocation() && active) router.push(`/empty-parking-nav/${mode}`);
  } catch { notify('missingProduct'); }
  finally { locating.value = false; }
};
onActivated(() => { active = true; load(); });
onDeactivated(() => { active = false; generation += 1; });
</script>

<style scoped lang="less">
@import './styles/index.less';
.empty-parking-nav-container { height: 100%; display: flex; flex-direction: column; background: var(--empty-parking-background); color: #333; font-size: 14px; }
.body { flex: 1; min-height: 0; padding: 12px 12px 0; overflow-y: auto; }
.floors {
  h2 { font-size: 13px; font-weight: 400; i { margin-right: 5px; } }
  ul { display: flex; flex-wrap: wrap; padding-top: 12px; }
  li { padding: 0 12px; margin: 0 12px 15px 0; height: 33px; display: flex; align-items: center; background: #fff; border-radius: 18px; font-size: 13px; }
  strong { margin-left: 5px; font-size: 15px; font-weight: 600; color: #00b578; }
}
.entries {
  li:not(:last-child) { margin-bottom: 12px; }
  button { width: 100%; height: 88px; padding: 0 20px; display: flex; align-items: center; justify-content: space-between; border-radius: 8px; font-size: 15px; color: #fff; text-align: left; }
  .nearby { background: linear-gradient(to right, #1890ff, #a7cef9); }
  .facility { background: linear-gradient(to right, #08bbb1, #9df1e7); }
  img { height: 57px; }
}
.tips { color: #666; margin-top: 15px; padding: 12px 0; font-size: 13px;
  h2 { font-size: inherit; font-weight: 400; margin-bottom: 12px; }
  p { margin-bottom: 10px; &::before { content: ''; display: inline-block; margin-right: 5px; width: 6px; height: 6px; border-radius: 50%; background: #666; } }
}
</style>
