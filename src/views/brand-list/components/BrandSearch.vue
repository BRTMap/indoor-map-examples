<template>
    <div class="brand-list-top-layout" :style="instance.top?.style"
        :class="instance.top?.class">
        <div class="wrap" :style="instance.top?.wrap?.style" :class="instance.top?.wrap?.class">
            <template v-if="utils.GetVisible(instance.back)">
                <div class="back" :style="instance.back.style" :class="instance.back.class"
                    @click="emit('back')"
                    v-html="utils.GetHtmlImageUrl(instance.back[`html-${locale}`])">
                </div>
            </template>

            <div class="search" :style="instance.search.style" :class="instance.search.class" @click="emit('search')" v-if="utils.GetVisible(instance.search)"
                v-html="utils.GetHtmlImageUrl(utils.GetHtmlReplace(instance.search[`html-${locale}`], instance.search[`key-${locale}`] || instance.search.key, instance))">
            </div>
        </div>

        <template v-if="utils.GetVisible(instance.enter)">
            <div class="enter" :style="instance.enter.style" :class="instance.enter.class"
                @click="emit('search')"
                v-html="utils.GetHtmlImageUrl(instance.enter[`html-${locale}`])">
            </div>
        </template>
    </div>
</template>

<script setup>

import { computed, onActivated, onDeactivated, onUnmounted, ref, watch } from 'vue';
import { getSearchTerms } from '@/api';
import { useAppStore } from '@/pinia';
import i18n from '@/i18n';
const emit = defineEmits(['back', 'search']);
const t = i18n.global.t;
const appStore = useAppStore();
const terms = ref([]);
const index = ref(0);
let timer;
const stop = () => { clearInterval(timer); timer = null; };
const start = () => { stop(); timer = setInterval(() => { if (terms.value.length) index.value = (index.value + 1) % terms.value.length; }, 3000); };
const placeholder = computed(() => {
  const term = terms.value[index.value];
  return term ? (i18n.global.locale === 'en' ? term.showWordEn : term.showWord) : t('home.searchPlaceholder');
});
watch(() => appStore.projectId, async (projectId, _, onCleanup) => {
  let stale = false;
  onCleanup(() => { stale = true; });
  terms.value = [];
  index.value = 0;
  if (!projectId) return;
  try {
    const res = await getSearchTerms(projectId);
    if (!stale && res?.code === 0 && Array.isArray(res.result)) terms.value = res.result;
  } catch { /* The static search prompt remains usable when rotating terms are unavailable. */ }
}, { immediate: true });
onActivated(start);
onDeactivated(stop);
onUnmounted(stop);

import config from '../custom/index.json';
import utils from '../renderConfig';
const locale = computed(() => i18n.global.locale);
const instance = computed(() => ({ ...config.top, top: config.top, placeholder: placeholder.value }));

</script>

<style lang="less" scoped>
@import "../styles/vars.less";

.brand-list-top-layout {
    background: #fff;
    padding: 10px 12px;
    color: #666666;
    display: flex;
    align-items: center;
    @size: var(--back-size, 45px);
    @ridius: var(--border-radius, 16px);

    >.wrap {
        flex:1;
        display: flex;
        align-items: center;
        border-radius: @ridius;
        box-shadow: var(--box-shadow, 0 0 8px 0px rgba(0, 0, 0, 0.1));
        overflow: hidden;
        
        >.back {
            position: relative;
            width: @size;
            height: @size;
            display: inline-flex;
            justify-content: center;
            align-items: center;
            color: #333333;
            background: var(--background, transparent);
            :deep(>i) {
                font-size: 13px;
            }

            &:active {
                background-color: var(--brt-app-bg);
            }

            &.line-right {
                &::after {
                    content: "";
                    position: absolute;
                    right: 0;
                    top: 30%;
                    bottom: 30%;
                    border-right: 1px solid rgba(51, 51, 51, 0.15);
                }
            }
        }

        >.search {
            flex: 1;
            display: flex;
            align-items: center;
            height: @size;
            padding: 0 12px;
            background: var(--background, transparent);
            overflow: hidden;
            :deep(>.input) {
                display: flex;
                align-items: center;
                overflow: hidden;
                >span{
                    display: inline-block;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
                >i {
                    margin-right: 8px;
                    color: #000000;
                }
            }
        }
    }

    >.enter {
        flex-shrink: 0;
        margin-left: 12px;
        width: @size;
        height: @size;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        color: @themeColor;
        border-radius: @ridius;
        // border: 1px solid rgba(51, 51, 51, 0.15);
        box-shadow: var(--box-shadow, 0 0 8px 0px rgba(0, 0, 0, 0.1));
        :deep(>i) {
            font-size: 28px;
        }
        &:active{
            opacity: .8;
        }
    }
}</style>