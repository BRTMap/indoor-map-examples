<template>
  <Teleport to="body">
    <div
      ref="bounds"
      class="consult-bounds"
    >
      <div
        ref="widget"
        class="consult-widget"
        :style="position"
        @pointerdown.stop="startDrag"
        @pointermove="move"
        @pointerup="finishDrag"
        @lostpointercapture="endDrag"
        @pointercancel="endDrag"
        @keydown.esc.stop="setOpen(false)"
        @click.stop
      >
        <button
          v-if="!open"
          ref="launcher"
          type="button"
          class="consult-launch"
          data-handle
          aria-haspopup="dialog"
          :title="copy.drag"
          @click="activate"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M8 19 3 22l1.4-5A9.4 9.4 0 1 1 8 19Z" />
            <path
              d="M8 11h.1m3.9 0h.1m3.9 0h.1"
              stroke-width="2.6"
            />
          </svg>
          {{ copy.title }}
        </button>
        <section
          v-else
          ref="panel"
          class="consult-panel"
          role="dialog"
          tabindex="-1"
          :aria-label="copy.title"
        >
          <header>
            <div
              data-handle
              :title="copy.drag"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M8 5h.1m7.9 0h.1M8 12h.1m7.9 0h.1M8 19h.1m7.9 0h.1"
                  stroke-width="3.5"
                />
              </svg>
              {{ copy.title }}
            </div>
            <button
              type="button"
              :aria-label="copy.close"
              @click="setOpen(false)"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>
          <div class="consult-content">
            <div class="consult-contact">
              <img
                src="./wechat.png"
                :alt="copy.qr"
                draggable="false"
              >
              <div>
                <strong>{{ copy.wechat }}</strong>
                <p>{{ copy.note }}</p>
                <p>{{ copy.example }}</p>
              </div>
            </div>
            <button
              type="button"
              class="consult-email"
              :title="copy.copyEmail"
              :aria-label="copy.copyEmail + ' ' + email"
              @click="copyEmail"
            >
              <span ref="address">{{ email }}</span>
              <svg
                v-if="!copyStatus"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect
                  x="8"
                  y="8"
                  width="13"
                  height="13"
                  rx="2"
                />
                <path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2" />
              </svg>
              <span role="status">{{ copyStatus ? copy[copyStatus] : '' }}</span>
            </button>
            <h3>{{ copy.faq }}</h3>
            <ul class="consult-questions">
              <li
                v-for="question in copy.questions"
                :key="question"
              >
                {{ question }}
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import i18n from '@/i18n';
import messages from '@/i18n/locales/consultation';

const copy = computed(() => i18n.global.t(messages));
const email = 'cloud@brtbeacon.com';
const address = ref(null);
const copyStatus = ref('');
let statusTimer;

function clearStatus() {
  globalThis.clearTimeout(statusTimer);
  copyStatus.value = '';
}

async function writeEmail(target) {
  try {
    await globalThis.navigator.clipboard.writeText(email);
    return true;
  } catch {
    // 部分内置浏览器和普通 HTTP 页面只能复制选中的文本。
    const selection = document.getSelection();
    if (!target.isConnected || !selection) return false;
    selection.selectAllChildren(target);
    if (!document.execCommand('copy')) return false;
    selection.removeAllRanges();
    return true;
  }
}

async function copyEmail() {
  clearStatus();
  const target = address.value;
  const copied = await writeEmail(target).catch(() => false);
  if (target !== address.value) return;
  copyStatus.value = copied ? 'copied' : 'copyFailed';
  statusTimer = globalThis.setTimeout(clearStatus, 2000);
}

const bounds = ref(null);
const widget = ref(null);
const launcher = ref(null);
const panel = ref(null);
const open = ref(false);
const position = ref({});
let drag;
let moved = false;
let observer;
let launcherPosition;

function place(x, y) {
  const maxX = bounds.value.clientWidth - widget.value.offsetWidth;
  const maxY = bounds.value.clientHeight - widget.value.offsetHeight;
  position.value = {
    left: Math.max(0, Math.min(x, maxX)) + 'px',
    top: Math.max(0, Math.min(y, maxY)) + 'px',
  };
}

function fit() {
  place(widget.value.offsetLeft, widget.value.offsetTop);
}

function startDrag(event) {
  const handle = event.target.closest('[data-handle]');
  if (!handle || !event.isPrimary || event.button !== 0) return;
  // 阻止浏览器在地图图片上接管原生拖放，保留内容区的滚动和长按。
  event.preventDefault();
  moved = false;
  drag = {
    id: event.pointerId, x: event.clientX, y: event.clientY,
    left: widget.value.offsetLeft, top: widget.value.offsetTop,
  };
  handle.setPointerCapture(event.pointerId);
}

function move(event) {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!moved && Math.hypot(dx, dy) < 6) return;
  moved = true;
  if (open.value) launcherPosition = null;
  place(drag.left + dx, drag.top + dy);
}

function finishDrag(event) {
  move(event);
  endDrag(event);
}

function endDrag(event) {
  if (drag?.id === event.pointerId) drag = null;
}

function activate(event) {
  // 拖动结束时浏览器也可能派发 click，保留键盘激活。
  if (!moved || event.detail === 0) setOpen(true);
}

async function setOpen(value) {
  if (open.value === value) return;
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = widget.value;
  if (value) launcherPosition = [offsetLeft, offsetTop];
  if (!value) clearStatus();
  open.value = value;
  await nextTick();
  if (!value && launcherPosition) {
    place(...launcherPosition);
  } else {
    place(
      offsetLeft + (offsetWidth - widget.value.offsetWidth) / 2,
      offsetTop + (offsetHeight - widget.value.offsetHeight) / 2,
    );
  }
  (value ? panel : launcher).value.focus({ preventScroll: true });
}

onMounted(() => {
  if (!globalThis.ResizeObserver) {
    globalThis.addEventListener('resize', fit);
    return;
  }
  observer = new globalThis.ResizeObserver(fit);
  observer.observe(bounds.value);
  observer.observe(widget.value);
});
onBeforeUnmount(() => {
  clearStatus();
  observer?.disconnect();
  globalThis.removeEventListener('resize', fit);
});
</script>

<style scoped>
/* 地图与导引屏的 rem 基准不同，按视口限制浮窗大小。 */
.consult-bounds {
  position: fixed;
  z-index: 11000;
  inset: max(.65em, env(safe-area-inset-top)) max(.65em, env(safe-area-inset-right))
    max(.65em, env(safe-area-inset-bottom)) max(.65em, env(safe-area-inset-left));
  font-size: clamp(15PX, 1.15vw, 24PX);
  color: #202c3e;
  line-height: 1.5;
  pointer-events: none;
  -webkit-tap-highlight-color: transparent;
}
.consult-widget {
  position: absolute;
  right: 0;
  top: 56%;
  width: max-content;
  max-width: 100%;
  pointer-events: auto;
}
.consult-widget [data-handle] {
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.consult-widget [data-handle]:active { cursor: grabbing; }
.consult-widget svg {
  width: 1.35em;
  height: 1.35em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
.consult-widget button {
  font: inherit;
  border: 0;
  color: inherit;
  background: transparent;
  cursor: pointer;
}
.consult-widget button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -3px;
}
.consult-widget .consult-launch,
.consult-panel header,
.consult-panel header div,
.consult-panel button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .45em;
}
.consult-widget .consult-launch,
.consult-panel header {
  background: var(--brt-primary-600, #815527);
  color: white;
  font-weight: 600;
}
.consult-widget .consult-launch {
  border-radius: 2em;
  padding: 0 1em;
  min-height: 3em;
  box-shadow: 0 .2em .8em #14243d33, inset 0 0 0 1px #ffffff59;
}
.consult-panel {
  display: flex;
  flex-direction: column;
  width: 23em;
  max-width: 100%;
  max-height: calc(100vh - 1.3em);
  max-height: calc(100dvh - max(.65em, env(safe-area-inset-top)) - max(.65em, env(safe-area-inset-bottom)));
  overflow: hidden;
  background: white;
  border-radius: 1.15em;
  box-shadow: 0 .6em 2.5em #16233a30, 0 0 0 1px #16233a0d;
}
.consult-panel header {
  flex: none;
  padding: 0 .35em 0 .9em;
}
.consult-panel header div {
  flex: 1;
  justify-content: flex-start;
  min-height: 3.1em;
  font-size: 1.1em;
}
.consult-panel header div svg { opacity: .75; width: 1em; }
.consult-panel header button { width: 3em; height: 3em; border-radius: 50%; }
.consult-content {
  padding: 0 1.1em .6em;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.consult-contact {
  display: flex;
  align-items: center;
  gap: .6em;
  padding: .7em 0;
}
.consult-contact img {
  width: 48%;
  height: auto;
  aspect-ratio: 1122 / 1154;
  user-select: auto;
  -webkit-touch-callout: default;
}
.consult-contact strong { font-size: 1.05em; }
.consult-content p {
  text-wrap: pretty;
  color: #566375;
  font-size: .9em;
  line-height: 1.65;
}
.consult-contact p { text-wrap: balance; }
.consult-contact p:first-of-type { margin-top: .35em; }
.consult-panel .consult-email {
  width: 100%;
  flex-wrap: wrap;
  min-height: 2.85em;
  border-radius: .65em;
  background: #f2f5fa;
  color: #22538c;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.consult-email span:first-child { user-select: text; }
.consult-email svg { width: 1.15em; }
.consult-email [role="status"] { font-size: .85em; }
.consult-email [role="status"]:empty { position: absolute; }
.consult-panel h3 {
  font-size: .9em;
  color: #68768a;
  margin: 1.15em 0 .3em;
}
.consult-questions li {
  display: flex;
  gap: .65em;
  padding: .38em 0;
  line-height: 1.55;
}
.consult-questions li::before {
  content: '';
  flex: none;
  width: .35em;
  height: .35em;
  margin-top: .6em;
  border-radius: 50%;
  background: var(--brt-primary-600, #815527);
}
</style>
