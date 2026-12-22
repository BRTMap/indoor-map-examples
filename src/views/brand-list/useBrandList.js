import { computed, onScopeDispose, ref, watch } from 'vue';
import { getHotSelected, searchBrandPois } from '@/api';
import { useAppStore } from '@/pinia';
import { sortPoisByLocation } from '@/brtmap/map/poi-distance';
import config from './custom/index.json';

const { classifyKey, pageSize } = config.menus.axios;

export function useBrandList() {
  const appStore = useAppStore();
  const categories = ref([]);
  const floors = ref([]);
  const category = ref(null);
  const floor = ref(null);
  const rawRecords = ref([]);
  const sort = ref(1);
  const records = computed(() => sortPoisByLocation(rawRecords.value, sort.value));
  const filtersLoading = ref(true);
  const filtersError = ref(false);
  const loading = ref(false);
  const error = ref(false);
  const hasMore = ref(false);
  let page = 0;
  let queryVersion = 0;
  let filtersVersion = 0;
  const context = computed(() => [appStore.projectId, appStore.project?.building?.id]);

  const load = async (reset = false) => {
    if (!reset && (loading.value || !hasMore.value)) return;
    const version = ++queryVersion;
    if (reset) {
      page = 0;
      rawRecords.value = [];
      hasMore.value = false;
    }
    const [projectId, buildingId] = context.value;
    if (!projectId || !buildingId) { loading.value = false; return; }
    loading.value = true;
    error.value = false;
    const nextPage = page + 1;
    try {
      const res = await searchBrandPois(projectId, buildingId, {
        pageNo: nextPage,
        pageSize,
        uniqueKey: classifyKey,
        categoryId: category.value?.ID ?? '',
        floor: floor.value?.FLOOR_NAME ?? '',
        activityIds: [],
      });
      if (version !== queryVersion) return;
      if (res?.code !== 0 || !Array.isArray(res.result?.CONTENT)) throw new Error('Invalid brand response');
      const result = res.result;
      rawRecords.value = reset ? result.CONTENT : rawRecords.value.concat(result.CONTENT);
      page = nextPage;
      hasMore.value = result.CONTENT.length > 0 && (result.PAGE_TOTAL != null
        ? page < Number(result.PAGE_TOTAL)
        : result.TOTAL_NUM != null ? records.value.length < Number(result.TOTAL_NUM) : result.CONTENT.length === pageSize);
    } catch {
      if (version === queryVersion) error.value = true;
    } finally {
      if (version === queryVersion) loading.value = false;
    }
  };

  const loadFilters = async () => {
    const version = ++filtersVersion;
    const [projectId, buildingId] = context.value;
    filtersLoading.value = true;
    filtersError.value = false;
    categories.value = [];
    floors.value = [];
    if (!projectId || !buildingId) return;
    try {
      const res = await getHotSelected(projectId, buildingId, classifyKey, { brandList: true });
      if (version !== filtersVersion) return;
      if (res?.code !== 0 || !res.result) throw new Error('Invalid brand filters');
      categories.value = Array.isArray(res.result.RECOMMENDS) ? res.result.RECOMMENDS : [];
      floors.value = Array.isArray(res.result.FLOORS)
        ? [...res.result.FLOORS].sort((a, b) => Number(a.FLOOR_NUMBER) - Number(b.FLOOR_NUMBER)) : [];
    } catch {
      if (version === filtersVersion) filtersError.value = true;
    } finally {
      if (version === filtersVersion) filtersLoading.value = false;
    }
  };

  const selectFilter = (type, value) => {
    if (type === 'category') category.value = value;
    else floor.value = value;
    load(true);
  };
  const selectFilters = selection => {
    const nextCategory = selection.RECOMMENDS || null;
    const nextFloor = selection.FLOORS || null;
    const changed = category.value?.ID !== nextCategory?.ID || (floor.value?.FLOOR_NAME || '') !== (nextFloor?.FLOOR_NAME || '');
    category.value = nextCategory;
    floor.value = nextFloor;
    sort.value = selection.SORTS?.value ?? 1;
    if (changed) load(true);
  };
  watch(context, () => {
    category.value = null;
    floor.value = null;
    loadFilters();
    load(true);
  }, { immediate: true });
  onScopeDispose(() => { queryVersion++; filtersVersion++; });
  return { categories, floors, category, floor, records, filtersLoading, filtersError, loading, error, hasMore, load, loadFilters, selectFilter, selectFilters, sort };
}
