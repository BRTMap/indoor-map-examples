<template>
    <div v-if="status !== 'no-data'" class="brt-load-more">
        <div class="content">
            <i class="circle" v-if="status === 'loading'"></i>
            <span class="text" v-if="text !== undefined">{{ text }}</span>
            <span class="text" v-else>{{ content[status] }}</span>
        </div>
    </div>
</template>

<script setup>
//
import { ref, defineProps } from "vue";
// props
const props = defineProps({
    status: {
        type: [String],
        default: "no-keyword"
    },
    text: {
        type: [String],
        default: undefined
    },
    content: {
        type: [Object],
        default: {
            "no-keyword": "请输入关键词搜索",
            "no-more": "没有更多了",
            "more": "加载更多",
            "loading": ""
        }
    }
});

</script>

<style scoped lang="less">
.brt-load-more {

    >.content {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px 0;
        font-size: 12px;
        color: var(--brt-text-color-a2);

        >i {
            display: inline-block;
            width: 20px;
            height: 20px;
            margin-right: 10px;
            border-radius: 50%;
            border: 2PX solid var(--brt-text-color-a2);
            border-top: 2PX solid transparent;
            animation: load-more-anim 1s infinite linear;
        }

        @keyframes load-more-anim {
            from {
                transform: rotate(0deg);
            }

            to {
                transform: rotate(360deg);
            }
        }
    }
}
</style>
