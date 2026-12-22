import components from "@/components";
import i18n from "@/i18n";

const isMapPage = () => {
  if (!window.__BRTAPP_MICRO_SERVICE__) return true;
  return window.__BRT_MICRO_SPA_CURRENT_ROUTE_PATH__ === "/map";
};

const canOpenPoiDetail = () => isMapPage();

const getPoiKey = (poi = {}) => poi.POI_ID || poi.ID || `${poi.BUILDING_ID || ""}-${poi.FLOOR_ID || poi.FLOOR_NUMBER || ""}-${poi.LABEL_X || poi.lng || ""}-${poi.LABEL_Y || poi.lat || ""}`;

const getDetail = (event, source) => {
  if (event?.getDetail) return event.getDetail();
  if (source?.getDetail) return source.getDetail();
  return Promise.resolve(source);
};

const showPoiDetail = async (event, source) => {
  const detail = await getDetail(event, source);
  if (!detail) return;
  detail.isDetail = true;
  components.hide("map-poi-intro");
  components.show("map-poi-detail", detail);
};

const showPoiIntro = async (event, source) => {
  const detail = await getDetail(event, source);
  if (!detail) return;
  components.hide("map-poi-detail");
  components.show("map-poi-intro", {
    ...detail,
    IS_WORLD_POI: detail.IS_WORLD_POI ?? true,
  });
};

export function bindPoiClick($map, $worldMap) {
  let disposed = false;
  let indoorClickTime = 0;
  let lastKey = "";
  let lastTime = 0;
  let searchVisible = false;
  let routePlanningSearchVisible = false;
  let navigating = false;
  let navigationEnded = false;
  const offList = [];

  const onSearchVisibleChange = (event) => {
    searchVisible = Boolean(event.detail);
  };
  const onRoutePlanningSearchVisibleChange = (event) => {
    routePlanningSearchVisible = Boolean(event.detail);
  };
  const onNavigationStart = () => {
    navigating = true;
    navigationEnded = false;
  };
  const onNavigationHide = () => {
    navigating = false;
  };
  const onNavigationEnded = () => {
    navigationEnded = true;
  };
  const onNavigationEndedClose = () => {
    navigationEnded = false;
  };
  window.addEventListener("map-search.visible", onSearchVisibleChange);
  window.addEventListener("map-route-planning.search-visible", onRoutePlanningSearchVisibleChange);
  window.addEventListener("map-navi.prepare", onNavigationStart);
  window.addEventListener("map-navi.start", onNavigationStart);
  window.addEventListener("map-navi.hide", onNavigationHide);
  window.addEventListener("map-navi.ended", onNavigationEnded);
  window.addEventListener("map-navi-ended.close", onNavigationEndedClose);

  const bind = (target, eventName, handler) => {
    target?.on?.(eventName, handler);
    offList.push(() => target?.off?.(eventName, handler));
  };

  const reportPoiError = (error) => {
    if (!disposed && canOpenPoiDetail()) $map?.emit?.("poi.detail-error", error);
  };

  const handleIndoorPoi = (event) => {
    if (searchVisible || routePlanningSearchVisible || navigating || navigationEnded) return;
    const source = event?.poi || event;
    const key = getPoiKey(source);
    const now = Date.now();
    indoorClickTime = now;
    if (!canOpenPoiDetail() || Number(source?.CATEGORY_ID) <= 800) return;
    if (key && key === lastKey && now - lastTime < 300) return;
    lastKey = key;
    lastTime = now;

    components.show("loading");
    if (components.hasVisible("map-route-planning")) {
      window.dispatchEvent(new CustomEvent("map-route-planning.poi-intro-show"));
      showPoiIntro(event, source).catch(reportPoiError).finally(() => components.hide("loading"));
      return;
    }
    showPoiDetail(event, source).catch(reportPoiError).finally(() => components.hide("loading"));
  };

  const handleWorldPoi = (event) => {
    if (searchVisible || routePlanningSearchVisible || navigating || navigationEnded || Date.now() - indoorClickTime < 500 || !canOpenPoiDetail() || !event?.getDetail) return;
    components.show("loading");
    showPoiIntro(event, event).catch(reportPoiError).finally(() => components.hide("loading"));
  };

  const handleRouteStopClick = ({ index, point, poi } = {}) => {
    if (!isMapPage()) return;
    const source = poi || point || {};
    const name = source?.name ?? point?.name;
    components.hide("map-poi-detail");
    components.show("map-poi-intro", {
      ...source,
      NAME: source.NAME || point?.NAME || (typeof name === "object" ? name.zh : name) || "",
      NAME_EN: source.NAME_EN || source.EN || point?.NAME_EN || point?.EN || (typeof name === "object" ? name.en : point?.nameEn) || "",
      CATEGORY_NAME: source.CATEGORY_NAME ?? point?.CATEGORY_NAME,
      CATEGORY_EN: source.CATEGORY_EN ?? point?.CATEGORY_EN,
      REGION_NAME: source.REGION_NAME ?? point?.REGION_NAME,
      REGION_EN: source.REGION_EN ?? point?.REGION_EN,
      ROOM_NUM: source.ROOM_NUM ?? point?.ROOM_NUM,
      LABEL_X: source.LABEL_X ?? point?.LABEL_X ?? point?.x,
      LABEL_Y: source.LABEL_Y ?? point?.LABEL_Y ?? point?.y,
      LNG: source.LNG ?? point?.LNG ?? point?.lng,
      LAT: source.LAT ?? point?.LAT ?? point?.lat,
      FLOOR_NUMBER: source.FLOOR_NUMBER ?? point?.FLOOR_NUMBER ?? point?.floor ?? point?.floorNumber ?? "all",
      BUILDING_ID: source.BUILDING_ID ?? point?.BUILDING_ID ?? point?.buildingID ?? point?.buildingId,
      FLOOR_NAME: source.FLOOR_NAME ?? point?.FLOOR_NAME ?? point?.floorName ?? "",
      isStopMark: true,
      stopIndex: index,
    });
  };

  bind($map, "poi.click", handleIndoorPoi);
  bind($worldMap, "poi.click", handleWorldPoi);

  return () => {
    disposed = true;
    window.removeEventListener("map-search.visible", onSearchVisibleChange);
    window.removeEventListener("map-route-planning.search-visible", onRoutePlanningSearchVisibleChange);
    window.removeEventListener("map-navi.prepare", onNavigationStart);
    window.removeEventListener("map-navi.start", onNavigationStart);
    window.removeEventListener("map-navi.hide", onNavigationHide);
    window.removeEventListener("map-navi.ended", onNavigationEnded);
    window.removeEventListener("map-navi-ended.close", onNavigationEndedClose);
    offList.forEach((off) => off());
  };
}
