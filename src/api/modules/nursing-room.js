import request from '@/api/request';

async function getNursingData(id, path) {
  if (!id) throw new Error('Missing infant-room product configuration');
  const response = await request(path);
  if (response?.code !== 0 || !Array.isArray(response.result)) throw new Error('Nursing room request failed');
  return response.result;
}

export function getNursingRoomConfig(id) {
  return getNursingData(id, `/infant-room/atom/products/${id}/themes?activated=true`);
}

export function getNursingRooms(id) {
  return getNursingData(id, `/infant-room/consumer/products/${id}/POIs`);
}
