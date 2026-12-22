import menu01 from "@/assets/home/menu-01.png";
import menu02 from "@/assets/home/menu-02.png";
import menu03 from "@/assets/home/menu-03.png";
import menu04 from "@/assets/home/menu-04.png";
import menu05 from "@/assets/home/menu-05.png";
import menu06 from "@/assets/home/menu-06.png";

export const commonFunctions = [
  { key: 'map', label: 'home.mapNavigation', path: '/map' },
  { key: 'brand', label: 'home.brandSearch', path: '/brand-list' },
  { key: 'parking', label: 'home.findCar', path: '/find-car' },
  { key: 'baby', label: 'home.babyService', path: '/nursing-room' },
].map((item, index) => ({ ...item, icon: item.icon || `//brtmap.com/prod/nav/app/v5/assets/images/home/menu${index + 1}.png` }));

export const entryItems = [
  {
    key: "exhibition",
    icon: menu01,
    label: { zh: "展区", en: "Exhibition" },
    action: "tabs",
  },
  {
    key: "map",
    icon: menu02,
    label: { zh: "地图", en: "Map" },
    route: { path: "/map" },
  },
  {
    key: "food",
    icon: menu03,
    label: { zh: "餐饮", en: "Food" },
    route: { path: "/map", query: { searchVisible: "1", pageSource: "home", searchText: "餐饮", searchType: "1" } },
  },
  {
    key: "info",
    icon: menu04,
    label: { zh: "咨询点", en: "INFO" },
    route: { path: "/map", query: { searchVisible: "1", pageSource: "home", searchText: "咨询点", searchType: "1" } },
  },
  {
    key: "hotelBus",
    icon: menu05,
    label: { zh: "酒店巴士", en: "Hotel Bus" },
    route: { path: "/map", query: { searchVisible: "1", pageSource: "home", searchText: "酒店巴士", searchType: "1" } },
  },
  {
    key: "bus",
    icon: menu06,
    label: { zh: "电瓶车", en: "Shuttle" },
    action: "bus",
  },
  {
    key: "vip",
    icon: menu01,
    label: { zh: "VIP服务", en: "VIP Service" },
    route: { path: "/map", query: { searchVisible: "1", pageSource: "home", searchText: "VIP服务", searchType: "1" } },
  },
  {
    key: "more",
    icon: menu02,
    label: { zh: "更多", en: "More" },
    action: "more",
  },
];

export const moreItems = [
  ...entryItems.filter((item) => item.key !== "more"),
  {
    key: "emergency",
    icon: menu03,
    label: { zh: "应急", en: "Emergency" },
    route: { path: "/map", query: { openEscapeRoute: "1" } },
  },
  {
    key: "share",
    icon: menu04,
    label: { zh: "共享", en: "Share" },
    action: "share",
  },
  {
    key: "emptyParkingNav",
    icon: menu06,
    label: { zh: "空车位导航", en: "Empty Parking" },
    route: { path: "/empty-parking-nav" },
  },
  {
    key: "collection",
    icon: menu01,
    label: { zh: "收藏", en: "Collection" },
    route: { path: "/collection" },
  },
  {
    key: "findCar",
    icon: menu05,
    label: { zh: "停/寻车", en: "Find Car" },
    route: { path: "/find-car" },
  },
];
