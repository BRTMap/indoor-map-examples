import { GetParams, GetSystem, RandomString } from 'brt-utils';
import { postPoiShareReport } from '@/api';
import pinia, { useAppStore } from '@/pinia';
import Config from '@/config';
import { GetClient } from './context';

// 保留原模板 share(type=4, operId=POI_ID) 的上报协议和会话标识。
export function reportPoiShare(poi) {
  const { project } = useAppStore(pinia);
  const buildingId = project?.building?.id;
  if (!buildingId) return Promise.resolve();
  const system = GetSystem();
  const userKey = '__c_client_h5_userId__';
  const userId = GetParams('location_user_id') || GetParams('userId')
    || localStorage.getItem(userKey) || `${system.platform}_${system.env}_${RandomString(8)}`;
  localStorage.setItem(userKey, userId);
  const applyKey = `__${buildingId || 'local'}_${userId}_applyId__`;
  const applyId = window.sessionStorage.getItem(applyKey) || String(Date.now());
  window.sessionStorage.setItem(applyKey, applyId);
  const client = GetClient();
  return postPoiShareReport({
    bi: String(buildingId), ai: applyId, ui: String(userId),
    ct: client === 'wechat' ? 1 : client === 'alipay' ? 2 : 3,
    lc: 0, h: window.location.hash.slice(1).split('?')[0],
    shl: [{ ty: 4, shi: String(Date.now()), oi: poi.POI_ID || '' }],
  });
}
