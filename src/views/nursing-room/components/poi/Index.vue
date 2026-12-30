<template>
	<div class="infant-room-poi">
		<div class="infant">
			<div class="icon">
				<img src="../../assets/nursing.png" alt="">
			</div>
			<div class="content">
				<div class="title">{{ poi.floorName }} · {{ $i18n.locale == "zh" ? poi.name : poi.nameEn }}</div>
			</div>

			<div class="right" @click="toMap" v-if="poi.mapPoiId">
				<span class="icon" :class="customClass">
					<img src="../../assets/navi.png" alt="" />
				</span>
				<span class="name" v-if="poi.distance">{{ poi.distance }}m</span>
			</div>
		</div>
		<div class="nursing" v-if="poi.compartments.length">
			<div class="item" v-for="item in poi.compartments" :key="item.number">
				<div class="content">
					<span class="title">{{ $i18n.locale === "zh" ? item.number + "号哺乳间" : "Nursing room " + item.number }}</span>
					<span :class="item.occupied ? 'occupied' : 'free'">
						{{ item.occupied
							? ($i18n.locale === "zh" ? "已占用" : "Occupied")
							: ($i18n.locale === "zh" ? "空闲中" : "Available") }}
					</span>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { inject } from "vue";
const router = useRouter();
const customProps = inject("nursing-room-custom", {});
const props = defineProps({
	poi: {
		type: Object,
		required: true,
	},
});

const customClass = customProps?.default?.customClass || "";

const toMap = () => {
	router.push({ path: "/map", query: { poiId: props.poi.mapPoiId, type: "2", routeMode: "walk", t: Date.now() } });
};
</script>

<style scoped lang="less">
@import "../../styles/index.less";

.infant-room-poi {
	padding: 0 12px;
	background: white;
	border-radius: 12px;

	>.infant {
		display: flex;
		align-items: center;

		>.icon {
			color: black;

			img {
				width: 32px;
			}

			>.brt-icon {
				font-size: 16px;
			}
		}

		>.content {
			flex: 1;
			color: #333333;
			font-size: 15px;
			display: flex;
			padding: 0 10px;
			padding-left: 8px;
			font-weight: 550;
			height: 65px;
			align-items: center;
			gap: 8px;

			.title {
				color: #E88D7A;
				font-size: 16px;
			}
		}

		>.right {
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			color: black;
			font-size: 13px;

			>.icon {
				display: flex;
				align-items: center;
				justify-content: center;
				width: 26px;
				height: 26px;
				border-radius: 50%;
				color: #ffffff;

				img {
					width: 26px;
					height: 26px;
				}

				>.brt-icon {
					font-size: 16px;
				}
			}

			>.name {
				display: block;
				margin-top: 5px;
				font-size: 12px;
			}
		}
	}

	>.nursing {
		border-top: 1px solid fade(#000000, 3%);
		padding-left: 48px;

		>.item {
			height: 50px;
			display: flex;
			align-items: center;
			border-bottom: 1px solid fade(#000000, 3%);
			padding: 0 4px;
			position: relative;
			font-size: 13px;

			>.content {
				flex: 1;
				display: flex;
				align-items: center;
				justify-content: space-between;
				color: #333;
				font-size: 13px;
			}

			.free, .occupied {
				padding: 2px 4px;
				margin-left: 4px;
				font-size: 12px;
				white-space: nowrap;
			}

			.free { color: #04b578; }
			.occupied { color: #ff3141; }
		}
	}
}
</style>
