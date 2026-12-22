import request from '@/api/request';

export function searchBrandPois(projectId, buildingId, params) {
  return request.post(`/map-poi/${projectId}/${buildingId}/public/hot/v2/search/poi`, params, { brandList: true });
}
