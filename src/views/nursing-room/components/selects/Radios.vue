<template>
	<div class="radio-list">
		<ul>
			<li :class="{ active: item.value === value }" v-for="(item, index) in data" @click="onChange(item)">
				<span>{{ $i18n.locale == "zh" ? item.label : item.labelEn ?? item.label }}</span>
				<i class="brt-icon brt-selected"></i>
			</li>
		</ul>
	</div>
</template>

<script>
export default {
	name: "Radios",
	props: {
		data: {
			type: Array,
			default: [],
		},
		value: {
			type: String,
			default: "",
		},
	},
	setup(props, context) {
		// on change
		const onChange = (item) => {
			context.emit("update:value", item.value);
			context.emit("on-change", item);
		};

		return {
			onChange,
		};
	},
};
</script>

<style scoped lang="less">
@import "../../styles/index.less";

.radio-list {
	li {
		height: 45px;
		display: flex;
		align-items: center;
		padding: 0 12px;
		border-bottom: 1px solid fade(#000000, 3%);
		color: #333333;
		font-size: 13px;
		position: relative;

		&:active {
			background-color: shade(#ffffff, 2%);
		}

		>.brt-icon {
			position: absolute;
			right: 12px;
			font-size: 20px;
			display: none;
		}

		&.active {
			color: @themeColor;
			font-weight: bold;

			>.brt-icon {
				display: block;
				font-weight: normal;
			}
		}
	}
}
</style>
