<template>
  <Transition name="custom-keyboard-slide">
    <section
      v-if="visible"
      class="custom-keyboard"
      :aria-label="t({ zh: '自定义键盘', en: 'Custom keyboard' })"
    >
      <header class="keyboard-header">
        <span>{{ mode === "province" ? t({ zh: "选择省份", en: "Select Province" }) : t({ zh: "字母数字", en: "Letters and Numbers" }) }}</span>
        <button
          type="button"
          :aria-label="t({ zh: '关闭键盘', en: 'Close keyboard' })"
          @click="emit('close')"
        >
          <i class="brt-icon brt-guanbi3" />
        </button>
      </header>

      <div class="keyboard-grid">
        <button
          v-for="keyItem in keys"
          :key="keyItem.value"
          type="button"
          class="keyboard-key"
          :class="{ control: keyItem.type !== 'text', disabled: keyItem.disabled }"
          :style="keyItem.span ? { gridColumn: `span ${keyItem.span}` } : undefined"
          :disabled="keyItem.disabled"
          @click="handleKeyClick(keyItem)"
        >
          <span v-if="keyItem.type !== 'backspace'">{{ keyItem.label }}</span>
          <span
            v-else
            class="backspace-symbol"
            aria-hidden="true"
          >⌫</span>
        </button>
      </div>
    </section>
  </Transition>
</template>

<script setup>
import { computed } from "vue";
import i18n from "@/i18n";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  mode: {
    type: String,
    default: "province",
    validator: (value) => ["province", "alnum"].includes(value),
  },
  showSwitch: {
    type: Boolean,
    default: true,
  },
  disabledKeys: {
    type: Array,
    default: () => ["I", "O"],
  },
});

const emit = defineEmits(["input", "backspace", "switch-mode", "close"]);
const t = (text) => i18n.global.t(text);

const provinceKeys = [
  "京", "津", "沪", "渝", "冀", "豫", "云", "辽", "黑", "湘",
  "皖", "鲁", "新", "苏", "浙", "赣", "鄂", "桂", "甘", "晋",
  "蒙", "陕", "吉", "闽", "贵", "粤", "青", "藏", "川", "琼",
  "宁", "港", "澳", "学", "警", "使", "领",
];

const alphaNumberKeys = [
  "1", "2", "3", "4", "5", "6", "7", "8", "9", "0",
  "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P",
  "A", "S", "D", "F", "G", "H", "J", "K", "L", "Z",
  "X", "C", "V", "B", "N", "M",
];

const keys = computed(() => {
  const textKeys = (props.mode === "province" ? provinceKeys : alphaNumberKeys).map((value) => ({
    type: "text",
    label: value,
    value,
    disabled: props.mode === "alnum" && props.disabledKeys.includes(value),
  }));

  const controls = [];
  if (props.showSwitch) {
    controls.push({
      type: "switch",
      label: props.mode === "province" ? "ABC" : t({ zh: "省份", en: "Province" }),
      value: "switch",
      span: 2,
    });
  }

  controls.push({
    type: "backspace",
    label: t({ zh: "退格", en: "Backspace" }),
    value: "backspace",
    span: props.mode === "province" ? 1 : props.showSwitch ? 2 : 4,
  });

  return [...textKeys, ...controls];
});

const handleKeyClick = (keyItem) => {
  if (keyItem.disabled) return;
  if (keyItem.type === "backspace") emit("backspace");
  else if (keyItem.type === "switch") emit("switch-mode", props.mode === "province" ? "alnum" : "province");
  else emit("input", keyItem.value);
};
</script>

<style lang="less" scoped>
.custom-keyboard {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 45;
  padding: 0 6px max(8px, env(safe-area-inset-bottom));
  border-top: 1px solid #dfe2e6;
  background: #e9ebef;
  box-shadow: 0 -4px 16px rgba(26, 38, 55, 0.12);
}

.keyboard-header {
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 5px;
  color: #696d73;
  font-size: 12px;

  button {
    width: 42px;
    height: 38px;
    border: 0;
    background: transparent;
    color: #555a61;
  }

  .brt-icon {
    font-size: 16px;
  }
}

.keyboard-grid {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 6px 4px;
}

.keyboard-key {
  min-width: 0;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: #ffffff;
  box-shadow: 0 1px 1px rgba(27, 31, 36, 0.15);
  color: #222222;
  font-size: 16px;
  font-weight: 500;

  &.control {
    background: #cbd0d8;
    font-size: 13px;
  }

  &.disabled {
    background: #f2f3f5;
    box-shadow: none;
    color: #b4b6ba;
  }

  &:active:not(:disabled) {
    background: #dce8fb;
    transform: translateY(1px);
  }
}

.backspace-symbol {
  font-size: 22px;
  line-height: 1;
}

.custom-keyboard-slide-enter-active,
.custom-keyboard-slide-leave-active {
  transition: transform 0.24s ease, opacity 0.18s ease;
}

.custom-keyboard-slide-enter-from,
.custom-keyboard-slide-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>
