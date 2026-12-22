import request from "@/api/request";

export function getParkingSpaces(productId = "") {
  if (!productId) return Promise.resolve(null);
  return request(`/find-car/atom/products/${productId}/spaces?floorId=&status=`);
}

export function getParkedCars(productId = "", plateNo = "") {
  if (!productId || !plateNo) return Promise.resolve(null);
  return request(`/find-car/atom/products/${productId}/cars?plateNo=${encodeURIComponent(plateNo)}`);
}

export function getParkingFacilities(productId = "") {
  if (!productId) return Promise.resolve(null);
  return request(`/find-car/atom/products/${productId}/facilities-spaces`);
}

export function getNearbyParkingSpaces(productId = "", params = {}) {
  if (!productId) return Promise.resolve(null);
  const { x = "", y = "", floor = "", pageSize = 60 } = params;
  return request(`/find-car/atom/products/${productId}/spaces:findNearbyIdleSpaces?calcMethod=STRAIGHT_LINE&floor=${floor}&pageSize=${pageSize}&x=${x}&y=${y}`);
}

export function recommendIdleSpaceNearbyFacility(productId = "", params = {}) {
  if (!productId || !params.poiId) return Promise.resolve(null);
  return request.post(`/find-car/atom/products/${productId}/spaces:recommendIdleSpaceNearbyFacility?userId=${params.userId || ""}&poiId=${params.poiId}`, {
    calcMethod: "ROUTE_VEHICLE",
    ...params,
  });
}
