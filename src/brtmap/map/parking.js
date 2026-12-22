import { sortPoisByLocation } from './poi-distance';

export function parkingPoi(item) {
  const poi = item.poi || item;
  return {
    ...poi,
    POI_ID: poi.POI_ID || poi.poiId,
    NAME: poi.NAME || poi.name || poi.poiName,
    NAME_EN: poi.NAME_EN || poi.nameEn || poi.poiNameEn,
    FLOOR_NAME: poi.FLOOR_NAME || poi.floorName,
    FLOOR_ID: poi.FLOOR_ID || poi.floorId,
    FLOOR_NUMBER: poi.FLOOR_NUMBER ?? poi.floor,
    BUILDING_ID: poi.BUILDING_ID || poi.buildingId,
    LABEL_X: poi.LABEL_X ?? poi.x,
    LABEL_Y: poi.LABEL_Y ?? poi.y,
  };
}

export function parkingFloors(spaces, facilities = []) {
  const floors = new Map();
  const add = (poi) => {
    if (!poi.FLOOR_NAME) return null;
    if (!floors.has(poi.FLOOR_NAME)) floors.set(poi.FLOOR_NAME, {
      name: poi.FLOOR_NAME, id: poi.FLOOR_ID, number: poi.FLOOR_NUMBER, count: 0,
    });
    return floors.get(poi.FLOOR_NAME);
  };
  spaces.forEach((space) => {
    const floor = add(parkingPoi(space));
    if (floor && space.status !== 'OCCUPIED') floor.count += 1;
  });
  facilities.forEach((facility) => add(parkingPoi(facility)));
  return [...floors.values()].sort((a, b) => b.number - a.number);
}

export function parkingResults(items, facility = false) {
  return sortPoisByLocation(items.map((item) => ({
    ...parkingPoi(item),
    ...(facility ? { count: item.nearbyFreeSpaces?.filter((space) => space.status === 'IDLE').length ?? 0 } : {}),
  })));
}
