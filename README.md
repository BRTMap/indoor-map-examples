# BRTMap Indoor Map Examples | 智石室内地图开发示例

**[在线体验 / Live examples][demo] · [JavaScript API][map] · [开发文档 / Developer docs][docs] · [English](#english)**

BRTMap 由智石科技维护。本仓库是室内地图开发示例的统一入口，涵盖楼层切换、兴趣点（POI）搜索、跨楼层路线规划、模拟导航和地图可视化。现阶段可在官方平台运行在线示例，在文档中查看 API 和参考代码。本仓库当前提供示例索引，尚未发布可克隆运行的项目源码。

## 示例索引

| 开发任务 | 可以验证什么 | 从哪里开始 |
| --- | --- | --- |
| 加载室内地图和切换楼层 | 在网页显示指定建筑，切换楼层并更新地图视图 | [室内地图 API][map] |
| 添加标记、信息窗和 POI 搜索 | 在地图上标出地点，按业务关键词查找设施 | [室内地图 API][map] |
| 跨楼层路线规划 | 选择不同楼层的起终点，检查经过的楼层及楼层连接点 | [地图与路线规划 API][map] |
| 模拟导航 | 沿已规划的路线观察位置和导航提示变化，便于进行演示 | [在线开发体验][demo] · [定位导航文档入口][docs] |
| 空间可视化 | 尝试点位标注与图层展示，用于展馆、园区或室内地图大屏 | [在线开发体验][demo] |

## 快速开始

1. 打开[在线开发体验][demo]，先验证目标能力。首次尝试可从地图加载、楼层切换和地点搜索开始。
2. 阅读[室内地图 JavaScript API][map]。接入自己的建筑时，需要有效的建筑 ID（`buildingID`）和地图访问 Token。建议让代码与文档使用同一 SDK 版本。
3. 演示路线时可使用模拟导航。接入现场实时定位时，需根据项目条件配置定位能力，并在目标场地验证效果。

## 使用自己的建筑地图

正在做医院导诊、展会导览、园区导视或地图可视化项目？欢迎[联系智石科技][contact]，沟通地图制作、路网配置或定位接入，也可通过[组织主页联系方式][wechat]扫码添加微信。来信可注明项目场景、楼栋和楼层数量、已有图纸格式，以及是否需要实时定位。

应用示例发布后以仓库所附许可证为准。SDK、建筑地图数据与在线服务适用各自的使用条款。

## English

This is the official index for BRTMap indoor mapping examples by BrightBeacon (智石科技). It links to runnable browser demos and API reference examples. Clone-and-run project source has yet to be published in this repository.

| Task | What to try | Resource |
| --- | --- | --- |
| Load a map and switch floors | Render a building and update the map when the selected floor changes | [Indoor Map JavaScript API][map] |
| Add markers and search points of interest | Mark locations and search facilities by name | [Indoor Map JavaScript API][map] |
| Plan a route across floors | Route between points on different floors and inspect floor transitions | [Map and routing API][map] |
| Simulate navigation | Follow a generated route and observe position and guidance updates | [Live examples][demo] · [Developer docs][docs] |
| Visualize indoor spaces | Explore map annotations and layers for venues, campuses, and dashboards | [Live examples][demo] |

Start with the [live examples][demo], then use the [JavaScript API reference][map] to integrate your own building. A valid building ID and map access token are required for building integration. Live positioning requires a site-specific setup and on-site validation.

For map production, routing, or positioning support for your own building, [email BrightBeacon][contact] or find our WeChat QR code in the [organization contact section][wechat]. Include your use case, the number of buildings and floors, available floor plans, and any live positioning requirements. SDKs, building data, and hosted services have separate usage terms.

**[BRTMap on GitHub][org] · [Company website][website] · [cloud@brtbeacon.com][contact]**

[demo]: https://help.brtmap.com/online-example-threejs/index.html
[docs]: https://help.brtmap.com/
[map]: https://help.brtmap.com/docs/js/brtmap/BRTMAP.html
[org]: https://github.com/BRTMap
[website]: https://www.brtbeacon.com/
[wechat]: https://github.com/BRTMap#%E8%81%94%E7%B3%BB%E6%96%B9%E5%BC%8F
[contact]: mailto:cloud@brtbeacon.com?subject=BRTMap%20-%20Indoor%20Map%20Examples
