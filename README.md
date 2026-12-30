# Vue 3 室内地图、室内定位与室内导航.智石科技

简体中文 · [English](README.en.md)　·　[智石科技官网](https://brtbeacon.cn/)

**从“我在哪一层”到“怎么走到目的地”**，这个 Vue 3 移动端示例用 BRT JavaScript SDK 把室内定位接入路线规划。地图随手机定位更新位置、楼层和朝向。搜索店铺或公共设施后，可以从当前位置出发，也可以另选起点，规划跨楼层路线。

[智石科技](https://brtbeacon.cn/next/about)提供室内地图、定位与导航服务。相关产品见[智石导航 H5 版](https://brtbeacon.cn/next/nav_h5)。

## 人员定位和室内导航如何配合？

这里的**人员定位**指在地图上显示当前用户本人的位置。接入现场定位服务后，[定位模块](src/brtmap/location/index.js)接收手机的位置和朝向，[路线面板](src/components/map-route-planning/Index.vue)将“我的位置”作为可选起点。管理人员若需要查看多人分布或按区域查找员工，可另行接入[智石人员定位方案](https://brtbeacon.cn/next/solution/personnelLocation)。

在医院，患者可以按科室查找诊区。在展馆，观众可以用手机查找展位，或在入口导引屏上规划路线。在商场，顾客可以按品牌查找门店，购物后再用反向寻车功能找到停车位置。

## 线上体验

<p align="center">
  <strong>移动端应用</strong><br>
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/index.html"><img src="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/readme/qr/indoor-map-brtmap.png" width="212" alt="室内地图与路线规划体验二维码"></a><br>
  <a href="https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/index.html">https://brtmap.com/workspace/users/jianhaoyu-ai/BRTMap/indoor-map-examples/index.html</a>
</p>

## 按场景查看源码

以下三个场景仓库均为私有仓库，请使用已获授权的 GitHub 账号访问。

| 选择示例 | 适合解决的问题 |
| --- | --- |
| [医院科室导航](https://github.com/BRTMap/hospital-indoor-navigation) | 从科室目录筛选楼层并定位到诊区 |
| [会展地图与展位查找](https://github.com/BRTMap/exhibition-indoor-map) | 对比手机端展位搜索与导引屏展厅目录 |
| [商场导航与品牌导购](https://github.com/BRTMap/mall-indoor-map) | 按楼层或业态筛选门店，规划到店路线，购物后反向寻车 |

## 源码入口

| 源码入口 | 阅读重点 |
| --- | --- |
| [src/modules/search/Index.vue](src/modules/search/Index.vue) | 搜索地点并查看当前项目的搜索历史。 |
| [src/brtmap/map/poi-click.js](src/brtmap/map/poi-click.js) | 查看用户点选地图兴趣点（POI）后如何处理选中对象。 |
| [src/components/map-route-planning/Index.vue](src/components/map-route-planning/Index.vue) | 查看路线面板如何接收起点和终点。 |
| [src/brtmap/map/route.js](src/brtmap/map/route.js) | 跟踪 `setStart`、`setEnd`、`routePlanning` 和退出规划时的视图恢复。 |
| [src/brtmap/location/index.js](src/brtmap/location/index.js) | 检查定位初始化和位置更新。 |
| [src/brtmap/navigation/index.js](src/brtmap/navigation/index.js) | 查看导航实例的创建、设置和销毁。 |

## 所需支持

接入自己的场馆时，登录[智石开放平台](https://open.brtmap.com)，在「建筑与地图 → 建筑管理」获取目标建筑的 `buildingID` 和对应的有效 `token`。

| 开发文档 | 接入说明 |
| --- | --- |
| [BRTMap · 室内地图](https://help.brtmap.com/docs/js/brtmap/BRTMAP.html) | 加载地图 SDK 的脚本和样式，准备有明确宽高的地图容器，再用 `brtmap.Map` 初始化地图。 |
| [BRTLoc · 室内定位](https://help.brtmap.com/docs/js/brtloc/BRTLOC.html) | 手机端使用实时定位时，创建 `brtloc.Location`，监听 `location` 获取位置、`compass` 获取朝向。微信小程序、支付宝小程序和原生 App 的 H5 接入方式见文档。 |

跨楼层导航需要场馆路网连通各楼层，并标明楼梯、电梯等通行点。使用“我的位置”作为起点时，还需接入现场定位服务。

## 本地运行

使用 Node.js 22 和 npm。

```sh
npm ci
npm run dev
```

在工程目录执行 `npm run build` 生成 `dist/`，运行 `npm run preview` 预览构建结果。

## 联系方式

如需室内地图制作、跨楼层路网配置或现场定位接入，请邮件联系 [cloud@brtbeacon.com](mailto:cloud@brtbeacon.com?subject=BRTMap%20-%20Indoor%20Mapping%20Inquiry)，或用微信扫描下方二维码添加好友。添加时请备注 **BRTMap + 项目类型**，例如「BRTMap 展馆导览」。

<img src="https://raw.githubusercontent.com/BRTMap/.github/main/profile/codex-clipboard-8cf5e88d-306d-4590-93f9-7828b750b506.png" alt="微信添加好友二维码" width="240" />

## 合作品牌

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

## 使用与授权

本仓库的原创示例应用源码采用 [Apache License 2.0](LICENSE)。遵守协议即可使用、修改和分发这些代码，包括用于商业项目。再分发时，请按协议第 4 条附上协议副本、标明修改过的文件，并保留适用的声明。署名信息见 [NOTICE](NOTICE)。

开源授权仅涵盖上述源码。使用其他资源时，请分别确认授权范围。

- BRTMap 地图、定位和导航 SDK，以及建筑地图、兴趣点（POI）数据和在线服务，适用各自的授权条款。部署时请使用自己获授权的 API 密钥和访问令牌。
- BRTMap 和其他品牌的名称、商标及标识归各自权利人所有。使用品牌标识须遵守相应的商标规则。
- 图片、视频、字体等素材及第三方依赖适用各自的许可条款。
