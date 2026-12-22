<template>
    <div class="multiple-menu-layout" ref="menu" :style="instance.menus.style" :class="instance.menus.class" v-if="utils.GetVisible(instance.menus)">
        <ul :class="instance.menus.ul?.class" :style="instance.menus.ul?.style">
            <template v-for="(item,index) in instance.menus.children">
                <li :key="item.childKey" :style="item.style" :class="[instance.activeMenu?.childKey == item.childKey ? 'active':''].concat(item.class || [])" 
                    v-if="utils.GetVisible(item)" v-html="instance.getMenuItem(item)" @click="instance.onMenus(item)">
                </li>
            </template>
        </ul>
        <transition name="fade-slide">
            <div class="body" ref="body" :style="instance.menus.body?.style" :class="instance.menus.body?.class"
                @click="instance.onClose" v-if="instance.menuLists.length">
                <ul :style="instance.menus.body?.ul?.style" :class="instance.menus.body?.ul?.class">
                    <li v-for="item in instance.menuLists" :style="instance.activeMenu?.item?.style" 
                        :class="[instance.getChildMenuActive(item)].concat(instance.activeMenu?.item?.class || [])" 
                        @click.stop="instance.onChildMenus(item)" v-html="instance.getChildMenuItem(item)">
                    </li>
                </ul>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import i18n from '@/i18n';
import utils from '../renderConfig';
const locale = computed(() => i18n.global.locale);

import { reactive, ref, nextTick, onDeactivated } from 'vue';
import config from '../custom/index.json';
const props = defineProps({ data: { type: Object, required: true } });
const emit = defineEmits(['filter']);
const menu = ref(null);
const body = ref(null);
const instance = reactive({
  menus: config.menus,
  activeMenu: null,
  selectItems: { RECOMMENDS: null, FLOORS: null, ACTIVITIES: null, SORTS: config.menus.children.find(item => item.childKey === 'SORTS').children[0] },
  menuLists: [],
  onExtendKey(item) {
    props.data[item.childKey]?.forEach(sub => {
      if (item.extendKeys) Object.keys(item.extendKeys).forEach(key => { sub[key] = sub[item.extendKeys[key]]; });
    });
  },
  getMenuItem(item) {
    instance.onExtendKey(item);
    const html = item[`html-${locale.value}-active`] && instance.selectItems[item.childKey] ? item[`html-${locale.value}-active`] : item[`html-${locale.value}`];
    return utils.GetHtmlReplace(html, item[`key-${locale.value}`] || item.key, instance.selectItems[item.childKey]);
  },
  getChildMenuItem(data) {
    const item = instance.activeMenu.item;
    return utils.GetHtmlReplace(item[`html-${locale.value}`], item[`key-${locale.value}`] || item.key, data);
  },
  getChildMenuActive(data) { return JSON.stringify(instance.selectItems[instance.activeMenu.childKey]) === JSON.stringify(data) ? 'active' : ''; },
  onMenus(item) {
    if (instance.activeMenu?.childKey === item.childKey) { instance.onClose(); return; }
    instance.activeMenu = item;
    instance.menuLists = [...(props.data[item.childKey] || [])];
    if (item.childKey === 'FLOORS') instance.menuLists.sort((a,b) => a.FLOOR_NUMBER - b.FLOOR_NUMBER);
    if (item.children?.length) instance.menuLists.unshift(...item.children);
    if (!instance.selectItems[item.childKey]) instance.selectItems[item.childKey] = instance.menuLists[0];
    nextTick(() => { if (body.value && menu.value) body.value.style.top = `${menu.value.offsetTop + menu.value.offsetHeight}px`; });
  },
  onChildMenus(data) {
    instance.selectItems[instance.activeMenu.childKey] = data;
    instance.onClose();
    emit('filter', instance.selectItems);
  },
  onClose() { instance.activeMenu = null; instance.menuLists = []; },
});
onDeactivated(instance.onClose);

</script>

<style lang="less" scoped>
@import "../styles/vars.less";
.multiple-menu-layout{
    background: #fff;
    >ul{
        position: relative;
        z-index: 1;
        display: flex;
        padding: 0 12px;
        >li{
            position: relative;
            line-height: 45px;
            flex: 1;
            text-align: center;
            font-size: 13px;
            color: #333333;
            &:deep(>i){
                display: inline-block;
                margin-left: 10px;
                color: #D9D9D9;
                font-size: 10px;
                transition: all .15s linear;
            }
            &.active{
                &.rotate{
                    &:deep(>i){
                        transform: rotate(180deg);
                    }
                }
            }
        }
    }

    >.body{
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 2;
        overflow-y: auto;
        background: rgba(0, 0, 0, 0.5);

        >ul{
            background: #ffffff;
            >li{
                padding: 0 12px;
                line-height: 45px;
                &.active{
                    color: @themeColor;
                }
            }
        }
    }
}
.fade-slide-enter-from,
.fade-slide-leave-to {
    opacity: 0;

    &.fade-slide-top,
    > .fade-slide-top {
        transform: translateY(-100%);
    }

    &.fade-slide-bottom,
    > .fade-slide-bottom {
        transform: translateY(100%);
    }

    &.fade-slide-left,
    > .fade-slide-left {
        transform: translateX(-100%);
    }

    &.fade-slide-right,
    > .fade-slide-right {
        transform: translateX(100%);
    }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: opacity .2s;

    &.fade-slide-top,
    &.fade-slide-bottom,
    &.fade-slide-left,
    &.fade-slide-right {
        transition: transform .2s, opacity .2s;
    }

    > .fade-slide-top,
    > .fade-slide-bottom,
    > .fade-slide-left,
    > .fade-slide-right {
        transition: transform .2s;
    }
}



</style>