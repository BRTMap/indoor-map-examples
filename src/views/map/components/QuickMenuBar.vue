<template>
  <div
    v-if="menu.visible && menuVisible"
    ref="domRef"
    class="map-quick-menu-bar"
    :class="{ hidden: bottomStore.hideControls }"
  >
    <ul>
      <li v-if="menu.language.visible" class="language-item">
        <button
          type="button"
          :aria-label="locale === 'en' ? '切换为中文 (CN)' : 'Switch to English (EN)'"
          :lang="locale === 'en' ? 'zh' : 'en'"
          @click="changeLanguage"
        >
          <i :class="['brt-icon', locale === 'en' ? 'brt-zhongwen' : 'brt-EN1']" aria-hidden="true"></i>
          <span>{{ locale === "en" ? "CN" : "EN" }}</span>
        </button>
      </li>
      <li v-if="menu.viewMode.visible" @click="changeViewMode">
        <template v-if="currentViewMode === '2D'">
          <i class="brt-icon brt-a-3D1"></i>
          <span>3D</span>
        </template>
        <template v-else>
          <i class="brt-icon brt-a-2D1"></i>
          <span>2D</span>
        </template>
      </li>
      <li v-if="menu.shared.visible" @click="showShared">
        <i class="brt-icon brt-add"></i>
        <span>{{ locale === "en" ? "Shared" : "共享" }}</span>
      </li>
      <template
        v-for="item in menu.children"
        :key="item.key || item.path || item.text"
      >
        <li v-if="isItemVisible(item)" @click="onItemClick(item)">
          <span
            v-if="item.iconType === 'svg'"
            class="svg-icon"
            :style="getIconStyle(item)"
            v-html="item.iconURL"
          ></span>
          <img
            v-else-if="item.iconType === 'src'"
            :src="getIconUrl(item)"
            :style="getIconStyle(item)"
            alt=""
          />
          <i
            v-else
            :class="['brt-icon', getIconUrl(item)]"
            :style="getIconStyle(item)"
          ></i>
          <span>{{
            locale === "en" ? item.textEn || item.text : item.text
          }}</span>
        </li>
      </template>
    </ul>
    <PageError v-if="message && messageIsError">{{ message }}</PageError>
    <div v-else-if="message" class="message">{{ message }}</div>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import Config from "@/config";
import i18n from "@/i18n";
import { navigateToWechatMiniProgram } from '@/modules/share/context';
import { mapReady } from "@/brtmap";
import { bottomStore } from "@/stores/bottomStore";

const props = defineProps({
  visible: {
    type: Boolean,
    default: true,
  },
  language: {
    type: Object,
    default: () => ({ visible: true }),
  },
  viewMode: {
    type: Object,
    default: () => ({ visible: true }),
  },
  shared: {
    type: Object,
    default: () => ({ visible: false }),
  },
  children: {
    type: Array,
    default: () => [],
  },
});

const router = useRouter();
const menuVisible = ref(true);
const currentViewMode = ref("3D");
const message = ref("");
const domRef = ref(null);

let mapInstance = null;
let messageTimer = null;

const locale = computed(() => i18n.global.locale);
const customMenu = computed(
  () => Config.quickMenu || Config["quick-menu"] || {},
);
const menu = computed(() => ({
  visible: true,
  ...props,
  ...customMenu.value,
  language: { ...props.language, ...customMenu.value.language },
  viewMode: { ...props.viewMode, ...customMenu.value.viewMode },
  shared: { ...props.shared, ...customMenu.value.shared },
  children: customMenu.value.children || props.children,
}));

const messageIsError = ref(false);
const showMessage = (content, isError = false) => {
  messageIsError.value = isError;
  window.clearTimeout(messageTimer);
  message.value = content;
  messageTimer = window.setTimeout(() => {
    message.value = "";
  }, 2200);
};

const changeLanguage = () => {
  i18n.global.locale = locale.value === "en" ? "zh" : "en";
};

const syncMapLanguage = () => {
  const language = locale.value === "en" ? "en" : "zh-CN";
  if (mapInstance?.getLanguage?.() !== language) {
    mapInstance?.setLanguage?.(language);
  }
};

watch(locale, syncMapLanguage);

const changeViewMode = () => {
  currentViewMode.value = currentViewMode.value === "3D" ? "2D" : "3D";
  mapInstance?.setViewMode?.(currentViewMode.value);
};

const showShared = () => {
  showMessage(locale.value === "en" ? "Coming soon" : "敬请期待");
};

const isItemVisible = (item) => item?.visible !== false;

const getIconUrl = (item) => {
  const url = item.iconURL || item.icon || "";
  if (url && typeof url === "object") return url.default || url.active || "";
  return url;
};

const getIconStyle = (item) => {
  const styles = {};
  if (item.iconSize) {
    const size =
      typeof item.iconSize === "number" ? `${item.iconSize}px` : item.iconSize;
    if (item.iconType === "icon") styles.fontSize = size;
    else {
      styles.width = size;
      styles.height = size;
    }
  }
  if (item.iconColor) styles.color = item.iconColor;
  return styles;
};

const innerFn = {
  onLanguage: changeLanguage,
  onViewMode: changeViewMode,
  onShared: showShared,
  showShared,
  changeLanguage,
  changeViewMode,
};

const onItemClick = async (item) => {
  if (item.type === "inner") {
    router.push(String(item.path || "").replace(/^~\//, "/"));
  } else if (item.type === "innerFn") {
    innerFn[item.path]?.(item);
  } else if (item.type === "outer") {
    location.href = item.path;
  } else if (window.wx) {
    try {
      await navigateToWechatMiniProgram(item.path);
    } catch (error) {
      showMessage(error?.code === 'WECHAT_MINI_PROGRAM' ? error.message : i18n.global.t('poiShare.failed'), true);
    }
  }
};

mapReady((map) => {
  mapInstance = map;
  syncMapLanguage();
  currentViewMode.value = map.getViewMode?.() || "3D";
});

onUnmounted(() => {
  window.clearTimeout(messageTimer);
});

defineExpose({
  get visible() {
    return menuVisible.value;
  },
  show() {
    menuVisible.value = true;
  },
  hide() {
    menuVisible.value = false;
  },
  setStyles(styles = {}) {
    if (!domRef.value) return;
    Object.entries(styles).forEach(([key, value]) => {
      domRef.value.style[key] = value;
    });
  },
});
</script>

<style scoped lang="less">
.map-quick-menu-bar {
  position: absolute;
  top: var(--map-search-content-top);
  right: 12px;
  z-index: 100;
  transform: translateY(0);
  transition: transform 0.18s ease;

  &.hidden {
    pointer-events: none;
    transform: translateX(56px);
  }

  ul {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: var(--map-control-radius);
    background: var(--map-control-bg);
    box-shadow: var(--map-control-shadow);
  }

  li {
    min-width: 45px;
    min-height: 50px;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 4px 0;
    color: #333333;
    text-align: center;

    &::after {
      content: "";
      position: absolute;
      left: 5px;
      right: 5px;
      bottom: 0;
      border-bottom: 1px solid rgba(153, 153, 153, 0.1);
    }

    &:last-child::after {
      display: none;
    }

    &:not(.language-item):active {
      background: rgba(153, 153, 153, 0.1);
    }

    > .brt-icon,
    > button > .brt-icon {
      font-size: 20px;
    }

    > img {
      max-width: 24px;
      max-height: 24px;
    }

    > span:not(.svg-icon),
    > button > span {
      font-size: 10px;
      font-weight: 500;
      line-height: 14px;
      white-space: nowrap;
    }
  }

  .language-item {
    padding: 0;

    > button {
      display: flex;
      align-self: stretch;
      flex: 1;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 4px 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;

      &:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: -2px;
      }
    }
  }

  .svg-icon {
    display: block;
    width: 20px;
    height: 20px;
    color: currentColor;

    :deep(svg) {
      width: 100%;
      height: 100%;
      fill: currentColor;
    }
  }

  .message {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    max-width: 180px;
    padding: 8px 12px;
    border-radius: var(--map-control-radius);
    background: rgba(0, 0, 0, 0.72);
    color: #ffffff;
    font-size: 12px;
    line-height: 18px;
    white-space: nowrap;
  }
}
</style>
