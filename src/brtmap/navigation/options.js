export const navigationNumberKeys = [
  'advanceDistance', 'locationSpeedScale', 'indicateDistance', 'earlyDistance',
  'yawDistance', 'yawDelayTime', 'ignoreSegmentDistance', 'altGpsInertanceMinSpeed',
  'inertanceSpeed', 'inertanceFps', 'inertanceStartNumber', 'beforeDistance',
  'ignoreEndedDistance', 'douglasIgnoreDistance', 'outdoorYawDistance', 'outdoorEarlyDistance',
  'outdoorIndicateDistance', 'outdoorBeforeDistance', 'changeRouteAutoMoveDistance',
  'compassRectifyDiffAngle', 'voiceSpeed', 'voiceColor',
];
export const navigationBooleanKeys = ['directionPlanning', 'lowRssiTip', 'lowGpsTip'];

export function hasNavigationMode(config, mode) {
  const settings = config?.[mode];
  return Boolean(settings && typeof settings === 'object' && Object.keys(settings).length);
}

export function resolveRouteMode(requested, config) {
  if (hasNavigationMode(config, requested)) return requested;
  if (hasNavigationMode(config, 'walk')) return 'walk';
  if (hasNavigationMode(config, 'drive')) return 'drive';
  return 'walk'; // Route calculation for simulation; does not enable walking navigation.
}

export function getOnlineNavigationOptions(settings = {}) {
  const options = {};
  for (const key of navigationNumberKeys) if (typeof settings[key] === 'number' && Number.isFinite(settings[key])) options[key] = settings[key];
  for (const key of navigationBooleanKeys) if (typeof settings[key] === 'boolean') options[key] = settings[key];
  if (typeof settings.voiceStatus === 'boolean') options.voice = settings.voiceStatus;
  return options;
}

export function getOnlineNavigationCamera(settings, options, map) {
  return {
    zoom: settings.initZoom ?? options.zoom ?? map?.getZoom?.(),
    pitch: settings.initPitch ?? options.pitch ?? map?.getPitch?.(),
  };
}

export function startSimulation(navigation, settings = {}) {
  if (settings.simulateInertanceSpeed !== undefined) {
    navigation.inertanceSpeed = settings.simulateInertanceSpeed;
  }
  if (typeof navigation.startNavi === 'function') navigation.startNavi(3);
  else navigation.simulate();
}
