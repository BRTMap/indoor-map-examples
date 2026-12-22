<template>
    <div class="poi-layout" :style="custom.style" :class="custom.class"  @click="onSelect">
        <template v-if="utils.GetVisible(custom.icon)">
            <div class="icon" :style="custom.icon.style" :class="custom.icon.class" 
                v-html="utils.GetHtmlImageUrl(utils.GetHtmlReplace(custom.icon[`html-${locale}`], custom.icon[`key-${locale}`] || custom.icon.key, poi))">
            </div>
        </template>

        <div class="content" :style="custom.content.style" :class="custom.content.class">
            <template v-if="custom.content.children?.length">
                <Info v-for="item in custom.content.children" :custom="item" :poi="poi" :key="item"></Info>
            </template>
        </div>

        <template v-if="utils.GetVisible(custom.go)">
            <ul class="go" :style="custom.go?.style" :class="custom.go?.class" @click.stop="onSelect" v-if="utils.GetVisible(custom.go)">
                <template v-for="item in custom.go?.[`key-${locale}`]">
                    <li :key="item.key" :style="item.style" :class="item.class" v-if="utils.GetVisible(item) && (!item.key || utils.GetMappingValue(poi,item.key))"
                        v-html="utils.GetHtmlImageUrl(utils.GetHtmlReplace(item.html,item.key, poi))">
                    </li>
                </template>
            </ul>
        </template>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import i18n from '@/i18n';
import utils from '../renderConfig';
const locale = computed(() => i18n.global.locale);

import Info from './BrandInfo.vue';
import config from '../custom/index.json';
const props = defineProps({ poi: { type: Object, required: true }, custom: { type: Object, default: () => config.poi } });
const emit = defineEmits(['select']);
const onSelect = () => emit('select', props.poi);

</script>

<style lang="less" scoped>
@import "../styles/vars.less";
.poi-layout{
    display: flex;
    align-content: center;
    padding:12px;
    position: relative;
    background-color: #ffffff;
    line-height: normal;
    &:active{
        opacity: .8;
    }

    &::after{
        content: "";
        display: block;
        position: absolute;
        bottom: 0;
        left: var(--space,12px);
        right: var(--space,12px);
        border-bottom: var(--border-bottom,1PX solid #F2F2F4);
        // transform: scaleY(0.5);
    }

    
    >.icon{
        display: flex;
        align-items: center;
        margin-right: 8px;
        :deep(>i){
            font-size: 24px;
        }

        :deep(>img){
            width: 30px;
            border-radius: 50%;
            object-fit: cover;
            overflow: hidden;
        }
    }

    >.content{
        flex: 1;
        overflow: hidden;
        >ul{
            &:not(:last-child){
                margin-bottom: 5px;
            }
        }
    }

    >.go{
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        margin-left: 12px;
        font-size: 10px;
        >li{
            :deep(>img){
                height: 28px;
                line-height: 0;
            }
            &:not(:first-child){
                margin-top: 3px;
            }
        }
    }

}
</style>