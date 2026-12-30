export default {
  miniProgram: {
    invalidPage: '跳转地址必须是当前小程序内的页面路径',
    sdkUnavailable: '微信小程序 SDK 未正确加载，请重试',
    environmentTimeout: '微信桥接未就绪，请在小程序内重新打开页面',
    environmentFailed: '小程序环境检查失败：{detail}',
    notInMiniProgram: '当前页面不在微信小程序 web-view 中',
    navigateTimeout: '小程序跳转未收到响应，请检查控制台日志',
    navigateFailed: '小程序跳转失败：{detail}',
  },
  poiShare: {
    share: '分享',
    failed: '分享失败，请重试',
  },
  startup: {
    locateNavigateError: '定位导航配置加载失败，请检查网络或联系管理员',
    locateNavigateInvalid: '定位导航配置参数类型有误：{field}',
    signInvalid: "sign有误，请核实项目签名或联系管理员",
    loadError: "项目加载失败，请检查网络或联系管理员",
  },
	nursingRoom: { loading: "加载中…", error: "加载失败，请点击右上角刷新" },
	brandList: {
		back: "返回",
		allCategories: "全部分类",
		allFloors: "全部楼层",
		filtersError: "筛选项加载失败",
		loadError: "品牌列表加载失败",
		retry: "重试",
		more: "加载更多",
		noMore: "没有更多了",
	},
	//
	home: {
		title: "Home",
		searchPlaceholder: "查找店铺 / 车位号 / 公共设施",
		functions: "常用功能",
		facilities: "服务设施",
		mapNavigation: "地图导航",
		brandSearch: "品牌搜索",
		findCar: "车位寻车",
		babyService: "母婴服务",
		loading: "加载中…",
		bannerError: "轮播图加载失败",
		facilitiesError: "服务设施加载失败",
	},
	map: {
		poiDetailLoadError: "点位信息加载失败，请重试",
		collection: "我的收藏",
		history: "历史记录",
		clearHistory: "清除历史记录",
		setEnd: "设为终点",
		recommendError: "推荐项加载失败，请重试",

		search: "搜索",
		searchFailed: "搜索失败，请重试",
		title: "Map",
	}
}
