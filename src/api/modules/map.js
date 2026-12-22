import Config from "@/config";
import request from "@/api/request";

const isAbsoluteURL = (url = "") => /^(https?:)?\/\//.test(url);

export function searchMapPois(projectId = "", params = {}) {
  return request.post(`/map-nav/es/projects/${projectId}/pois:search`, params);
}

export function searchHotPois(projectId = "", buildingId = "", params = {}) {
  return request.post(`/map-poi/${projectId}/${buildingId}/public/hot/search/poi`, params);
}

export function getPoiDetail(projectId = "", buildingId = "", poiId = "") {
  if (!projectId || !buildingId || !poiId) return Promise.resolve(null);
  return request(`/map-poi/${projectId}/${buildingId}/search/poi/${poiId}`);
}

export function getMapModels(buildingId = "", updateTime = Date.now()) {
  if (!buildingId) return Promise.resolve([]);

  const fileURL = Config.filesURL;
  const environment = window.location.hostname.includes("b-test") ? "t" : "p";
  const timestamp = updateTime ?? Date.now();
  const url = `${fileURL}/resource/editor/${encodeURIComponent(buildingId)}/model/${environment}/map-models.json?t=${timestamp}`;

  return request(url).then((response) => (response?.records || []).map((item) => ({
    ...item,
    buildingID: item.buildingID || buildingId,
    model_url: item.model_url && !isAbsoluteURL(item.model_url)
      ? `${fileURL}/${item.model_url.replace(/^\/+/, "")}`
      : item.model_url,
  })));
}

export function getMapStickers(buildingId = "", updateTime = Date.now()) {
  if (!buildingId) return Promise.resolve([]);

  const fileURL = Config.filesURL;
  const environment = window.location.hostname.includes("b-test") ? "t" : "p";
  const timestamp = updateTime ?? Date.now();
  const root = `${fileURL}/resource/editor/${encodeURIComponent(buildingId)}/st/${environment}`;

  return request(`${root}/map-stickers.json?t=${timestamp}`).then((response) => (response?.datas || []).map((item) => ({
    ...item,
    buildingID: item.buildingID || buildingId,
    extendStr: typeof item.extendStr === "string" ? JSON.parse(item.extendStr) : item.extendStr,
    image: item.image && !isAbsoluteURL(item.image)
      ? `${root}/${item.image.replace(/^\/+/, "")}`
      : item.image,
  })));
}

export async function searchPoiRegions(projectId, params) {
  const regions = new Map();
  const pageSize = 100;
  let pageNo = 0;
  let pageTotal;
  do {
    const response = await searchMapPois(projectId, { ...params, pageNo, pageSize });
    const result = response?.result;
    if (response?.code !== 0 || !Array.isArray(result?.content)) {
      throw new Error(response?.message || "POI search failed");
    }

    for (const poi of result.content) {
      const { REGION_ID, REGION_NAME, REGION_EN, FLOOR_ID, FLOOR_NAME } = poi;
      if (!REGION_ID || !REGION_NAME) continue;
      if (!regions.has(REGION_NAME)) {
        regions.set(REGION_NAME, { name: REGION_NAME, nameEn: REGION_EN, regionIds: [], floors: [] });
      }
      const region = regions.get(REGION_NAME);
      if (!region.regionIds.includes(REGION_ID)) region.regionIds.push(REGION_ID);
      if (FLOOR_ID && !region.floors.some(floor => floor.id === FLOOR_ID)) {
        region.floors.push({ id: FLOOR_ID, name: FLOOR_NAME });
      }
    }
    pageTotal = result.pageTotal;
    pageNo += 1;
  } while (pageNo < pageTotal);
  return [...regions.values()];
}
