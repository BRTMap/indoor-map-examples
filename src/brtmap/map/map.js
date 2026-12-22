import Config from '@/config';

function numeric(value) {
  if (value == null || value === '' || typeof value === 'boolean') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

// Translate /config/map fields to the current SDK's MapOptions.
export function getMapInitOptions(setting = {}, overrides = {}) {
  const options = {};
  const floorID = setting.initFloorId;
  if (floorID) options.floorID = floorID;
  const floorZoom = setting.floorInitZoom?.find(item => item.floorId === floorID)?.initZoom;
  const numbers = {
    zoom: floorZoom,
    pitch: setting.initPitch,
    heading: setting.initBearing,
    minZoom: setting.minMapZoom,
    maxZoom: setting.maxMapZoom,
  };
  for (const [key, value] of Object.entries(numbers)) {
    const number = numeric(value);
    if (number !== undefined) options[key] = number;
  }

  // Forward only documented MapOptions, not navigation/location/UI settings.
  for (const key of ['buildings', 'coordType', 'center', 'viewMode', 'floorMode', 'floorSpacing', 'visibilityMode', 'visibilityBuildings']) {
    if (setting[key] != null) options[key] = setting[key];
  }
  const labelStyle = { ...setting.labelStyle };
  if (setting.textColor) labelStyle.fontColor = setting.textColor;
  if (setting.textStroke) labelStyle.strokeColor = setting.textStroke;
  const fillStyle = { ...setting.fillStyle };
  const opacity = numeric(setting.threeDimensionalTransparency);
  if (opacity !== undefined) fillStyle.extrusionOpacity = opacity;
  return {
    ...options,
    ...overrides,
    labelStyle: { ...labelStyle, ...overrides.labelStyle },
    fillStyle: { ...fillStyle, ...overrides.fillStyle },
  };
}

export function configureMapSDK() {
  // Preserve the SDK's default baseURL in production, including when api has one.
  const api = { ...Config.cdns.map.api };
  delete api.baseURL;
  Object.assign(window.brtmap.Config, api);
}

export async function createMap(container, outdoorOpts, indoorOpts) {
  return {
    $worldMap: null,
    $map: new window.brtmap.Map(container, indoorOpts),
  };
}
