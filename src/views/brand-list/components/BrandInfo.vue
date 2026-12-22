<template>
    <ul class="poi-info" :style="custom?.style" :class="custom?.class" v-if="utils.GetVisible(custom)">
        <!--多字段配置-->
        <template v-if="Array.isArray(getKey(custom))">
            <template v-for="item in getKey(custom)">
                <template v-if="utils.GetVisible(item)">
                    <template v-if="isNotArray(item,poi)">
                        <li :key="getKey(item)" :style="item.style" :class="item.class" 
                            v-if="GetVisible(item,poi)" v-html="getHtml(item,poi)">
                        </li>
                    </template>
                    <!--存在数组属性-->
                    <template v-else-if="getChild(item,poi)">
                        <template v-for="(child, index) in utils.GetMappingValue(poi, item.key)?.filter(child => !item.child.filter || child[item.child.filter.key] === item.child.filter.value)">
                            <li :key="getKey(child)" :style="item.child.styles?.[index] || item.style" :class="item.class.concat(item.child.classes?.[index] || [])" 
                                v-if="!item.child.maxLength || index < item.child.maxLength" v-html="getHtml(item.child,child)">
                            </li>
                        </template>
                    </template>
                </template>
            </template>
        </template>
        <!--非多字段配置-->
        <template v-else>
            <li :key="getKey(custom)" :style="custom.style" :class="custom.class" v-html="getHtml(custom,poi)">
            </li>
        </template>
    </ul>
</template>

<script setup>
import { computed } from 'vue';
import i18n from '@/i18n';
import utils from '../renderConfig';
const locale = computed(() => i18n.global.locale);

const props = defineProps({ custom: Object, poi: Object });
const getKey = item => item?.[`key-${locale.value}`] || item?.key || '';
const GetVisible = (item, poi) => utils.GetVisible(item) && (!getKey(item) || utils.GetMappingValue(poi, getKey(item)));
const isNotArray = (item, poi) => !getKey(item) || (utils.GetMappingValue(poi, getKey(item)) && !Array.isArray(utils.GetMappingValue(poi, getKey(item))));
const getHtml = (item, poi) => utils.GetHtmlImageUrl(utils.GetHtmlReplace(item[`html-${locale.value}`] || item.html, getKey(item), poi));
const getChild = (item, poi) => utils.GetMappingValue(poi, getKey(item))?.length && item.child;

</script>

<style lang="less" scoped>
@import "../styles/vars.less";

ul {
    display: flex;
    overflow-x: auto;
    @color: var(--color, #000000);
    &::-webkit-scrollbar {
        display: none;
        height: 0;
        background: none;
        opacity: 0;
    }

    &.ellipsis{
        overflow: hidden;
        >li{
            overflow: hidden;
            max-width: 100%;
            &:deep(>span) {
                flex: 1;
                display: inline-block;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
        }
    }

    >li {
        display: flex;
        align-items: center;
        flex-shrink: 0;
        overflow: hidden;
        color: @color;
        font-size: var(--font-size, 15px);

        &.category,
        &.tag {
            flex-shrink: 0;
            margin-right: 5px;

            &:deep(>span) {
                line-height: 20px;
                padding: 0 5px;
                font-size: 11px;
                border-radius: 4px;
                border: var(--border, 1PX solid #CCCCCC);
            }

            &+.jion-dot,
            &+.jion-line,
            &+.jion-vertical {
                &::before {
                    display: none;
                }
            }
        }

        &.jion-dot {
            &:first-child {
                &::before {
                    display: none;
                }
            }
            &::before {
                content: "";
                margin: var(--join-margin, 0 5px);
                display: inline-block;
                width: var(--join-width, 2px);
                height: var(--join-height, 2px);
                border-radius: 50%;
                background: var(--join-background, @color);
            }
        }

        &.jion-line {
            &:first-child {
                &::before {
                    display: none;
                }
            }
            &::before {
                content: "-";
                margin: var(--join-margin, 0 5px);
                display: inline-block;
                color: var(--join-color, @color);
            }
        }

        &.jion-vertical {
            &:first-child {
                &::before {
                    display: none;
                }
            }
            &::before {
                content: "";
                margin: var(--join-margin, 0 10px);
                display: inline-block;
                width: var(--join-width, 1PX);
                height: var(--join-height, 5PX);
                color: var(--join-color, @color);
                background: var(--join-background, @color);
            }
        }
    }
}
</style>