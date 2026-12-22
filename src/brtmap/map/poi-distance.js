import { $locatePoint } from '@/brtmap/location';

// Preserve the brand list's planar distance ordering when a real location exists.
export function sortPoisByLocation(pois, sort = 2) {
  const point = $locatePoint;
  if (!point || point.x == null || point.y == null || !Number.isFinite(Number(point.x)) || !Number.isFinite(Number(point.y))) return pois;
  const extended = pois.map(poi => {
    if (poi.LABEL_X == null || poi.LABEL_Y == null) return poi;
    const x = Number(poi.LABEL_X);
    const y = Number(poi.LABEL_Y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return poi;
    let distance = Math.ceil(Math.hypot(x - Number(point.x), y - Number(point.y)));
    if (poi._floorHeight && point.floor != null && poi.FLOOR_NUMBER != null) {
      const a = point.floor === 'all' ? 0 : Number(point.floor);
      const b = poi.FLOOR_NUMBER === 'all' ? 0 : Number(poi.FLOOR_NUMBER);
      if (Number.isFinite(a) && Number.isFinite(b)) distance += (Math.abs(a - b) - (a * b < 0 ? 1 : 0)) * Number(poi._floorHeight);
    }
    return { ...poi, DISTANCE: distance, DISTANCE_UNIT: distance < 1000 ? `${distance}m` : `${Math.ceil(distance / 1000)}km` };
  });
  if (sort === 1) return extended;
  return extended.sort((a, b) => {
    if (!Number.isFinite(a.DISTANCE)) return Number.isFinite(b.DISTANCE) ? 1 : 0;
    if (!Number.isFinite(b.DISTANCE)) return -1;
    return sort === 3 ? b.DISTANCE - a.DISTANCE : a.DISTANCE - b.DISTANCE;
  });
}
