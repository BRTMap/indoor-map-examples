<template>
	<div class="infant-room-poi">
		<div class="infant">
			<div class="icon">
				<img src="../../assets/nursing.png" alt="">
			</div>
			<div class="content">
				<div class="title">{{ $i18n.locale == "zh" ? poi.name : poi.nameEn }}</div>
				<div class="state" v-if="!poi.compartments.length">
					<span :class="poi.underMaintenance ? 'underMaintenance' : poi.occupied ? 'occupied' : 'free'"
						:status="poi.status">{{
							$i18n.locale == "zh"
								? ["空闲中", "已占用", "维护中"][poi.status - 1]
								: ["Idle", "Occupy", "Maintenance"][poi.status - 1]
						}}</span>
				</div>
			</div>

			<div class="right" @click="toMap" v-if="poi.mapPoiId">
				<span class="icon" :class="customClass">
					<img src="../../assets/navi.png" alt="" />
				</span>
				<span class="name" v-if="poi.distance">{{ poi.distance }}m</span>
			</div>
		</div>
		<div class="nursing" v-if="poi.compartments.length">
			<div class="item" v-for="i in poi.compartments">
				<div class="content">
					<div>
						<span class="title">{{ i.name }}</span>
						<i class="brt-icon brt-nursing-room"></i>
					</div>
					<span :class="i.underMaintenance || poi.underMaintenance
						? 'underMaintenance'
						: i.occupied
							? 'occupied'
							: 'free'
						" :status="i.underMaintenance || poi.underMaintenance ? '3' : i.occupied ? '2' : '1'">{{
							i.underMaintenance || poi.underMaintenance
								? $i18n.locale == "zh"
									? "维护中"
									: "Maintenance"
								: i.occupied
									? $i18n.locale == "zh"
										? "已占用"
										: "Occupy"
									: $i18n.locale == "zh"
										? "空闲中"
										: "Maintenance"
						}}</span>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { defineProps, getCurrentInstance } from "vue";
import { useRouter } from "vue-router";
import { inject } from "vue";
const router = useRouter();
const customProps = inject("nursing-room-custom", {});
let porps = defineProps({
	poi: {
		type: Object,
		default: {},
	},
});

let { proxy } = getCurrentInstance();

let customClass = customProps?.default?.customClass || "";

const toMap = () => {
	router.push({ path: "/map", query: { poiId: porps.poi.mapPoiId, type: "2", routeMode: "walk", t: Date.now() } });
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

			>.state {
				span {
					padding: 3px 6px;
					border-radius: 2px;
					font-size: 12px;
				}

				font-weight: normal;

				span[status="1"] {
					color: #00b578;
				}

				span[status="2"] {
					color: #ff3141;
				}

				span[status="3"] {
					color: #999999;
				}

				.underMaintenance {}

				.free {}

				.occupied {}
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

				.brt-icon {
					color: #333;
					font-size: 20px;
					margin-left: 5px;
				}
			}

			.underMaintenance {
				padding: 2px 4px;
				margin-left: 4px;
				border-radius: 6px;
				font-size: 12px;
			}

			.free {
				padding: 2px 4px;
				border-radius: 6px;
				margin-left: 4px;
				font-size: 12px;
			}

			.occupied {
				padding: 2px 4px;
				border-radius: 6px;
				margin-left: 4px;
				font-size: 12px;
			}

			span[status="1"] {
				color: #04b578;
			}

			span[status="2"] {
				color: #ff3141;
			}

			span[status="3"] {
				color: #999999;
			}

			>.right {
				>span[status="1"] {
					color: #04b578;
				}

				>span[status="2"] {
					color: #f89090;
				}

				>span[status="3"] {
					color: #999999;
				}
			}
		}
	}
}
</style>
