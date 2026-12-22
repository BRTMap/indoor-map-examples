import request from "@/api/request"

export function getHomeBanners(productId) {
  if (!productId) throw new Error('Missing c-client product configuration');
  return request(`/c-client/h5-template/product/${encodeURIComponent(productId)}/banner/list`)
}

export function getSearchTerms(projectId = "") {
  return request(`/map-nav/atom/projects/${projectId}/search-terms`)
}

export function getHotSelected(projectId = "", buildingId = "", key = "2", config = {}) {
  return request(`/map-poi/${projectId}/${buildingId}/public/hot/selected/${key}`, config)
}

export function extractDestinations(projectId = "", formData) {
  return request.post(`/map-nav/atom/projects/${projectId}/audios:extractsDestinations`, formData, {
    headers: {
      "Content-Type": "application/octet-stream",
    },
  })
}
