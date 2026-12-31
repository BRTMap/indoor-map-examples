# BRTMap 室内地图与跨楼层导航 · Vue 3 H5 示例

[English](README.en.md) · [在线体验](#demos) · [接入说明](#setup) · [联系方式](#联系方式)

在手机上找店、选楼层、规划路线。这个 Vue 3 示例展示了如何用 BRTMap JavaScript SDK 把兴趣点（POI）搜索、室内地图和模拟导航连在一起。

**[打开通用室内导航](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/index.html)** · [智石 H5 导航](https://brtbeacon.cn/next/nav_h5)

<a name="demos"></a>

## 行业功能与在线体验

| 在线体验 | 可以试什么 | 扫码 |
| --- | --- | --- |
| [通用室内导航](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/index.html) | 搜索店铺或公共设施，手选起点，预览跨楼层路线并启动模拟导航。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/qr/indoor-map-brtmap.png) |
| [医院导诊](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/hospital-indoor-navigation/index.html) | 按科室和楼层筛选，试搜「儿科中心」，将 F1 的诊区设为终点。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/hospital-indoor-navigation/readme/qr/hospital-indoor-navigation-brtmap.png) |
| [会展导览](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/exhibition-indoor-map/mobile/index.html) | 搜索展位、展厅或出入口，试搜「1号馆」并查看所在楼层。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/exhibition-indoor-map/readme/qr/exhibition-indoor-map-mobile-brtmap.png) |
| [会展导引屏](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/exhibition-indoor-map/kiosk/index.html) | 在触摸屏查餐饮和服务设施，规划路线后扫码带到手机。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/exhibition-indoor-map/readme/qr/exhibition-indoor-map-kiosk-brtmap.png) |
| [商场电子导购](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/mall-indoor-map/index.html) | 按区域、楼层、品类或首字母找店，试搜 NIKE 并查看门店位置。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/mall-indoor-map/readme/qr/mall-indoor-map-brtmap.png) |
| [停车场反向寻车](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-parking-navigation/index.html) | 输入部分车牌查看 5 条模拟结果，输入完整车牌看详情，将车位设为终点。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/demos/indoor-parking-navigation-brtmap.png) |
| [文旅语音导览](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-audio-guide/index.html) | 在地图上找观鸟屋、实验区和缓冲区。随行讲解需要配置音频与现场触发条件。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/demos/indoor-audio-guide-brtmap.png) |
| [通用横屏](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-kiosk/landscape/index.html) | 按品牌查门店，从固定安装点规划路线，扫码转到手机。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/demos/indoor-map-kiosk-landscape-brtmap.png) |
| [通用竖屏](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-kiosk/portrait/index.html) | 在竖屏上浏览分类、查找公共设施，打开详情并查看到达路线。 | [二维码](https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/demos/indoor-map-kiosk-portrait-brtmap.png) |

点击场景直接打开应用。电脑上可点「二维码」后用手机扫码。会展和通用导引屏建议在对应方向的大屏浏览。

<p align="center">
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/hospital-indoor-navigation/index.html"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/demos/hospital-directory.jpg" alt="医院导诊" width="24%"></a>
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/exhibition-indoor-map/mobile/index.html"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/demos/exhibition-mobile.jpg" alt="会展导览" width="24%"></a>
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/mall-indoor-map/index.html"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/demos/mall-map.jpg" alt="商场电子导购" width="24%"></a>
</p>

## 试一条路线

试搜店铺或公共设施，先手选一个起点，再选另一楼层的终点。路线生成后点击「模拟导航」。首页的车位寻车使用模拟车辆信息，母婴服务可查看哺乳间状态。

接入现场定位后，地图可显示本人位置、楼层和朝向，并可用「我的位置」作为起点。查看多人分布请参考[人员定位方案](https://brtbeacon.cn/next/solution/personnelLocation)。

<a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/index.html"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/qr/indoor-map-brtmap.png" alt="通用室内导航体验二维码" width="156"></a>

## 行业开源示例

本仓库提供通用移动端源码。以下五个行业示例的原创应用源码也已按 [Apache License 2.0](LICENSE) 开源。SDK、地图数据和在线服务分别适用各自的授权条款。

[医院导诊](https://github.com/BRTMap/hospital-indoor-navigation) · [会展导览](https://github.com/BRTMap/exhibition-indoor-map) · [商场电子导购](https://github.com/BRTMap/mall-indoor-map) · [文旅语音导览](https://github.com/BRTMap/indoor-audio-guide) · [停车场反向寻车](https://github.com/BRTMap/indoor-parking-navigation)

<a name="setup"></a>

## 接入自己的建筑

从[智石开放平台](https://open.brtmap.com)的「建筑与地图 → 建筑管理」核对建筑 ID 和地图访问令牌。

[地图 API](https://help.brtmap.com/docs/js/brtmap/BRTMAP.html) · [室内定位](https://help.brtmap.com/docs/js/brtloc/BRTLOC.html) · [SDK 交互示例](https://help.brtmap.com/online-example-threejs/index.html) · [智石科技官网](https://brtbeacon.cn/)

还没有项目配置？可以先在线体验，或[申请试用配置](#联系方式)。

## 本地运行

使用 Node.js 22 和 npm。

```sh
npm ci
npm run dev
```

在工程目录执行 `npm run build` 生成 `dist/`，运行 `npm run preview` 预览构建结果。

## 源码入口

| 源码入口 | 阅读重点 |
| --- | --- |
| [src/modules/search/Index.vue](src/modules/search/Index.vue) | 搜索地点并查看当前项目的搜索历史。 |
| [src/brtmap/map/poi-click.js](src/brtmap/map/poi-click.js) | 查看用户点选地图兴趣点（POI）后如何处理选中对象。 |
| [src/components/map-route-planning/Index.vue](src/components/map-route-planning/Index.vue) | 查看路线面板如何接收起点和终点。 |
| [src/brtmap/map/route.js](src/brtmap/map/route.js) | 跟踪 `setStart`、`setEnd`、`routePlanning` 和退出规划时的视图恢复。 |
| [src/brtmap/location/index.js](src/brtmap/location/index.js) | 检查定位初始化和位置更新。 |
| [src/brtmap/navigation/index.js](src/brtmap/navigation/index.js) | 查看导航实例的创建、设置和销毁。 |
| [模拟寻车](src/views/find-car/demoCars.js) | 查看部分车牌如何补全为 5 个模拟结果。 |

## 常见问题

**没有现场定位也能体验吗？**

可以。选择地图上已有的地点作起点，选择另一楼层的店铺作终点，再启动模拟导航。跨楼层路线需要已连通的楼梯或电梯路网。

**能用自己的图纸吗？**

可用 CAD 或楼层平面图评估地图制作。请同时准备楼层名称、地点清单和跨楼层通道信息。现场定位需要另行评估终端环境和部署条件。

**能否接入现有应用？**

可先用 H5 验证选点与路线，再确认业务系统的科室、展位、门店或车位编号与地图 POI 的对应关系。微信小程序、支付宝小程序和原生 App 的定位接入见[定位文档](https://help.brtmap.com/docs/js/brtloc/BRTLOC.html)。

**部署和费用如何评估？**

咨询时请注明场景、建筑面积、楼栋和楼层数量、终端类型、定位需求及部署方式。地图制作、在线服务和现场部署需按项目确认。

**停车场与文旅如何接入？**

正式寻车需要停车系统将车牌关联到车位，再匹配地图上的车位 POI。文旅随行讲解需要把音频、楼层和触发范围关联到讲解点。蓝牙触发还需要现场信标和支持信标事件的终端。

<a name="项目咨询"></a>

## 联系方式

如需室内地图制作、跨楼层路网配置或现场定位接入，请邮件联系 [cloud@brtbeacon.com](mailto:cloud@brtbeacon.com)，或用微信扫描下方二维码添加好友。添加时请备注 **BRTMap + 项目类型**，例如「BRTMap 展馆导览」。

<img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/assets/indoor-map-examples/docs/readme/wechat.png" alt="微信添加好友二维码" width="240" />

## 使用与授权

本仓库的原创示例应用源码采用 [Apache License 2.0](LICENSE)。遵守协议即可使用、修改和分发这些代码，包括用于商业项目。再分发时，请按协议第 4 条附上协议副本、标明修改过的文件，并保留适用的声明。署名信息见 [NOTICE](NOTICE)。

开源授权仅涵盖上述源码。使用其他资源时，请分别确认授权范围。

- BRTMap 地图、定位和导航 SDK，以及建筑地图、兴趣点（POI）数据和在线服务，适用各自的授权条款。部署时请使用自己获授权的 API 密钥和访问令牌。
- BRTMap 和其他品牌的名称、商标及标识归各自权利人所有。使用品牌标识须遵守相应的商标规则。
- 图片、视频、字体等素材及第三方依赖适用各自的许可条款。

<details>
<summary>智石科技合作品牌</summary>

<table>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-01.png" width="72" alt="华润"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-02.jpg" width="110" alt="银泰百货"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-03.jpg" width="110" alt="万达广场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-04.jpg" width="76" alt="奥特莱斯"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-05.jpg" width="106" alt="华侨城"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-06.jpg" width="110" alt="广州国际医药港"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/onepark.png" width="110" alt="湾悦城"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-08.jpg" width="96" alt="大悦城"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-09.jpg" width="110" alt="万科"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-10.jpg" width="88" alt="海雅缤纷城"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-11.jpg" width="110" alt="万象天地"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-12.png" width="53" alt="壹方城"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-13.jpg" width="103" alt="立秀宝"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-14.jpg" width="107" alt="九方"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-15.jpg" width="54" alt="华南城"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-16.jpg" width="110" alt="德汇"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-17.jpg" width="70" alt="建发集团"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-18.jpg" width="95" alt="V city"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-19.jpg" width="72" alt="杭州大厦501"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-20.jpg" width="110" alt="家汇生活广场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-21.png" width="91" alt="义乌小商品城"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-22.jpg" width="91" alt="新鸿基地产"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-23.png" width="110" alt="华润时代广场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-24.png" width="91" alt="广铁集团"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/shanghai-metro.png" width="91" alt="上海地铁"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-26.png" width="93" alt="海口美兰国际机场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-27.png" width="58" alt="青岛胶东国际机场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-28.png" width="91" alt="长沙黄花国际机场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/shenzhen-metro.png" width="110" alt="深圳地铁"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-30.png" width="91" alt="铁科院"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-31.png" width="109" alt="成都铁路局"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/nanning-airport.png" width="110" alt="南宁吴圩国际机场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-33.jpg" width="110" alt="武汉铁路局"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-34.png" width="110" alt="金科智汇谷"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-35.jpg" width="91" alt="新加坡樟宜机场"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-36.png" width="110" alt="天安云谷"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/xian-olympic.png" width="110" alt="西安奥体中心"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-38.png" width="110" alt="烟台八角湾国际会展中心"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-39.png" width="110" alt="国际橡塑展"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/shenzhen-world.png" width="110" alt="深圳国际会展中心"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-41.png" width="110" alt="成都市文化馆"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-42.png" width="110" alt="南国书香节"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-43.png" width="110" alt="锦州市中心医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-44.png" width="110" alt="绵阳市中心医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-45.png" width="110" alt="兰州大学第一医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-46.png" width="110" alt="湖南省肿瘤医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/jinan-hospital.png" width="110" alt="济南市中心医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-48.png" width="110" alt="苍南县人民医院"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-49.png" width="110" alt="上海杨浦区市东医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-50.png" width="110" alt="海宁市中医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-51.png" width="110" alt="浙江省天台县人民医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-52.png" width="110" alt="榆林康复医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-53.png" width="110" alt="浙江省舟山医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-54.png" width="110" alt="上海杨浦区中医医院"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-55.png" width="110" alt="东胜区人民医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-56.png" width="110" alt="安徽省第二人民医院"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-57.png" width="110" alt="医数通"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-58.jpg" width="91" alt="心智医联"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-59.png" width="102" alt="香港城市大学"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-60.png" width="76" alt="香港理工大学"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/tongji.png" width="110" alt="同济大学"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-62.png" width="110" alt="无限极"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-63.png" width="110" alt="科拓停车"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-64.png" width="93" alt="海康威视"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-65.png" width="91" alt="慧聪网"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-66.png" width="91" alt="雷士照明"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-67.png" width="110" alt="艾科智泊"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-68.png" width="110" alt="富士智能"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-69.png" width="91" alt="格力"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-70.png" width="96" alt="博思高"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-71.png" width="91" alt="大华"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-72.png" width="91" alt="普华永道"></td>
  </tr>
  <tr>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-73.png" width="91" alt="立方"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-74.jpg" width="91" alt="华为"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/baidu.png" width="80" alt="百度"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/china-telecom.png" width="110" alt="中国电信"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/brand-77.png" width="110" alt="中国联通"></td>
    <td align="center" valign="middle" width="16%"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/partners/alibaba.png" width="91" alt="阿里巴巴"></td>
  </tr>
</table>

[智石科技官网 · 合作品牌](https://brtbeacon.cn/next/about#partners)

</details>
