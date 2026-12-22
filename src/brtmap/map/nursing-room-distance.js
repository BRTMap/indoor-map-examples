import { $locatePoint } from '@/brtmap/location';
import { Math as BrtMath } from 'brt-utils';

export function getNursingRoomDistance(point) {
  if (!point || !$locatePoint) return undefined;
  return ~~BrtMath.Distance(point, $locatePoint);
}
