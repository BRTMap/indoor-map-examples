<template>
  <div class="brand-list-layout" :style="config.basic.style" :class="config.basic.class">
    <BrandSearch @back="back" @search="openSearch" />
    <BrandFilters :data="filterData" @filter="filter" />
    <div ref="scrollRef" class="body" :style="config.body.style" :aria-busy="loading" @scroll="onScroll">
      <ul v-if="records.length" class="pois" :style="config.body.ul.style" :class="config.body.ul.class">
        <li v-for="poi in records" :key="poi.POI_ID || poi.ID" :style="config.body.ul.li.style" :class="config.body.ul.li.class"><BrandCard :poi="poi" @select="openPoi" /></li>
      </ul>
      <PageError v-if="!loading && !filtersLoading && (error || filtersError)">
        {{ t('brandList.loadError') }}
        <button type="button" @click="retry">{{ t('brandList.retry') }}</button>
      </PageError>
      <div v-else-if="loading || filtersLoading || records.length" class="state" role="status">
        <span>{{ t(loading || filtersLoading ? 'home.loading' : hasMore ? 'brandList.more' : 'brandList.noMore') }}</span>
      </div>
    </div>
  </div>
</template>
<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, ref } from 'vue';
import config from './custom/index.json';
import { useRouter } from 'vue-router';
import i18n from '@/i18n';
import BrandSearch from './components/BrandSearch.vue';
import BrandFilters from './components/BrandFilters.vue';
import BrandCard from './components/BrandCard.vue';
import { useBrandList } from './useBrandList';
const router = useRouter();
const t = i18n.global.t;
const scrollRef = ref(null);
const { categories, floors, category, floor, records, filtersLoading, filtersError, loading, error, hasMore, load, loadFilters, selectFilters } = useBrandList();
const filterData = computed(() => ({ RECOMMENDS: categories.value, FLOORS: floors.value, ACTIVITIES: [], SORTS: [] }));
const back = () => window.history.state?.back ? router.back() : router.replace('/home');
const openSearch = () => router.push({ path: '/map', query: { searchVisible: '1', t: Date.now() } });
const openPoi = (poi) => router.push({ path: '/map', query: { poiId: poi.POI_ID || poi.ID, buildingId: poi.BUILDING_ID, type: '1', t: Date.now() } });
const filter = (selection) => { if (scrollRef.value) scrollRef.value.scrollTop = 0; selectFilters(selection); };
const retry = () => { if (filtersError.value) loadFilters(); if (error.value) load(!records.length); };
const onScroll = ({ target }) => { if (!error.value && target.scrollTop + target.clientHeight >= target.scrollHeight - 10) load(); };
</script>
<style scoped lang="less">
@import "./styles/vars.less";
.brand-list-layout {
    height: 100vh;
    display: flex;
    flex-direction: column;
    >.body {
        flex: 1;
        padding: 6px 12px;
        color: #333333;
        font-size: 13px;
        overflow-y: auto;
        >ul{
            >li{
                border-radius: 16px;
                overflow: hidden;
                &:not(:last-child){
                    margin-bottom: 6px;
                }
            }
        }
        .empty{
            width: 100%;
            height: 120px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #999999;
            font-size: 13px;
        }
    }
}

.brand-list-layout { position: relative; --brt-app-bg: var(--brand-list-background); background-color: var(--brt-app-bg); line-height: 1.1; }
.state:not(.empty) { display: flex; justify-content: center; gap: 8px; padding: 12px; color: #999999; }
.state button { border: 0; background: transparent; color: var(--brt-primary); }
</style>
