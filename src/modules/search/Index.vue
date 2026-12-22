<template>
  <div class="brtcc-map-search" :class="{ 'results-open': bodyVisible, 'initial-open': bodyVisible && !hasKeyword }">
    <div class="input-box" :class="{ hidden: bottomStore.hideControls, recording: !mode && startRecord }" v-show="visible || bodyVisible">
      <form v-if="mode" class="search-input" @submit.prevent="submit">
        <button type="button" class="back" :class="{ visible: showPageBack || bodyVisible || searchValue }" @click="onBack">
          <i class="brt-icon brt-back-b"></i>
        </button>
        <div class="input-field">
          <i class="brt-icon brt-sousuo1 search-icon"></i>
          <input
            v-model.trim="searchValue"
            type="search"
            :placeholder="placeholder"
            @focus="showBody"
            @input="onInput"
          />
        </div>
        <button v-if="searchValue" type="button" class="clear" @click="clearSearch">
          <i class="brt-icon brt-guanbi"></i>
        </button>
        <button type="button" class="voice" @click="openVoice">
          <i class="brt-icon brt-yuyin"></i>
        </button>
        <button v-if="bodyVisible && hasKeyword" type="submit" class="submit">{{ i18n.global.t("map.search") }}</button>
      </form>

      <div
        v-else
        class="voice-input"
        ref="input"
        @click.stop="openRecord">
        <div class="voice">
          <i class="brt-icon brt-yuyin"></i>
        </div>
        <div class="text">
          {{
            i18n.global.locale === "zh"
              ? !startRecord
                ? "点击开始说话"
                : "正在听您说话"
              : !startRecord
                ? "Tap To Search"
                : "Listening"
          }}
        </div>
        <div
          class="clear"
          @click.stop="closeVoiceInput">
          <i class="brt-icon brt-guanbi"></i>
        </div>
      </div>
    </div>

    <div
      class="voice-mask"
      v-if="!mode && startRecord"
      @click.stop="closeRecord"></div>
    <div
      class="voice-tips"
      v-if="!mode && startRecord"
      @click.stop="closeRecord">
      <div>{{ i18n.global.locale === "zh" ? "您说,我在听" : "Please Speak, I'm Listening" }}</div>
      <div class="subTips">
        {{
          i18n.global.locale === "zh"
            ? "请您尽量在语音输入中咬字清晰"
            : "Please Try To Enunciate Clearly When Using Voice Input"
        }}
      </div>
      <div class="subTips">
        {{ i18n.global.locale === "zh" ? "再次点击屏幕任何位置，完成语音搜索" : "Tap Anywhere Again To Finish Voice Search" }}
      </div>
    </div>

    <PageError v-if="voiceError === 1">
      {{
        i18n.global.locale === "zh"
          ? "对不起,我没听清,请重新点击语音按钮再说一次"
          : `Sorry, I Didn't Hear You. Please Try Again.`
      }}
    </PageError>

    <PageError v-else-if="voiceError">
      {{
        i18n.global.locale === "zh"
          ? "语音权限校验失败,请检查是否授权麦克风权限"
          : `Voice Permission Failed. Please Check Your Microphone Authorization.`
      }}
    </PageError>

    <Teleport to="body">
      <div
        class="settingMask"
        v-if="settingDialogVisible">
        <div
          class="settingDialog"
          @click.stop>
          <div class="settingTitle">
            {{ i18n.global.locale === "zh" ? "麦克风权限未开启" : "Microphone Permission Required" }}
          </div>
          <div class="settingContent">
            {{
              i18n.global.locale === "zh"
                ? "需要在系统设置中手动开启麦克风权限"
                : "Please enable microphone access in system settings."
            }}
          </div>
          <div class="settingActions">
            <button
              type="button"
              class="settingCancel"
              @click="closeSettingDialog">
              {{ i18n.global.locale === "zh" ? "取消" : "Cancel" }}
            </button>
            <button
              type="button"
              class="settingConfirm"
              @click="openMicrophoneSetting">
              {{ i18n.global.locale === "zh" ? "确认" : "Confirm" }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <transition name="fade-scale">
      <div v-if="bodyVisible" class="mask"></div>
    </transition>

    <transition name="fade-slide">
      <div v-show="bodyVisible" class="body fade-slide-bottom">
        <div class="search-panel">
          <div class="content">
            <div v-if="!hasKeyword" class="initial">
              <section v-if="recommendLoading || recommendError || recommendations.length" class="recommend-card" :aria-busy="recommendLoading">
                <div v-if="recommendLoading" class="initial-state">{{ i18n.global.t('home.loading') }}</div>
                <PageError v-else-if="bodyVisible && recommendError">{{ i18n.global.t('map.recommendError') }}</PageError>
                <div v-else class="recommend-grid">
                  <button v-for="item in recommendations" :key="item.ID" type="button" @click="selectRecommendation(item)">
                    <img v-if="item.IMAGE_URL" :src="item.IMAGE_URL" alt="" />
                    <span>{{ getCategoryName(item) }}</span>
                  </button>
                </div>
              </section>
              <button type="button" class="collection-link" @click="router.push('/collection')">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 5a2 2 0 0 1 2-2h6l2 3h8a2 2 0 0 1 2 2v12H2z"/><path fill="white" d="m12 8 1.5 3 3.5.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4L7 11.5l3.5-.5z"/></svg>
                <span>{{ i18n.global.t('map.collection') }}</span>
                <i class="brt-icon brt-back-b" aria-hidden="true"></i>
              </button>
              <section v-if="historyRecords.length" class="history-card">
                <div class="initial-head">
                  <h3>{{ i18n.global.t('map.history') }}</h3>
                  <button v-if="historyRecords.length" type="button" @click="clearHistory">{{ i18n.global.t('map.clearHistory') }}</button>
                </div>
                <PoiRow v-for="item in historyRecords" :key="getPoiId(item)" :poi="item" :name="getPoiName(item)" :category="getCategoryName(item)" :end-label="i18n.global.t('map.setEnd')" @select="selectHistory(item)" @end="setDestination(item)" />
              </section>
            </div>

            <div v-else class="common-result" @scroll="onScroll">
              <div v-if="records.length" class="result-card">
                <PoiRow v-for="poi in records" :key="getPoiId(poi)" :poi="poi" :name="getPoiName(poi)" :category="getCategoryName(poi)" :end-label="i18n.global.t('map.setEnd')" @select="selectPoi(poi)" @end="setDestination(poi)" />
              </div>
              <PageError v-if="bodyVisible && loadMoreStatus === 'error'">{{ loadMoreText }}</PageError>
              <LoadMore v-else-if="loadMoreStatus !== 'error'" :status="loadMoreStatus" :text="loadMoreText" />
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, nextTick, onUnmounted, ref, Teleport, watch } from "vue";
import { useRouter } from "vue-router";
import PoiRow from "./PoiRow.vue";
import i18n from "@/i18n";
import { extractDestinations, searchMapPois, searchHotPois, getHotSelected } from "@/api";
import { useAppStore } from "@/pinia";
import { $map, mapReady } from "@/brtmap";
import { bottomStore } from "@/stores/bottomStore";
import components from "@/components";
import LoadMore from "@/components/load-more/Index.vue";

const props = defineProps({
  showPageBack: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(["back", "change", "body-visible"]);

const appStore = useAppStore();
const router = useRouter();
const recommendations = ref([]);
const recommendLoading = ref(false);
const recommendError = ref(false);
const showPageBack = computed(() => props.showPageBack);
const visible = ref(true);
const bodyVisible = ref(false);
const searchValue = ref("");
const records = ref([]);
const loading = ref(false);
const searchError = ref(false);
const total = ref(0);
const pageIndex = ref(0);
const pageTotal = ref(0);
const routeParams = ref({});
const historyRecords = ref([]);
const pageSize = 20;
const historyKey = `map-search-historys:${appStore.projectId}`;
const locale = computed(() => i18n.global.locale);
const isHotSearch = computed(() => routeParams.value.categoryId != null && routeParams.value.uniqueKey != null);
const hasKeyword = computed(() => Boolean(searchValue.value) || isHotSearch.value);
const placeholder = computed(() => i18n.global.t('home.searchPlaceholder'));
const loadMoreStatus = computed(() => {
  if (loading.value) return "loading";
  if (searchError.value) return "error";
  if (!hasKeyword.value) return "no-keyword";
  if (!records.value.length) return "no-data";
  if (records.value.length >= total.value) return "no-more";
  return "more";
});
const loadMoreText = computed(() => {
  const content = locale.value === "en"
    ? {
        "no-keyword": "Enter keywords to search",
        "no-more": "No more",
        "more": "Load more",
        "loading": "",
        "error": i18n.global.t('map.searchFailed'),
      }
    : {
        "no-keyword": "请输入关键词搜索",
        "no-more": "没有更多了",
        "more": "加载更多",
        "loading": "",
        "error": i18n.global.t('map.searchFailed'),
      };
  return content[loadMoreStatus.value];
});

let timer = null;
let requestId = 0;
let routeSearchText = "";
let activeSearchDetailSource = "";
let skipSearchDetailRestore = false;

const getPoiName = (poi) => locale.value === "en" ? poi.NAME_EN || poi.EN || poi.NAME : poi.NAME;
const getPoiId = (poi) => poi?.POI_ID || poi?.ID || `${poi?.NAME}-${poi?.FLOOR_ID}`;

const getCategoryName = (poi) => locale.value === "en" ? poi.CATEGORY_EN || poi.CATEGORY_NAME : poi.CATEGORY_NAME;

watch(() => [appStore.projectId, appStore.project?.building?.id], async ([projectId, buildingId], _, onCleanup) => {
  let stale = false;
  onCleanup(() => { stale = true; });
  recommendations.value = [];
  recommendError.value = false;
  recommendLoading.value = true;
  if (!projectId || !buildingId) return;
  try {
    const res = await getHotSelected(projectId, buildingId, '4');
    if (stale) return;
    if (res?.code !== 0 || !Array.isArray(res.result?.RECOMMENDS)) throw new Error('Recommendations request failed');
    recommendations.value = res.result.RECOMMENDS;
  } catch {
    if (!stale) recommendError.value = true;
  } finally {
    if (!stale) recommendLoading.value = false;
  }
}, { immediate: true });

const selectRecommendation = (item) => {
  routeParams.value = { categoryId: item.ID, uniqueKey: 4 };
  routeSearchText = '';
  searchValue.value = getCategoryName(item);
  showBody();
  query(true);
};

const setDestination = (poi) => {
  addHistory(poi);
  components.show('map-route-planning', { endPoi: poi, autoLocateStart: true });
};

const loadHistory = () => {
  try {
    historyRecords.value = JSON.parse(window.localStorage.getItem(historyKey) || "[]");
  } catch {
    historyRecords.value = [];
  }
};

const saveHistory = () => {
  window.localStorage.setItem(historyKey, JSON.stringify(historyRecords.value));
};

const addHistory = (poi) => {
  const id = getPoiId(poi);
  if (!id) return;
  const item = JSON.parse(JSON.stringify(poi));
  delete item.DISTANCE;
  historyRecords.value = [item, ...historyRecords.value.filter((record) => getPoiId(record) !== id)].slice(0, 10);
  saveHistory();
};

const clearHistory = () => {
  historyRecords.value = [];
  saveHistory();
};

const selectHistory = (poi) => {
  routeParams.value = {};
  searchValue.value = getPoiName(poi);
  selectPoi(poi, "history");
};

const resetResult = () => {
  requestId += 1;
  window.clearTimeout(timer);
  loading.value = false;
  searchError.value = false;
  records.value = [];
  total.value = 0;
  pageIndex.value = 0;
  pageTotal.value = 0;
};

const getQueryParams = () => {
  if (isHotSearch.value) {
    const { uniqueKey } = routeParams.value;
    return {
      uniqueKey: /^\d+$/.test(uniqueKey) ? Number(uniqueKey) : uniqueKey,
      categoryId: Number(routeParams.value.categoryId),
      pageNo: pageIndex.value + 1,
      pageSize,
    };
  }
  const params = {
    allowNameEmpty: false,
    category3Ids: [],
    key: searchValue.value,
    pageNo: pageIndex.value,
    pageSize,
  };
  if (routeParams.value.regionName) params.topRegionName = routeParams.value.regionName;
  return params;
};

const query = async (isClear = false) => {
  window.clearTimeout(timer);
  if (isClear) resetResult();
  if (!hasKeyword.value || !appStore.projectId) return;
  if (isHotSearch.value && !appStore.project?.building?.id) return;

  const id = ++requestId;
  const hotSearch = isHotSearch.value;
  const params = getQueryParams();
  searchError.value = false;
  loading.value = true;
  timer = window.setTimeout(async () => {
    try {
      const res = hotSearch
        ? await searchHotPois(appStore.projectId, appStore.project.building.id, params)
        : await searchMapPois(appStore.projectId, params);
      if (requestId !== id) return;
      if (res?.code !== 0) throw new Error('Search request failed');

      const result = res?.result || {};
      const content = (hotSearch ? result.CONTENT : result.content) || [];
      total.value = (hotSearch ? result.TOTAL_NUM : result.elemTotal) || 0;
      pageTotal.value = (hotSearch ? result.PAGE_TOTAL : result.pageTotal) || 0;
      records.value = pageIndex.value === 0 ? content : records.value.concat(content);

    } catch {
      if (requestId === id) searchError.value = true;
    } finally {
      if (requestId === id) loading.value = false;
    }
  }, 200);
};

const showBody = () => {
  components.hide(["map-poi-detail", "map-poi-intro"]);
  bodyVisible.value = true;
};

const clearSearch = () => {
  routeParams.value = {};
  routeSearchText = "";
  if (activeSearchDetailSource) {
    skipSearchDetailRestore = true;
    components.hide("map-poi-detail");
    activeSearchDetailSource = "";
    searchValue.value = "";
    resetResult();
    return;
  }
  searchValue.value = "";
  resetResult();
};

const submit = () => {
  routeParams.value = {};
  routeSearchText = "";
  showBody();
  query(true);
};

const onInput = () => {
  routeParams.value = {};
  routeSearchText = "";
  components.hide(["map-poi-detail", "map-poi-intro"]);
  bodyVisible.value = true;
  if (!searchValue.value) {
    resetResult();
    return;
  }
  query(true);
};

const onScroll = (event) => {
  const el = event.target;
  if (loading.value || pageIndex.value + 1 >= pageTotal.value) return;
  if (el.scrollHeight - el.scrollTop <= el.clientHeight + 10) {
    pageIndex.value += 1;
    query();
  }
};

const getPoiLngLat = (poi, map) => {
  const x = Number(poi.LABEL_X);
  const y = Number(poi.LABEL_Y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return map?.mercatorToLngLat?.(x, y);
};

const restoreSearchResult = (event) => {
  activeSearchDetailSource = "";
  if (skipSearchDetailRestore) {
    skipSearchDetailRestore = false;
    return;
  }
  if (event?.detail?.source === "history") {
    searchValue.value = "";
    resetResult();
    showBody();
    return;
  }

  if (!hasKeyword.value) return;
  showBody();
};

const selectPoi = (poi, source = "result") => {
  bodyVisible.value = false;
  addHistory(poi);
  emit("change", poi);

  mapReady((map) => {
    const lngLat = getPoiLngLat(poi, map);
    if (!lngLat) return;
    activeSearchDetailSource = source;
    components.show("map-poi-detail", { ...poi, LNG: lngLat.lng, LAT: lngLat.lat, isDetail: true, fromSearch: true, searchSource: source });
  });
};

const onBack = () => {
  if (bodyVisible.value && hasKeyword.value) {
    clearSearch();
    return;
  }
  if (bodyVisible.value || !mode.value) {
    closeVoiceInput();
    bodyVisible.value = false;
    return;
  }
  if (activeSearchDetailSource) {
    components.hide("map-poi-detail");
    return;
  }
  emit("back");
};

watch(bodyVisible, (value) => {
  window.dispatchEvent(new CustomEvent("map-search.visible", { detail: value }));
  if (value) $map?.setVisibilityMode?.("always");
  else {
    $map?.setVisibilityMode?.("auto");
  }
  emit("body-visible", value);
});



let stream = null;
const mode = ref(1);
let input = ref(null);
const startRecord = ref(false);
const voiceError = ref(0);
const settingDialogVisible = ref(false);
let mediaRecorder = null;
let audioChunks = [];
let recordingMimeType = "";
let isRecordStarting = false;
let shouldUploadAudio = false;
let appMicrophoneAuthRequested = false;
let appMicrophoneAuthRejected = false;
let wechatMiniProgramMicrophoneRejected = false;
const androidWechatRecordRetryDelays = [0, 300, 800, 1500, 2500];
const getUserMediaTimeout = 5000;

const isApp = () => !!window.zs;
const isAndroid = () => /Android/i.test(navigator.userAgent);
const isWechat = () => !!window.wx;
const isWechatMiniProgram = () =>
  ["miniprogram", "miniProgram"].some((key) => window.navigator.userAgent?.includes(key)) ||
  window.__wxjs_environment === "miniprogram";
const isAndroidWechat = () => isAndroid() && isWechat();
const shouldUseAndroidRecordFallback = () => isAndroidWechat() || isWechatMiniProgram();
const sleep = (delay) => new Promise((resolve) => setTimeout(resolve, delay));

const resetInputClass = (inputRef) => {
  if (inputRef?.classList) {
    inputRef.classList.remove("input-breathing-wrapper");
  }
};

const forceTouchPaint = () => {
  const inputEl = input.value;
  if (!inputEl) return;

  inputEl.style.webkitTransform = "translateZ(0)";
  void inputEl.offsetHeight;
  requestAnimationFrame(() => {
    inputEl.style.webkitTransform = "";
  });
};

const hasBrowserRecorderSupport = () => !!navigator.mediaDevices?.getUserMedia && !!window.MediaRecorder;

const markWechatMiniProgramMicrophoneRejected = (reason, detail) => {
  if (!isWechatMiniProgram()) {
    return false;
  }

  wechatMiniProgramMicrophoneRejected = true;
  logVoiceStep("标记微信小程序麦克风不可用", {
    reason,
    wechatMiniProgramMicrophoneRejected,
    ...detail,
  });
  return true;
};

const markMicrophoneAuthRejected = (reason, detail) => {
  appMicrophoneAuthRejected = true;
  markWechatMiniProgramMicrophoneRejected(reason, detail);
  logVoiceStep("标记麦克风授权失败", {
    reason,
    appMicrophoneAuthRejected,
    wechatMiniProgramMicrophoneRejected,
    ...detail,
  });
};

const isGetUserMediaAuthFailure = (err) => {
  const errorText = [err?.name, err?.message, err?.errMsg, err?.code, String(err || "")].filter(Boolean).join(" ").toLowerCase();
  const isAuthFailure =
    ["NotAllowedError", "PermissionDeniedError", "GetUserMediaTimeoutError"].includes(err?.name) ||
    err?.code === 1 ||
    /permission|not\s*allowed|denied|deny|auth|authorize|unauthorized|拒绝|不允许|权限|未授权/.test(errorText);

  logVoiceStep("判断系统麦克风授权失败类型", {
    errorName: err?.name,
    errorMessage: err?.message,
    errorErrMsg: err?.errMsg,
    errorCode: err?.code,
    errorText,
    isAuthFailure,
  });
  return isAuthFailure;
};

const getAppMicrophoneAuthResult = (res) => {
  if (typeof res === "string") {
    try {
      return getAppMicrophoneAuthResult(JSON.parse(res));
    } catch {
      return res === "true" || res === "1";
    }
  }

  if (res && typeof res === "object") {
    if (res.code !== undefined) {
      return res.code === 0 || res.code === "0";
    }

    return ["granted", "auth", "hasPermission", "permission", "result", "success"].some((key) =>
      getAppMicrophoneAuthResult(res[key]),
    );
  }

  return res === true || res === 1;
};
const logVoiceStep = (step, detail) => {
  if (detail === undefined) {
    //	console.log(`[VoiceInput] ${step}`);
    return;
  }

  // console.log(`[VoiceInput] ${step}`, detail);
};
const requestHostMicrophoneAuth = () => {
  if (!isApp() || appMicrophoneAuthRequested || appMicrophoneAuthRejected) {
    return false;
  }

  try {
    if (window.zs?.call) {
      appMicrophoneAuthRequested = true;
      window.zs.call(
        JSON.stringify({
          action: "authMicrophone",
          callback: "resetRecord",
        }),
      );
      return true;
    }
  } catch (err) {
    appMicrophoneAuthRequested = false;
    console.warn("Microphone host auth bridge failed", err);
  }

  return false;
};

const showVoiceError = (type) => {
  voiceError.value = type;
  setTimeout(() => {
    voiceError.value = 0;
  }, 3000);
};

const getSupportedAudioMimeType = () => {
  if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return "";

  const mimeTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/mpeg", "audio/wav"];

  return mimeTypes.find((mimeType) => MediaRecorder.isTypeSupported(mimeType)) || "";
};

const stopStream = () => {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
};

const getAudioConstraintsList = () => {
  if (shouldUseAndroidRecordFallback()) {
    return [{ audio: true }];
  }

  return [
    {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    },
    { audio: true },
  ];
};
const getUserMediaWithTimeout = (constraints) => {
  logVoiceStep("调用系统麦克风授权：开始", { constraints });

  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;

      settled = true;
      const error = new Error("getUserMedia permission timeout");
      error.name = "GetUserMediaTimeoutError";
      logVoiceStep("调用系统麦克风授权：超时未返回", {
        timeout: getUserMediaTimeout,
        constraints,
      });
      reject(error);
    }, getUserMediaTimeout);

    navigator.mediaDevices
      .getUserMedia(constraints)
      .then((nextStream) => {
        if (settled) {
          nextStream?.getTracks?.().forEach((track) => track.stop());
          return;
        }

        settled = true;
        clearTimeout(timer);
        logVoiceStep("调用系统麦克风授权：成功返回", {
          active: nextStream?.active,
          trackCount: nextStream?.getTracks?.().length,
        });
        resolve(nextStream);
      })
      .catch((err) => {
        if (settled) return;

        settled = true;
        clearTimeout(timer);
        logVoiceStep("调用系统麦克风授权：失败返回", {
          errorName: err?.name,
          errorMessage: err?.message,
          errorErrMsg: err?.errMsg,
          errorCode: err?.code,
        });
        reject(err);
      });
  });
};
const getMicrophoneStream = async () => {
  logVoiceStep("获取麦克风音频流：开始");
  let lastError = null;

  for (const constraints of getAudioConstraintsList()) {
    try {
      logVoiceStep("获取麦克风音频流：尝试约束", constraints);
      const nextStream = await getUserMediaWithTimeout(constraints);
      appMicrophoneAuthRejected = false;
      logVoiceStep("获取麦克风音频流：成功", {
        active: nextStream?.active,
        trackCount: nextStream?.getTracks?.().length,
      });
      return nextStream;
    } catch (err) {
      lastError = err;
      const isAuthFailure = isGetUserMediaAuthFailure(err);
      if (isWechatMiniProgram() || isAuthFailure) {
        markMicrophoneAuthRejected("获取麦克风音频流失败", {
          errorName: err?.name,
          errorMessage: err?.message,
          errorErrMsg: err?.errMsg,
          errorCode: err?.code,
          isAuthFailure,
        });
        showVoiceError(2);
      }
      logVoiceStep("获取麦克风音频流：当前约束失败", {
        constraints,
        errorName: err?.name,
        errorMessage: err?.message,
      });
      if (isWechatMiniProgram() || isAuthFailure) {
        throw err;
      }
    }
  }

  logVoiceStep("获取麦克风音频流：全部约束失败", {
    errorName: lastError?.name,
    errorMessage: lastError?.message,
  });
  throw lastError;
};

const resetRecordState = () => {
  resetInputClass(input.value);
  startRecord.value = false;
  isRecordStarting = false;
  mediaRecorder = null;
  audioChunks = [];
  recordingMimeType = "";
};

const prepareRecorder = async () => {
  if (!hasBrowserRecorderSupport()) {
    markWechatMiniProgramMicrophoneRejected();
    showVoiceError(2);
    requestHostMicrophoneAuth();
    return false;
  }

  if (stream?.active) {
    return true;
  }

  const retryDelays = shouldUseAndroidRecordFallback() ? androidWechatRecordRetryDelays : [0];
  let lastError = null;

  for (const delay of retryDelays) {
    if (delay) await sleep(delay);

    try {
      stream = await getMicrophoneStream();
      return true;
    } catch (err) {
      lastError = err;
      stopStream();
      if (appMicrophoneAuthRejected || (isWechatMiniProgram() && wechatMiniProgramMicrophoneRejected)) {
        logVoiceStep("准备录音器：授权失败后停止重试", {
          appMicrophoneAuthRejected,
          wechatMiniProgramMicrophoneRejected,
        });
        break;
      }
    }
  }

  console.error("Microphone permission failed", lastError);
  stopStream();
  markWechatMiniProgramMicrophoneRejected();
  showVoiceError(2);
  requestHostMicrophoneAuth();
  return false;
};

const createMediaRecorder = () => {
  recordingMimeType = getSupportedAudioMimeType();
  mediaRecorder = recordingMimeType
    ? new window.MediaRecorder(stream, { mimeType: recordingMimeType })
    : new window.MediaRecorder(stream);
};

const resetRecordFromApp = async (res) => {
  const hasPermission = getAppMicrophoneAuthResult(res);
  appMicrophoneAuthRequested = false;

  if (!hasPermission) {
    appMicrophoneAuthRejected = true;
    stopStream();
    resetRecordState();
    mode.value = 1;
    showVoiceError(2);
    return;
  }

  appMicrophoneAuthRejected = false;

  try {
    if (!hasBrowserRecorderSupport()) {
      showVoiceError(2);
      return;
    }

    if (!stream?.active) {
      stream = await getMicrophoneStream();
    }

    createMediaRecorder();
    voiceError.value = 0;
  } catch (err) {
    console.error("Reset app microphone recorder failed", err);
    stopStream();
    mediaRecorder = null;
    showVoiceError(2);
  }
};

window.resetRecord = resetRecordFromApp;

const openVoice = async (event) => {
  event.stopPropagation();
  if (isWechatMiniProgram() && wechatMiniProgramMicrophoneRejected) {
    releaseMicrophone();
    showVoiceError(2);
    return;
  }

  if (openSettingDialogIfNeeded()) {
    return;
  }

  if (isWechatMiniProgram()) {
    const canRecord = await prepareRecorder();
    if (!canRecord) {
      markWechatMiniProgramMicrophoneRejected();
      releaseMicrophone();
      showVoiceError(2);
      return;
    }
  }

  startRecord.value = false;
  showBody();
  mode.value = 0;

  if (!isWechatMiniProgram()) {
    await prepareRecorder();
  }
};

const startRecording = async () => {
  const canRecord = await prepareRecorder();
  if (!canRecord) {
    resetRecordState();
    mode.value = 1;
    return;
  }
  if (!isRecordStarting) {
    stopStream();
    resetRecordState();
    return;
  }

  try {
    audioChunks = [];
    createMediaRecorder();
    voiceError.value = 0;
    shouldUploadAudio = true;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data?.size) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const shouldPost = shouldUploadAudio;
      shouldUploadAudio = false;
      const blob = new Blob(audioChunks, { type: recordingMimeType || "audio/webm" });
      stopStream();
      resetRecordState();

      if (!shouldPost) return;

      if (blob.size) {
        let formData = new FormData();
        formData.append("file", blob);
        postVoice(formData);
      } else {
        showVoiceError(1);
      }
    };

    mediaRecorder.start();
  } catch (err) {
    console.error("Start recording failed", err);
    markWechatMiniProgramMicrophoneRejected();
    shouldUploadAudio = false;
    stopStream();
    resetRecordState();
    mode.value = 1;
    showVoiceError(2);
    requestHostMicrophoneAuth();
  }
};

const stopRecording = async () => {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    return;
  }

  shouldUploadAudio = false;
  stopStream();
  resetRecordState();
};

const releaseMicrophone = () => {
  shouldUploadAudio = false;
  isRecordStarting = false;
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
  } else {
    stopStream();
    resetRecordState();
  }
  mode.value = 1;
};

const openSettingDialogIfNeeded = () => {
  if (!isApp() || !appMicrophoneAuthRejected) {
    return false;
  }

  releaseMicrophone();
  mode.value = 1;
  voiceError.value = 0;
  settingDialogVisible.value = true;
  return true;
};

const closeSettingDialog = () => {
  settingDialogVisible.value = false;
  releaseMicrophone();
  mode.value = 1;
};

const openMicrophoneSetting = () => {
  try {
    window?.zs?.call(JSON.stringify({ action: "openSetting" }));
    appMicrophoneAuthRejected = false;
  } catch (err) {
    console.warn("Open app setting failed", err);
  }

  closeSettingDialog();
};

onUnmounted(() => {
  releaseMicrophone();
});

const waitPaint = () => new Promise((resolve) => requestAnimationFrame(resolve));
const openRecord = async () => {
  if (startRecord.value || isRecordStarting) return;

  isRecordStarting = true;
  startRecord.value = true;
  input.value?.classList.add("input-breathing-wrapper");
  forceTouchPaint();
  await nextTick();
  await waitPaint();
  startRecording();
};

const closeRecord = () => {
  isRecordStarting = false;
  startRecord.value = false;
  resetInputClass(input.value);
  mode.value = 1;
  stopRecording();
};

const closeVoiceInput = () => {
  releaseMicrophone();
};

const postVoice = (formData) => {
  for (let [key, value] of formData.entries()) {
    console.log(key, value);
  }
  extractDestinations(appStore.projectId, formData)
    .then((res) => {
      if (res?.code === 0) {
        searchValue.value = res.result;
        onInput();
      } else {
        voiceError.value = 1;
        setTimeout(() => {
          voiceError.value = 0;
        }, 3000);
      }
    })
    .catch(() => {
      showVoiceError(1);
    });
};

loadHistory();
window.addEventListener("map-poi-detail.close-from-search", restoreSearchResult);

onUnmounted(() => {
  window.clearTimeout(timer);
  window.removeEventListener("map-poi-detail.close-from-search", restoreSearchResult);
});

defineExpose({
  get visible() {
    return visible.value;
  },
  show() {
    visible.value = true;
  },
  hide() {
    visible.value = false;
    bodyVisible.value = false;
    mode.value = 1;
    searchValue.value = "";
    resetResult();
  },
  suspend() {
    visible.value = false;
    bodyVisible.value = false;
    mode.value = 1;
  },
  reset() {
    visible.value = true;
    bodyVisible.value = false;
    mode.value = 1;
    searchValue.value = "";
    routeParams.value = {};
    routeSearchText = "";
    activeSearchDetailSource = "";
    skipSearchDetailRestore = false;
    requestId += 1;
    loading.value = false;
    window.clearTimeout(timer);
    resetResult();
  },
  bodyShow() {
    bodyVisible.value = true;
  },
  bodyHide() {
    bodyVisible.value = false;
  },
  query(options = {}) {
    const previousParams = routeParams.value;
    routeParams.value = options;
    const searchText = options.searchText
      ? decodeURIComponent(Array.isArray(options.searchText) ? options.searchText[0] : options.searchText).trim()
      : "";
    if (!searchText) routeSearchText = "";
    if (searchText && searchText === routeSearchText
      && options.categoryId === previousParams.categoryId
      && options.uniqueKey === previousParams.uniqueKey) return;
    if (options.searchVisible) showBody();
    if (searchText || isHotSearch.value) {
      routeSearchText = searchText;
      searchValue.value = searchText;
      bodyVisible.value = true;
      nextTick(() => query(true));
    }
  },
  getSearchValue() {
    return searchValue.value;
  },
});
</script>

<style scoped lang="less">
.brtcc-map-search {
  position: absolute;
  inset: 0;
  z-index: 9999;
  pointer-events: none;

  > .input-box {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 25;
    padding: var(--map-search-input-top);
    pointer-events: auto;
    opacity: 1;
    transform: translateY(0);
    transition: transform 0.18s ease;

    &.hidden {
      pointer-events: none;
      transform: translateY(-80px);
    }

    &.recording {
      pointer-events: none;

      &:not(.hidden) > .voice-input {
        pointer-events: auto;
      }
    }
  }

  &.results-open {
    --map-search-content-gap: 10px;
    --map-search-content-top: calc(var(--map-search-input-top) + var(--map-search-input-height) + var(--map-search-content-gap));
    --map-control-radius: 18px;
  }

  &.initial-open {
    --map-search-content-gap: 6px;
  }

  > .mask {
    position: absolute;
    inset: 0;
    z-index: 20;
    pointer-events: auto;

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--home-background);
    }
  }

  > .body {
    position: absolute;
    left: 0;
    right: 0;
    top: var(--map-search-content-top);
    bottom: 0;
    z-index: 20;
    pointer-events: none;
  }

  .search-panel {
    height: 100%;
    display: flex;
    flex-direction: column;
    pointer-events: auto;

    > .content {
      flex: 1;
      min-height: 0;
      pointer-events: auto;
    }
  }
}

.search-input {
  position: relative;
  height: var(--map-search-input-height);
  display: flex;
  align-items: center;
  border-radius: var(--map-control-radius);
  background: var(--map-control-bg);
  box-shadow: var(--map-control-shadow);
  color: #333333;
  overflow: hidden;
  font-size: 15px;
  line-height: 20px;
  text-align: left;
  touch-action: manipulation;

  .back,
  .clear,
  .voice,
  .submit {
    height: 100%;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: #333333;
    font: inherit;
  }

  .submit {
    position: relative;
    padding: 0 12px;
    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 13px;
      bottom: 13px;
      border-left: 1px solid #eeeeee;
    }
  }

  .back {
    position: relative;
    width: 0;
    visibility: hidden;
    transition: width 0.15s linear;

    &.visible {
      width: 40px;
      visibility: visible;
    }

    &::after {
      content: "";
      position: absolute;
      right: 0;
      top: 13px;
      bottom: 13px;
      width: 1px;
      background-color: rgba(153, 153, 153, 0.1);
    }

    > .brt-icon {
      font-size: 16px;
    }
  }

  .voice {
    width: 40px;
  }

  .voice > .brt-icon {
    font-size: 20px;
  }

  .clear {
    width: 40px;
  }

  .clear > .brt-icon {
    font-size: 18px;
    color: #999999;
  }

  .input-field {
    flex: 1;
    min-width: 0;
    height: 100%;
    position: relative;
  }

  .search-icon {
    position: absolute;
    left: 12px;
    top: 48%;
    font-size: 14px;
    color: #666666;
    transform: translateY(-50%);
    pointer-events: none;
  }

  input {
    width: 100%;
    height: 100%;
    padding: 0 12px 0 36px;
    border: 0;
    outline: 0;
    background: transparent;
    color: #333333;
    font: inherit;
    line-height: inherit;

    &::-webkit-search-cancel-button {
      display: none;
    }
  }
}

@keyframes inputInnerBreathing {
  0% {
    box-shadow:
      0 4px 12px rgba(241, 188, 121, 0.2),
      inset 0 0 3px rgba(247, 212, 166, 0.3),
      0 0 0px rgba(241, 188, 121, 0);
    border: 1px solid rgba(241, 188, 121, 0.3);
  }

  100% {
    box-shadow:
      0 8px 24px rgba(241, 188, 121, 0.3),
      inset 0 0 8px rgba(197, 157, 92, 0.6),
      0 0 8px rgba(238, 213, 172, 0.4);
    border: 1px solid rgba(238, 213, 172, 0.8);
  }
}

.input-breathing-wrapper {
  transition:
    box-shadow 0.3s,
    border-color 0.2s;
  animation: inputInnerBreathing 2.2s ease-in-out infinite alternate;
}

.voice-input {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  height: var(--map-search-input-height);
  padding: 12px;
  border-radius: var(--map-control-radius);
  position: relative;
  z-index: 100;
  background: var(--map-control-bg);
  box-shadow: var(--map-control-shadow);
  touch-action: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;

  > .voice {
    > .brt-icon {
      font-size: 18px;
      color: #333333;
    }
  }

  > .clear {
    > .brt-icon {
      font-size: 18px;
      color: #999999;
    }
  }

  .text {
    flex: 1;
    color: #333333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    user-select: none !important;
    touch-action: manipulation !important;
  }
}

.voice-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 24;
  pointer-events: auto;
}

.voice-tips {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgb(64, 167, 64);
  border-radius: 12px;
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  word-break: break-all;
  width: 260px;
  min-height: 56px;
  padding: 12px 24px;
  font-size: 18px;
  line-height: 20px;
  box-sizing: content-box;
  font-weight: 550;
  z-index: 26;
  pointer-events: auto;

  &::after {
    content: "";
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-top: 8px solid rgb(64, 167, 64);
  }

  > .subTips {
    margin-top: 6px;
    font-size: 13px;
    line-height: 16px;
    font-weight: 400;
    opacity: 0.86;
    text-align: center;
  }
}


.settingMask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.45);
  box-sizing: border-box;
}

.settingDialog {
  width: 320px;
  max-width: 100%;
  overflow: hidden;
  border-radius: 8px;
  background: #ffffff;
  color: #333333;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
}

.settingTitle {
  padding: 20px 20px 8px;
  font-size: 17px;
  line-height: 24px;
  font-weight: 600;
  text-align: center;
}

.settingContent {
  padding: 0 22px 18px;
  font-size: 14px;
  line-height: 20px;
  color: #666666;
  text-align: center;
  word-break: break-word;
}

.settingActions {
  display: flex;
  border-top: 1px solid rgba(0, 0, 0, 0.08);

  button {
    flex: 1;
    height: 46px;
    border: 0;
    background: transparent;
    font-size: 15px;
    line-height: 46px;
    text-align: center;
  }
}

.settingCancel {
  color: #666666;
  border-right: 1px solid rgba(0, 0, 0, 0.08) !important;
}

.settingConfirm {
  color: var(--brt-primary, #1677ff);
  font-weight: 600;
}

.initial {
  height: 100%;
  padding: 0 var(--map-search-input-top) 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.recommend-card,
.history-card,
.collection-link {
  border-radius: 18px;
  background: #ffffff;
  box-shadow: var(--map-control-shadow);
  margin-bottom: 8px;
}

.recommend-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0;
  padding: 16px 4px;
  button {
    display: flex;
    align-items: center;
    flex-direction: column;
    gap: 8px;
    border: 0;
    background: transparent;
    font: inherit;
    font-size: 13px;
    line-height: 15px;
    color: #555555;
  }
  img { width: 40px; height: 40px; object-fit: contain; }
}

.collection-link {
  width: 100%;
  min-height: 45px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  color: #666666;
  font: inherit;
  text-align: left;
  svg { width: 16px; height: 18px; color: #ffbf18; }
  span { flex: 1; }
  i { font-size: 12px; color: #aaaaaa; transform: rotate(180deg); }
}

.history-card {
  padding: 0 12px;
  .initial-head {
    display: flex;
    align-items: center;
    min-height: 46px;
    h3 { flex: 1; font-size: 14px; font-weight: 400; color: #333333; }
    button { border: 0; background: transparent; color: #999999; font-size: 12px; }
  }
}

.initial-state {
  padding: 24px 0;
  text-align: center;
  font-size: 13px;
  color: #999999;
}

.common-result {
  height: 100%;
  padding: 0 var(--map-search-input-top) 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
  --brt-text-color-a2: #999999;
}

.result-card {
  padding: 0 12px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: var(--map-control-shadow);
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: opacity 0.2s ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>

