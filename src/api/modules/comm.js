import request from '@/api/request';
export { getProject } from '../snapshot';

// 产品信息
export function getProduct(productId = "") {
  return request(`/c-client/h5-template/product/${productId}`)
}
// 系统设置
export function getSystemConfig(productId = "") {
  return request(`/c-client/h5-template/product/${productId}/config/system-config`)
}
// 导引屏路线的起点是机器屏位置。
export function getGuideScreenInfo(productId, screenId) {
  return request(`/guide-screen/h5-template/product/${encodeURIComponent(productId)}/guide-screen/${encodeURIComponent(screenId)}`);
}
// 地图配置
export function getMapConfig(productId = "") {
  return request(`/c-client/h5-template/product/${productId}/config/map`)
}
// 室外配置
export function getOutdoorConfig(productId = "") {
  return request(`/c-client/v5/product/${productId}/unibody-navigate/config`)
}
// 室内外路线中转点
export function getRouteWayPoints(productId = "") {
  return request(`/c-client/h5-template/product/${productId}/unibody-navigate/fixed-point`)
}

// 跨楼层设施导航图标
export function getCrossFloorImages(projectId = "") {
  return request(`/map-nav/atom/projects/${projectId}/cross-floor-facility-categories`)
}
