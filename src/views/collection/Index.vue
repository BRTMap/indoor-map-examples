<template>
  <div class="collection-page">
    <header class="page-header">
      <button type="button" class="icon-button back-button" :aria-label="t({ zh: '返回', en: 'Back' })" @click="router.back()">
        <i class="brt-icon brt-back-b"></i>
      </button>
      <h1>{{ t({ zh: "我的收藏", en: "Collection" }) }}</h1>
      <button v-if="records.length" type="button" class="manage-button" @click="toggleManage">
        {{ editing ? t({ zh: "完成", en: "Finish" }) : t({ zh: "管理", en: "Manage" }) }}
      </button>
    </header>

    <main class="page-body" :class="{ editing }">
      <ul v-if="records.length" class="poi-list">
        <li v-for="poi in records" :key="getPoiId(poi)">
          <button type="button" class="poi-row" @click="handlePoiClick(poi)">
            <span v-if="editing" class="checkbox" :class="{ checked: isSelected(poi) }">
              <i v-if="isSelected(poi)" class="brt-icon brt-xuanze1"></i>
            </span>
            <i v-else class="brt-icon brt-shoucang collection-icon"></i>

            <span class="poi-content">
              <strong>{{ getPoiName(poi) }}</strong>
              <span v-if="getPoiMeta(poi)" class="poi-meta">{{ getPoiMeta(poi) }}</span>
            </span>

          </button>
        </li>
      </ul>
      <div v-else class="state empty-state" role="status">
        {{ t({ zh: "暂无收藏", en: "No favorites yet" }) }}
      </div>
    </main>

    <footer v-if="editing && records.length" class="edit-toolbar">
      <button type="button" class="select-all" @click="selectAll">
        {{ t({ zh: "全选", en: "Select all" }) }}
      </button>
      <button type="button" class="delete-button" @click="requestDelete">
        {{ t({ zh: "删除", en: "Delete" }) }}
      </button>
    </footer>

    <div v-if="confirmVisible" class="confirm-mask" @click.self="confirmVisible = false">
      <div class="confirm-dialog" role="dialog" aria-modal="true">
        <h2>{{ t({ zh: "删除确认", en: "Delete Confirmation" }) }}</h2>
        <p>{{ t({ zh: "您确定删除选中数据吗？", en: "Are you sure you want to delete the selected data?" }) }}</p>
        <div class="confirm-actions">
          <button type="button" @click="confirmVisible = false">
            {{ t({ zh: "取消", en: "Cancel" }) }}
          </button>
          <button type="button" class="danger" @click="confirmDelete">
            {{ t({ zh: "确认", en: "OK" }) }}
          </button>
        </div>
      </div>
    </div>

    <PageError v-if="message && messageIsError">{{ message }}</PageError>
    <transition name="fade">
      <div v-if="message && !messageIsError" class="toast">{{ message }}</div>
    </transition>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { onActivated, ref } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import i18n from "@/i18n";
import { useCollectionStore } from "@/pinia";

const router = useRouter();
const collectionStore = useCollectionStore();
const { records } = storeToRefs(collectionStore);

const editing = ref(false);
const confirmVisible = ref(false);
const selectedIds = ref([]);
const message = ref("");

let messageTimer = null;

const t = (text) => i18n.global.t(text);

const messageIsError = ref(false);
const showMessage = (content, isError = false) => {
  messageIsError.value = isError;
  window.clearTimeout(messageTimer);
  message.value = content;
  messageTimer = window.setTimeout(() => {
    message.value = "";
  }, 2200);
};

const getPoiId = (poi) => poi?.POI_ID || poi?.ID || poi?.poiId || "";

const getPoiName = (poi = {}) => i18n.global.locale === "en"
  ? poi.NAME_EN || poi.EN || poi.NAME || poi.POI_ID
  : poi.NAME || poi.NAME_EN || poi.POI_ID;

const getPoiMeta = (poi = {}) => {
  const category = i18n.global.locale === "en" ? poi.CATEGORY_EN : poi.CATEGORY_NAME;
  return [category, poi.ROOM_NUM, poi.FLOOR_NAME].filter(Boolean).join(" · ");
};

const isSelected = (poi) => selectedIds.value.includes(getPoiId(poi));

const toggleManage = () => {
  editing.value = !editing.value;
  selectedIds.value = [];
};

const toggleSelect = (poi) => {
  const id = getPoiId(poi);
  selectedIds.value = isSelected(poi)
    ? selectedIds.value.filter((item) => item !== id)
    : [...selectedIds.value, id];
};

const handlePoiClick = (poi) => {
  if (editing.value) {
    toggleSelect(poi);
    return;
  }
  router.push({
    path: "/map",
    query: {
      poiId: poi.POI_ID || poi.ID,
      buildingId: poi.BUILDING_ID,
      type: "1",
      t: Date.now(),
    },
  });
};

const selectAll = () => {
  selectedIds.value = records.value.map(getPoiId);
};

const requestDelete = () => {
  if (!selectedIds.value.length) {
    showMessage(t({ zh: "请先选择删除数据", en: "Please select data to delete first" }), true);
    return;
  }
  confirmVisible.value = true;
};

const confirmDelete = () => {
  collectionStore.remove(selectedIds.value);
  selectedIds.value = [];
  confirmVisible.value = false;
  if (!records.value.length) editing.value = false;
  showMessage(t({ zh: "删除成功", en: "Deleted successfully" }));
};

onActivated(() => {
  selectedIds.value = [];
  if (!records.value.length) editing.value = false;
});
</script>

<style lang="less" scoped>
.collection-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f6f7fb;
  color: #232323;
  font-size: 14px;
}

.page-header {
  position: relative;
  height: 45px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  background: #ffffff;
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.04);

  h1 {
    position: absolute;
    left: 64px;
    right: 64px;
    margin: 0;
    font-size: 16px;
    line-height: 22px;
    font-weight: 600;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.icon-button,
.manage-button {
  position: relative;
  z-index: 1;
  height: 45px;
  border: 0;
  background: transparent;
  color: #333333;
}

.icon-button {
  width: 45px;
  flex: 0 0 auto;

  .brt-icon {
    font-size: 17px;
  }
}

.manage-button {
  min-width: 45px;
  margin-left: auto;
  padding: 0 12px;
  color: #666666;
  font-size: 13px;
}

.page-body {
  flex: 1;
  min-height: 0;
  padding: 12px;
  overflow-y: auto;

  &.editing {
    padding-bottom: 100px;
  }
}

.poi-list {
  overflow: hidden;
  border-radius: 8px;
  background: #ffffff;
}

.poi-row {
  position: relative;
  width: 100%;
  min-height: 72px;
  display: flex;
  align-items: center;
  padding: 12px;
  border: 0;
  border-bottom: 1px solid #f2f2f4;
  background: #ffffff;
  color: #232323;
  text-align: left;

  &:active {
    background: #f8f9fb;
  }

  li:last-child & {
    border-bottom: 0;
  }
}

.collection-icon {
  width: 30px;
  flex: 0 0 auto;
  color: #f2cd38;
  font-size: 18px;
}

.checkbox {
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  margin-right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d8dadd;
  border-radius: 50%;
  background: #ffffff;

  &.checked {
    border-color: var(--brt-primary);
    background: var(--brt-primary);
    color: #ffffff;
  }

  .brt-icon {
    font-size: 10px;
  }
}

.poi-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  strong,
  .poi-meta {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 15px;
    line-height: 20px;
    font-weight: 500;
  }
}

.poi-meta {
  color: #666666;
  font-size: 13px;
  line-height: 18px;
}

.state {
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #888888;
  text-align: center;
}

.empty-state {
  flex-direction: column;
  gap: 12px;
  padding-top: 30px;

  .brt-icon {
    color: #d5d7dc;
    font-size: 36px;
  }
}

.edit-toolbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 14px 12px max(20px, env(safe-area-inset-bottom));
  border-top: 1px solid #eeeeee;
  background: #ffffff;

  button {
    height: 45px;
    border-radius: 8px;
    font-size: 15px;
  }
}

.select-all {
  border: 1px solid #cccccc;
  background: #ffffff;
  color: #333333;
}

.delete-button {
  border: 1px solid #ff411c;
  background: #ff411c;
  color: #ffffff;
}

.confirm-mask {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.42);
}

.confirm-dialog {
  width: min(310px, 100%);
  overflow: hidden;
  border-radius: 8px;
  background: #ffffff;
  text-align: center;

  h2 {
    margin: 0;
    padding: 20px 20px 8px;
    font-size: 17px;
    line-height: 23px;
  }

  p {
    margin: 0;
    padding: 0 20px 20px;
    color: #666666;
    font-size: 14px;
    line-height: 20px;
  }
}

.confirm-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-top: 1px solid #eeeeee;

  button {
    height: 48px;
    border: 0;
    background: #ffffff;
    color: #333333;
    font-size: 15px;

    + button {
      border-left: 1px solid #eeeeee;
    }

    &.danger {
      color: #ff411c;
      font-weight: 600;
    }
  }
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 90px;
  z-index: 40;
  max-width: 86vw;
  padding: 9px 14px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.72);
  color: #ffffff;
  font-size: 13px;
  line-height: 19px;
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
