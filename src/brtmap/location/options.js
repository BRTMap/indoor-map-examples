// Translate backend names to the Location SDK's actual option names.
export function getOnlineLocationOptions(settings = {}) {
  const { gps, gpsFloor, gnss, gnssPriority, aoa, aoaProvider, routeSnap, snapDistance, ...options } = settings;
  if (gps !== undefined) options.GPS = gps && gpsFloor != null ? { floor: gpsFloor === 'all' ? 'all' : Number(gpsFloor) } : gps;
  if (gnss !== undefined) options.GNSS = gnss && gnssPriority !== undefined ? { priority: gnssPriority } : gnss;
  if (aoa !== undefined) options.AOA = aoa && aoaProvider ? { provider: aoaProvider } : aoa;
  if (routeSnap !== undefined) options.routeSnap = routeSnap && snapDistance !== undefined ? { snapDistance } : routeSnap;
  return options;
}
