<template>
  <transition name="fade-slide">
    <div v-if="searchVisible" class="route-planning-search fade-slide-bottom" @scroll="onScroll">
      <div v-if="!searchValue" class="history">
        <div class="title">
          <span>{{ t({ zh: "历史记录", en: "History" }) }}</span>
          <button v-if="historyRecords.length" type="button" @click="$emit('clear-history')">
            <i class="brt-icon brt-remove-bold"></i>
            <span>{{ t({ zh: "清空", en: "Clear" }) }}</span>
          </button>
        </div>
        <button
          v-for="item in historyRecords"
          :key="getPoiId(item)"
          type="button"
          class="poi"
          @click="$emit('select', item)"
        >
          <span class="poi-content">
            <span class="logo">
              <img v-if="item.LOGO || item.ICON" :src="item.LOGO || item.ICON" alt="" />
              <i v-else class="brt-icon brt-sousuo1"></i>
            </span>
            <span class="info">
              <strong>{{ getPoiName(item) }}</strong>
              <small>{{ getPoiDesc(item) }}</small>
            </span>
          </span>
        </button>
      </div>

      <div v-else class="result">
        <button
          v-for="poi in records"
          :key="getPoiId(poi)"
          type="button"
          class="poi"
          @click="$emit('select', poi)"
        >
          <span class="poi-content">
            <span class="logo">
              <img v-if="poi.LOGO || poi.ICON" :src="poi.LOGO || poi.ICON" alt="" />
              <i v-else class="brt-icon brt-sousuo1"></i>
            </span>
            <span class="info">
              <strong>{{ getPoiName(poi) }}</strong>
              <small>{{ getPoiDesc(poi) }}</small>
              <span v-if="getRelatedWords(poi).length" class="tags">
                <span v-for="text in getRelatedWords(poi)" :key="text">{{ text }}</span>
              </span>
            </span>
          </span>
        </button>
        <div v-if="canLoadMore || loadMoreText" class="empty">{{ canLoadMore ? t({ zh: "上拉加载更多", en: "Scroll to load more" }) : loadMoreText }}</div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed } from "vue";
import i18n from "@/i18n";

const props = defineProps({
  canLoadMore: Boolean,
  getPoiId: {
    type: Function,
    required: true,
  },
  historyRecords: {
    type: Array,
    default: () => [],
  },
  loadMoreText: String,
  records: {
    type: Array,
    default: () => [],
  },
  searchValue: String,
  searchVisible: Boolean,
  t: {
    type: Function,
    required: true,
  },
});

const emit = defineEmits(["clear-history", "load-more", "select"]);

const locale = computed(() => i18n.global.locale);
const getPoiName = (poi) => locale.value === "en" ? poi.NAME_EN || poi.EN || poi.NAME : poi.NAME;
const getPoiDesc = (poi) => {
  const values = locale.value === "en"
    ? [poi.TOP_REGION_EN, poi.REGION_EN, poi.ROOM_NUM, poi.FLOOR_NAME]
    : [poi.TOP_REGION_NAME, poi.REGION_NAME, poi.ROOM_NUM, poi.FLOOR_NAME];
  return values.filter(Boolean).join(" · ");
};
const getRelatedWords = (poi) => {
  if (poi.CATEGORY_ID !== "160120" || !props.searchValue) return [];
  const values = locale.value === "en"
    ? [poi.RELATED_WORDS_EN, poi.RELATED_WORDS]
    : [poi.RELATED_WORDS, poi.RELATED_WORDS_EN];
  return values
    .filter(Boolean)
    .flatMap((item) => item.split(","))
    .map((item) => item.trim())
    .filter((item) => item && item.includes(props.searchValue))
    .slice(0, 6);
};

const onScroll = (event) => {
  const el = event.currentTarget;
  if (el.scrollHeight - el.scrollTop <= el.clientHeight + 10) emit("load-more");
};
</script>

<style scoped lang="less">
.route-planning-search { position: absolute; inset: 0; z-index: 25; padding: 160px 13px 24px; overflow-y: auto; background: #f4f5f9; pointer-events: auto; }
.route-planning-search .history, .route-planning-search .result { border-radius: var(--brt-card-radius); background: #ffffff; }
.route-planning-search .title { height: 45px; display: flex; align-items: center; padding: 0 12px; color: #333333; font-size: 13px; > button { margin-left: auto; display: inline-flex; align-items: center; gap: 4px; border: 0; background: transparent; color: #666666; } }
.route-planning-search .poi { width: calc(100% - 24px); min-height: 88px; display: flex; align-items: center; margin: 0 12px; padding: 12px 0; border: 0; border-bottom: 1px solid rgba(153, 153, 153, 0.1); background: transparent; text-align: left; }
.route-planning-search .poi-content { width: 100%; display: flex; align-items: center;
  .logo { width: 58px; height: 58px; flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; margin-right: 10px; color: #999999; img { max-width: 90%; max-height: 90%; object-fit: contain; } > i { font-size: 20px; } }
  .info { flex: 1; min-width: 0; strong, small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } strong { color: #000000; font-size: 15px; line-height: 22px; font-weight: 600; } small { margin-top: 4px; color: #666666; font-size: 12px; line-height: 18px; }
    .tags { display: flex; gap: 6px; margin-top: 8px; overflow-x: auto; overflow-y: hidden; > span { flex: 0 0 auto; max-width: 120px; padding: 4px 6px; border-radius: 4px; background: rgba(var(--brt-primary-rgb), 0.1); color: #4a4a4a; font-size: 11px; line-height: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } }
  }
}
.route-planning-search .load-more, .route-planning-search .empty { width: 100%; min-height: 52px; display: flex; align-items: center; justify-content: center; border: 0; background: transparent; color: #999999; font-size: 13px; }
.fade-slide-enter-active, .fade-slide-leave-active { transition: transform 0.2s ease; }
.fade-slide-bottom.fade-slide-enter-from, .fade-slide-bottom.fade-slide-leave-to { transform: translateY(100%); }
</style>
