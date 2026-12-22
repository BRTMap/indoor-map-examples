import { shallowRef } from "vue";
import { defineStore } from 'pinia';
import Config from "@/config";
// api
import {
	getProject,
	getProduct,
	getSystemConfig,
	getLocateNavigateConfig
} from "@/api";

// 获取应用产品ID
function getProductId(applications, code) {
	return applications.find(item => item.code === code)?.id;
}

// 设置项目标题，并同步到同源的外层页面。
function setTitle(title) {
	if (!title) return;
	document.title = title;

	const view = document.defaultView;
	if (!view || view.top === view) return;

	try {
		view.top.document.title = title;
	} catch (error) {
		// 跨域 iframe 无权访问外层页面，当前页标题仍然生效。
		if (error.name !== 'SecurityError') throw error;
	}
}

// use app store
export const useAppStore = defineStore('app', () => {


	// 项目信息
	const project = shallowRef(null);
	// 产品信息
	const product = shallowRef(null);
	// 产品系统设置
	const system = shallowRef(null);
	// Typed online location / walk / drive settings for the selected environment.
	const locateNavigate = shallowRef(null);
	// 项目ID
	const projectId = shallowRef(null);
	// 产品ID
	const productId = shallowRef(null);

	// 初始化全局设置
	const initGlobalSetting = async () => {
		locateNavigate.value = null;

		// 项目信息 ***************************************************************
		project.value = (await getProject())?.result;
		if (!project.value) {
			console.log('未查到相关项目!')
			return;
		}
		setTitle(project.value.name);
		//
		const { id, applications, state } = project.value;
		// 项目已关闭
		if (state === 'CLOSED') {
			console.log('项目已关闭')
			return;
		}
		// 项目ID
		projectId.value = id;
		// 应用产品ID
		productId.value = getProductId(applications, Config.baseCode);
		//
		// 产品信息 ***************************************************************
		product.value = (await getProduct(productId.value))?.result;
		if (!product.value) {
			console.log('未查到相关产品!')
			return;
		}
		// 状态  到期时间  项目ID
		const { state: productState, expireTime } = product.value;
		// 产品已关闭
		if (productState === 'CLOSED') {
			console.log('产品已关闭')
			return;
		}
		// 产品已到期
		if (expireTime !== null && expireTime < Date.now()) {
			console.log('产品已到期')
			return;
		}
		//
		// 系统设置 ***************************************************************
		system.value = (await getSystemConfig(productId.value))?.result;
		// Resolve the environment and current c-client product before SDK initialization.
		locateNavigate.value = await getLocateNavigateConfig(productId.value);
	};
	//
	return {

		project,
		product,
		system,
		locateNavigate,
		projectId,
		productId,
		// init global setting
		initGlobalSetting
	};
});
