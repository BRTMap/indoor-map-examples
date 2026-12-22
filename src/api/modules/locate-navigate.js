import { GetSystem } from 'brt-utils';
import request from '@/api/request';
import i18n from '@/i18n';

const locationNumbers = new Set([
  'minRssi', 'maxRssi', 'kalmanMeasurementNoise', 'kalmanProcessNoise',
  'rssiToAccuracyNormal', 'rssiToAccuracyFactor', 'weightRssi', 'snapDistance',
  'inertanceStep', 'floorDelay', 'compassDelay', 'inertanceDelay', 'initAngle', 'dataPlaybackSpeed',
]);
const locationBooleans = new Set([
  'gps', 'gnss', 'gnssPriority', 'aoa', 'routeSnap', 'inertance',
  'enableLocateSmooth', 'disableOriginLocation', 'debug', 'collect', 'RSSI',
]);
const navigationNumbers = new Set([
  'earlyDistance', 'initZoom', 'initPitch', 'yawDistance', 'yawDelayTime',
  'advanceDistance', 'indicateDistance', 'ignoreSegmentDistance', 'simulateInertanceSpeed',
  'locationSpeedScale', 'inertanceSpeed', 'inertanceFps', 'inertanceStartNumber',
  'beforeDistance', 'ignoreEndedDistance', 'douglasIgnoreDistance',
  'outdoorYawDistance', 'outdoorEarlyDistance', 'outdoorIndicateDistance', 'outdoorBeforeDistance',
  'changeRouteAutoMoveDistance', 'altGpsInertanceMinSpeed', 'compassRectifyDiffAngle', 'voiceSpeed', 'voiceColor',
]);
const navigationBooleans = new Set(['voiceStatus', 'directionPlanning', 'lowRssiTip', 'lowGpsTip', 'keepRouteDirection']);

export function resolveLocateNavigateClient(system = GetSystem()) {
  return {
    // The API accepts ios/android only; desktop and Harmony clients use android.
    os: system.platform === 'ios' ? 'ios' : 'android',
    runtime: system.env === 'wechat' ? 'wechat' : 'devapp',
  };
}

function normalizeSection(section, name) {
  if (!section || typeof section !== 'object' || Array.isArray(section)) return undefined;
  const numbers = name === 'location' ? locationNumbers : navigationNumbers;
  const booleans = name === 'location' ? locationBooleans : navigationBooleans;
  const result = {};
  for (const [key, raw] of Object.entries(section)) {
    if (raw == null || (typeof raw === 'string' && !raw.trim())) continue;
    const value = typeof raw === 'string' ? raw.trim() : raw;
    if (numbers.has(key)) {
      if (!['number', 'string'].includes(typeof value) || !Number.isFinite(Number(value))) {
        throw new Error(i18n.global.t('startup.locateNavigateInvalid', { field: `${name}.${key}` }));
      }
      result[key] = Number(value);
    } else if (booleans.has(key)) {
      if (![true, false, 'true', 'false'].includes(value)) {
        throw new Error(i18n.global.t('startup.locateNavigateInvalid', { field: `${name}.${key}` }));
      }
      result[key] = value === true || value === 'true';
    } else if (name === 'location' && key === 'gpsFloor' && value !== 'all') {
      if (!['number', 'string'].includes(typeof value) || !Number.isFinite(Number(value))) {
        throw new Error(i18n.global.t('startup.locateNavigateInvalid', { field: `${name}.${key}` }));
      }
      result[key] = Number(value);
    } else {
      // Unknown extension fields retain their original type until their schema is known.
      result[key] = raw;
    }
  }
  return Object.keys(result).length ? result : undefined;
}

export function normalizeLocateNavigateConfig(result) {
  const config = {};
  for (const name of ['location', 'walk', 'drive']) {
    const section = normalizeSection(result?.[name], name);
    if (section) config[name] = section;
  }
  // Missing walk/drive sections disable that mode; an empty successful result still permits simulation.
  return config;
}

export async function getLocateNavigateConfig(productId, client = resolveLocateNavigateClient()) {
  if (!productId) throw new Error(i18n.global.t('startup.locateNavigateError'));
  const response = await request(`/c-client/h5-template/product/${encodeURIComponent(productId)}/config/locate-navigate`, {
    params: client,
  });
  if (response?.code !== 0) throw new Error(response?.message || i18n.global.t('startup.locateNavigateError'));
  return normalizeLocateNavigateConfig(response.result);
}
