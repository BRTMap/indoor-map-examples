<template>
  <div class="home-search">
    <button v-if="mode === 'search'" type="button" class="search-box" @click="$emit('search')">
      <i class="brt-icon brt-sousuo1"></i>
      <span>{{ placeholder }}</span>
      <i class="brt-icon brt-yuyin voice" @click.stop="openVoice"></i>
    </button>

    <div v-else class="voice-box">
      <button type="button" class="search-box active" @click="toggleRecord">
        <i class="brt-icon brt-yuyin"></i>
        <span>{{ recording ? texts.listening : texts.tap }}</span>
        <i class="brt-icon brt-guanbi close" @click.stop="closeVoice"></i>
      </button>
      <div v-if="recording" class="mask" @click="stopRecord"></div>
      <div v-if="recording" class="tips" @click="stopRecord">
        <span>{{ texts.speaking }}</span>
        <small>{{ texts.finish }}</small>
      </div>
    </div>

    <transition name="fade-slide">
      <PageError v-if="error">{{ error }}</PageError>
    </transition>
  </div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, onUnmounted, ref } from "vue";
import { extractDestinations } from "@/api";
import { useAppStore } from "@/pinia";

const props = defineProps({
  placeholder: {
    type: String,
    default: "",
  },
  locale: {
    type: String,
    default: "zh",
  },
});

const emit = defineEmits(["search", "voiceResult"]);
const appStore = useAppStore();
const mode = ref("search");
const recording = ref(false);
const error = ref("");
let mediaRecorder = null;
let stream = null;
let chunks = [];

const texts = computed(() => props.locale === "en"
  ? {
      tap: "Tap to speak",
      listening: "Listening",
      speaking: "Please speak, I am listening",
      finish: "Tap anywhere to finish voice search",
      failed: "Sorry, I did not hear you. Please try again.",
      denied: "Voice permission failed. Please check microphone authorization.",
    }
  : {
      tap: "点击开始说话",
      listening: "正在聆听",
      speaking: "请说，我在听",
      finish: "再次点击屏幕任何位置，完成语音搜索",
      failed: "对不起，我没听清，请重新点击语音按钮再说一次",
      denied: "语音权限校验失败，请检查是否授权麦克风权限",
    });

const showError = (message) => {
  error.value = message;
  window.setTimeout(() => {
    error.value = "";
  }, 3000);
};

const release = () => {
  stream?.getTracks?.().forEach((track) => track.stop());
  stream = null;
  mediaRecorder = null;
  chunks = [];
  recording.value = false;
};

const openVoice = () => {
  mode.value = "voice";
  error.value = "";
};

const closeVoice = () => {
  if (mediaRecorder?.state === "recording") {
    mediaRecorder.stop();
  } else {
    release();
  }
  mode.value = "search";
};

const uploadVoice = async (blob) => {
  if (!blob.size || !appStore.projectId) {
    showError(texts.value.failed);
    return;
  }
  const formData = new FormData();
  formData.append("file", blob);
  try {
    const res = await extractDestinations(appStore.projectId, formData);
    if (res?.code === 0 && res.result) {
      emit("voiceResult", res.result);
      mode.value = "search";
    } else {
      showError(texts.value.failed);
    }
  } catch {
    showError(texts.value.failed);
  }
};

const startRecord = async () => {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    showError(texts.value.denied);
    return;
  }

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = [];
    mediaRecorder = new window.MediaRecorder(stream);
    mediaRecorder.ondataavailable = (event) => {
      if (event.data?.size) chunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "audio/webm" });
      release();
      uploadVoice(blob);
    };
    mediaRecorder.start();
    recording.value = true;
  } catch {
    release();
    showError(texts.value.denied);
  }
};

const stopRecord = () => {
  if (mediaRecorder?.state === "recording") {
    mediaRecorder.stop();
  } else {
    release();
  }
};

const toggleRecord = () => {
  if (recording.value) {
    stopRecord();
  } else {
    startRecord();
  }
};

onUnmounted(() => {
  release();
});
</script>

<style scoped lang="less">
.home-search {
  position: relative;
  z-index: 2;
  padding: 13px;

  .search-box {
    position: relative;
    z-index: 10;
    width: 100%;
    height: 45px;
    border: 0;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.68);
    color: #333333;
    display: flex;
    align-items: center;
    overflow: hidden;
    font-size: 15px;
    line-height: 20px;
    text-align: left;
    touch-action: manipulation;

    &.active {
      background: #ffffff;
    }

    > span {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    > i {
      width: 42px;
      height: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .voice {
      font-size: 20px;
    }

    .close {
      color: #999999;
    }
  }

  .mask {
    position: fixed;
    inset: 0;
    z-index: 9;
    background: rgba(0, 0, 0, 0.5);
  }

  .tips {
    position: fixed;
    left: 50%;
    z-index: 11;
    transform: translateX(-50%);
    color: #ffffff;
    text-align: center;
  }

  .tips {
    top: 46%;
    width: 260px;
    min-height: 56px;
    padding: 12px 24px;
    border-radius: 12px;
    background: #40a740;
    display: flex;
    flex-direction: column;
    justify-content: center;
    font-size: 18px;
    line-height: 22px;

    small {
      margin-top: 6px;
      font-size: 12px;
      line-height: 16px;
      opacity: 0.86;
    }
  }

}
</style>
