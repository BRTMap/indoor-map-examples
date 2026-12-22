<template>
	<div class="selects">

		<div class="brand-list-selects" ref="selectsRef"
			:class="selectOpts.current != -1 ? 'brand-list-selects-active' : ''">
			<!--楼层筛选-->
			<div class="select" :class="{ active: selectOpts.current === 1 }">
				<div class="title" @click="selectOpts.onChange(1)">
					<span>{{ $i18n.locale == "zh" ? floorOpts.current?.label : floorOpts.current?.labelEn ??
						floorOpts.current?.label }}</span>
				</div>


			</div>

			<!--哺乳间筛选-->
			<div class="select" :class="{ active: selectOpts.current === 2 }">
				<div class="title" @click="selectOpts.onChange(2)" @click.stop>
					<span> {{ $i18n.locale == "zh" ? roomOpts.current?.label : roomOpts.current?.labelEn ??
						roomOpts.current?.label }}</span>
				</div>


			</div>

			<!--状态筛选-->
			<div class="select" :class="{ active: selectOpts.current === 3 }">
				<div class="title" @click="selectOpts.onChange(3)">
					<span> {{ $i18n.locale == "zh" ? statusOpts.current?.label : statusOpts.current?.labelEn ??
						roomOpts.current?.label }}</span>
				</div>


			</div>

		</div>
		<transition name="fade-scale">
			<div class="brand-list-selects-fixed" v-if="selectOpts.current === 2" @click="selectOpts.current = -1">
				<div class="layout fade-drop" @click.stop>
					<Radios :data="roomOpts.list" :value="roomOpts.value" @on-change="roomOpts.onChange">
					</Radios>
				</div>
			</div>
		</transition>
		<transition name="fade-scale">
			<div class="brand-list-selects-fixed" v-if="selectOpts.current === 1" @click="selectOpts.current = -1">
				<div class="layout fade-drop" @click.stop>
					<Radios :data="floorOpts.list" :value="floorOpts.value" @on-change="floorOpts.onChange">
					</Radios>
				</div>
			</div>
		</transition>
		<transition name="fade-scale">
			<div class="brand-list-selects-fixed" v-if="selectOpts.current === 3" @click="selectOpts.current = -1">
				<div class="layout fade-drop" @click.stop>
					<Radios :data="statusOpts.list" :value="statusOpts.value" @on-change="statusOpts.onChange">
					</Radios>
				</div>
			</div>
		</transition>
	</div>

</template>

<script setup>
import Radios from "./Radios.vue";

import { ref, reactive, defineProps, watch, onMounted, getCurrentInstance } from "vue";

let { proxy } = getCurrentInstance();

let porps = defineProps({
	RoomList: {
		type: Array,
		default: [],
	},
});

// el
const selectsRef = ref(null);

// fixedStyles
const fixedStyles = reactive({
	top: 0,
});

// select
const selectOpts = reactive({
	current: -1,
	onChange: (index) => {
		selectOpts.current = selectOpts.current === index ? -1 : index;

		let offsetTop = selectsRef.value.offsetTop,
			clientHeight = selectsRef.value.clientHeight;
		fixedStyles.top = offsetTop + clientHeight + 2 + "px";
	},
});

const change = () => {
	console.log(1, "1");
	proxy.$emit("select", {
		floorName: floorOpts.value,
		status: statusOpts.value,
		roomName: roomOpts.value,
	});
};

// 楼层筛选
const floorOpts = reactive({
	list: [
		{
			label: "全部楼层",
			labelEn: "All",
			value: "all",
		},
	],
	value: null,
	current: null,
	onChange: (item) => {
		// current
		floorOpts.current = item;
		// value
		floorOpts.value = item.value;
		// close
		selectOpts.current = -1;
		change();
	},
});

// 哺乳间筛选
const roomOpts = reactive({
	list: [
		{
			label: "全部母婴室",
			labelEn: "All",
			value: "all",
		},
		{
			label: "有婴儿床",
			labelEn: "Have a crib",
			value: "1",
		},
		{
			label: "无婴儿床",
			labelEn: "Haven't a crib",
			value: "2",
		},
	],
	value: null,
	current: {
		label: "全部哺乳间",
		labelEn: "All",
		value: "all",
	},
	onChange: (item) => {
		// current
		roomOpts.current = item;
		// value
		roomOpts.value = item.value;
		// close
		selectOpts.current = -1;
		change();
	},
});

// 状态筛选
const statusOpts = reactive({
	list: [
		{
			label: "全部状态",
			labelEn: "All State",
			value: "all",
		},
		{
			label: "空闲中",
			labelEn: "idle",
			value: "1",
		},
		{
			label: "已占用",
			labelEn: "Occupied",
			value: "2",
		},
		{
			label: "维护中",
			labelEn: "Maintenance",
			value: "3",
		},
	],
	value: null,
	current: null,
	onChange: (item) => {
		// current
		statusOpts.current = item;
		// value
		statusOpts.value = item.value;
		// close
		selectOpts.current = -1;
		change();
	},
});

watch(
	porps,
	() => {
		floorOpts.list = [];
		porps.RoomList.forEach((v) => {
			if (
				!floorOpts.list.some((item) => {
					return item.label === v.floorName;
				})
			) {
				floorOpts.list.push({
					label: v.floorName,
					value: v.floorName,
				});
			}
		});
		floorOpts.list.sort((a, b) => {
			let aa = a.value.replace(/[^0-9]/gi, "");
			let bb = b.value.replace(/[^0-9]/gi, "");

			return bb - aa;
		});
		floorOpts.list.splice(0, 0, {
			label: "全部楼层",
			labelEn: "All Floors",
			value: "all",
		});
		console.log(statusOpts, 'statusOpts.list[0]')
	},
	{ deep: true, immediate: true }
);
onMounted(() => {
	floorOpts.list = [
		{
			label: "全部楼层",
			labelEn: "All Floors",
			value: "all",
		},
	];

	porps.RoomList.forEach((item) => {
		if (
			!floorOpts.list.some((item) => {
				return item.label === item.floorName;
			})
		) {
			floorOpts.list.push({
				label: item.floorName,
				value: item.floorName,
			});
		}
	});
	console.log(statusOpts.list[0], 'statusOpts.list[0]')
	floorOpts.onChange(floorOpts.list[0]);
	statusOpts.onChange(statusOpts.list[0]);
});
</script>

<style scoped lang="less">
@import "../../styles/index.less";

.brand-list-selects-active {
	position: fixed;
	top: 45px;
	background: white;
	z-index: 901;
	left: 0;
	right: 0;
	margin: 0 !important;
	border-radius: 0 !important;
}

.brand-list-selects-fixed {
	position: fixed;
	top: 45px;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 900;
	background-color: fade(#000000, 60%);

	// .radio-list {
	// }
	>.layout {

		margin-top: 45px;
		max-height: 300px;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
		background-color: #ffffff;
	}
}

.brand-list-selects {
	display: flex;
	margin: 12px;
	background-color: #ffffff;
	border-radius: 12px;
	border-bottom: 1px solid fade(#000000, 3%);


	>.select {
		flex: 1;
		height: 45px;

		>.title {
			height: 100%;
			display: flex;
			align-items: center;
			justify-content: center;
			color: #2d2d2d;
			font-size: 14px;

			>span {
				max-width: 85px;
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
			}

			&:after {
				content: "";
				display: inline-block;
				border-top: 5px solid #666666;
				border-left: 3px solid transparent;
				border-right: 3px solid transparent;
				margin-left: 10px;
			}

			&:active {
				background-color: shade(#ffffff, 2%);
			}
		}



		&.active {
			>.title {
				color: @themeColor;

				&:after {
					border-top-color: @themeColor;
				}
			}
		}
	}
}
// drop 上拉下拉列表
.drop-up-enter-from,
.drop-up-leave-to,
.drop-down-enter-from,
.drop-down-leave-to {
    opacity: 0;
    transform: scaleY(0.7);
}

.drop-up-enter-active,
.drop-up-leave-active {
    transform-origin: center bottom;
    transition: transform .2s, opacity .2s;
}

.drop-down-enter-active,
.drop-down-leave-active {
    transform-origin: center top;
    transition: transform .2s, opacity .2s;
}


// 抽屉滑动
.slide-left-enter-from,
.slide-left-leave-to {
    opacity: 0;
    transform: translateX(-100%);
}
.slide-right-enter-from,
.slide-right-leave-to {
    opacity: 0;
    transform: translateX(100%);
}
.slide-top-enter-from,
.slide-top-leave-to {
    opacity: 0;
    transform: translateY(-100%);
}
.slide-bottom-enter-from,
.slide-bottom-leave-to {
    opacity: 0;
    transform: translateY(100%);
}

.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active,
.slide-top-enter-active,
.slide-top-leave-active,
.slide-bottom-enter-active,
.slide-bottom-leave-active {
    transition: transform .2s, opacity .2s;
}

// fade-slide 淡隐淡出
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


//fade-scale
.fade-scale-enter-from,
.fade-scale-leave-to {
    opacity: 0;

    > .fade-scale {
        transform: scale(0.8);
    }

    > .fade-drop {
        transform: scaleY(0.8);
    }
}

.fade-scale-enter-active,
.fade-scale-leave-active {
    transition: opacity .2s;

    > .fade-scale {
        transition: transform .2s;
    }

    > .fade-drop {
        transform-origin: center 0;
        transition: transform .2s;
    }
}

</style>
