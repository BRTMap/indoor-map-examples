<template>
	<div class="infant-room-container">
		<!--顶部-->
		<div class="head">
			<div class="top">
				<div
					class="back"
					@click="$router.back">
					<i class="brt-icon brt-left-a"></i>
				</div>
				<div class="content">
					<span v-if="title">{{ title[$i18n.locale] }}</span>
					<span v-else>{{ $i18n.locale == "zh" ? "母婴室服务" : "Mother And Baby Room Service" }}</span>
				</div>
				<div class="right">
					<span
						class="refresh"
						@click="refresh">
						<i class="brt-icon brt-shuaxin"></i>
					</span>
				</div>
			</div>
		</div>

		<!--简介-->
		<div class="total">
			<div class="left">
				<img
					src="./assets/logo.png"
					alt="" />
			</div>
			<div class="right">
				<div class="all">
					{{ $i18n.locale == "zh" ? "空闲哺乳间" : "Available" }}
					<div class="count">{{ available ?? "--" }}</div>
				</div>
				<div class="occupy">
					<div class="items">{{ $i18n.locale == "zh" ? "总间数:" : "Total:" }}&nbsp;&nbsp; {{ total ?? "--" }}</div>
					<div class="items">{{ $i18n.locale == "zh" ? "已占用:" : "Occupied:" }}&nbsp;&nbsp; {{ occupied ?? "--" }}</div>
				</div>
			</div>
		</div>

		<div class="body">
			<Selects
				:RoomList="rooms"
				@select="filters = $event"></Selects>
			<div class="content">
				<ul>
					<template v-if="visibleRooms.length">
						<li v-for="poi in visibleRooms" :key="poi.mapPoiId">
							<Poi :poi="poi"></Poi>
						</li>
					</template>
					<li v-else class="empty" role="status">
						<PageError v-if="error">{{ $t("nursingRoom.error") }}</PageError>
						<template v-else-if="loading">{{ $t("nursingRoom.loading") }}</template>
						<template v-else>{{ $i18n.locale === "zh" ? "暂无符合条件的哺乳间" : "No matching rooms" }}</template>
					</li>
				</ul>
			</div>
		</div>
	</div>
</template>

<script setup>
import PageError from "@/components/page-error/Index.vue";
import { computed, provide } from 'vue';
import Selects from './components/selects/Index.vue';
import Poi from './components/poi/Index.vue';
import { useNursingRooms } from './useNursingRooms';
const props = defineProps({ customProps: { type: Object, default: () => ({}) } });
provide('nursing-room-custom', props.customProps);
const title = computed(() => props.customProps?.default?.titleOpts || null);
const { rooms, visibleRooms, total, available, occupied, filters, refresh, loading, error } = useNursingRooms();
</script>

<style lang="less">
	.infant-room-container {
		height: 100%;
		display: flex;
		flex-direction: column;
		background-color: #f4f5f9;
		position: relative;

		> .head {
			height: 45px;
			background: #ffffff center no-repeat;
			border-bottom: 1px solid #eee;
			background-size: cover;
			padding: 0 20px;
			display: flex;
			align-items: center;

			> .top {
				display: flex;

				width: 100vw;
				align-items: center;
				// box-sizing: content-box;
				justify-content: space-between;

				> .back {
					color: #333;

					display: flex;
					align-items: center;
					justify-content: center;
					position: relative;
					z-index: 2;

					> .brt-icon {
						font-size: 16px;
						margin-top: 1px;
					}

					&:active {
						opacity: 0.7;
					}
				}

				> .content {
					height: 100%;
					display: flex;
					align-items: center;
					justify-content: center;
					position: absolute;
					height: 45px;
					left: 45px;
					right: 45px;
					top: 0;
					color: #333;

					font-size: 15px;
				}

				> .right {
					> .refresh {
						display: flex;
						align-items: center;
						justify-content: center;
						width: 35px;
						height: 35px;
						border-radius: 50%;
						background-color: fade(#ffffff, 20%);
						color: #333;

						> .brt-icon {
							font-size: 16px;
							margin-top: 1px;
						}

						&:active {
							opacity: 0.7;
						}
					}
				}
			}
		}

		> .total {
			display: flex;
			padding: 16px;
			background: white;
			gap: 8px;

			> .left {
				width: 90px;
				height: 80px;
				display: flex;
				align-items: center;
				justify-content: center;
				border-radius: 8px;
				background: #f9f9f9;
				padding: 20px;

				img {
					width: 100%;
				}
			}

			> .right {
				border-radius: 8px;
				flex: 1;
				background: #f9f9f9;
				height: 80px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 0 12px;

				.all {
					display: flex;
					align-items: center;
					gap: 6px;
					font-size: 12px;

					.count {
						background: rgba(232, 141, 122, 0.1);
						padding: 6px 8px;
						border-radius: 8px;
						display: flex;
						align-items: center;
						justify-content: center;
						min-width: 24px;
						font-size: 20px;
						color: #e88d7a;
					}
				}

				.occupy {
					display: flex;
					flex-direction: column;
					gap: 4px;

					.items {
						display: flex;
						font-size: 12px;
						background: white;
						border-radius: 20px;
						padding: 6px 10px;
					}
				}
			}
		}

		> .body {
			flex: 1;
			display: flex;
			flex-direction: column;
			min-height: 1px;
			margin-top: 8px;

			> .content {
				flex: 1;
				min-height: 1px;
				overflow-y: auto;
				-webkit-overflow-scrolling: touch;
				padding-bottom: 15px;

				ul {
					> li {
						margin: 12px;
					}

					> .empty {
						text-align: center;
						padding: 15px 0;
						color: #999999;
					}
				}
			}
		}
	}
</style>
