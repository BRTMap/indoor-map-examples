// Project metadata and POIs are local. Product endpoints always use the network.
const cache = new Map();
function read(name) {
  if (!cache.has(name)) {
    const url = new URL('./local-data/' + name + '.json', document.baseURI);
    cache.set(name, fetch(url, { cache: 'no-cache' }).then(async response => {
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('请先在 public/local-data/ 配置授权数据：' + name + '.json');
      }
      return response.json();
    }).catch(error => { cache.delete(name); throw error; }));
  }
  return cache.get(name);
}

export async function getParkingSpacesFromMap(buildingId) {
  const { all } = await read('places');
  return all.filter(poi => poi.BUILDING_ID === buildingId && /^1106/.test(poi.CATEGORY_ID))
    .map(poi => ({ spaceNo: poi.NAME, poi }));
}

export async function getNursingRoomsFromMap(buildingId) {
  if (!buildingId) throw new Error('Missing building ID');
  const { all } = await read('places');
  return all
    .filter(poi => poi.BUILDING_ID === buildingId && String(poi.CATEGORY_ID) === '160015' && poi.POI_ID)
    .sort((a, b) => a.FLOOR_NUMBER - b.FLOOR_NUMBER);
}

export async function getProject() {
  const project = await read('project');
  if (project.code !== 0 || !project.result?.building?.id) throw new Error('本地项目数据不完整');
  return structuredClone(project);
}

const normalize = value => String(value ?? '').trim().toLowerCase();
function matches(item, query) {
  if (query.floor && ![item.FLOOR_NAME, item.FLOOR_NUMBER, item.FLOOR_ID].some(f => String(f) === String(query.floor))) return false;
  if (query.regionId && String(item.REGION_ID) !== String(query.regionId)) return false;
  if (query.topRegionName && item.REGION_NAME !== query.topRegionName) return false;
  const term = normalize(query.key || query.keyword || query.keyWord);
  return !term || [item.NAME, item.NAME_EN, item.ROOM_NUM, item.CATEGORY_NAME, item.CATEGORY_EN,
    item.REGION_NAME, item.POI_ID, item.PINYIN_INITIALS].some(x => normalize(x).includes(term));
}

async function search(path, query) {
  const data = await read('places');
  const hot = !path.endsWith('pois:search');
  const key = String(query.uniqueKey ?? '') + ':' + (query.categoryId || '');
  let list = hot ? data[key] : data.all;
  if (!hot && query.sort && data.sorted) list = data.sorted;
  if (query.groupV2Ids?.length) {
    const ids = new Set(query.groupV2Ids.flatMap(id => (data['home:' + id] || []).map(p => p.POI_ID)));
    list = list.filter(p => ids.has(p.POI_ID) || p.GROUPS_V2?.some(g => query.groupV2Ids.includes(String(g.ID ?? g))));
  }
  if (query.pinyinInitials && data['letter:' + query.pinyinInitials]) {
    const ids = new Set(data['letter:' + query.pinyinInitials].map(p => p.POI_ID));
    list = list.filter(p => ids.has(p.POI_ID));
  }
  if (!list) throw missing(path + ' ' + key);
  const rows = list.filter(p => matches(p, query));
  const size = Math.max(1, Number(query.pageSize) || 20);
  const page = Number(query.pageNo) || (hot ? 1 : 0);
  const start = Math.max(0, page - (hot ? 1 : 0)) * size;
  const content = rows.slice(start, start + size);
  const total = rows.length, pages = Math.ceil(total / size);
  return { code: 0, result: hot
    ? { CONTENT: content, TOTAL_NUM: total, PAGE_TOTAL: pages, PAGE_SIZE: size, PAGE_NO: page }
    : { content, elemTotal: total, pageTotal: pages, pageSize: size, pageNo: page } };
}

function missing(path) {
  console.warn('LOCAL_MISS', path);
  return new Error('本地快照不包含该项数据或实时服务');
}

async function resolve(config) {
  const url = new URL(config.url, document.baseURI);
  const path = url.pathname;
  for (const [key, value] of Object.entries(config.params || {})) {
    if (value != null) url.searchParams.set(key, value);
  }
  const data = await read('responses');
  const exact = data[path + url.search];
  if (exact !== undefined) return exact;
  if (config.method === 'get' && data[path] && !path.endsWith('/locate-navigate')) return data[path];
  if (path.endsWith('/pois:search') || path.endsWith('/search/poi')) {
    return search(path, typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {});
  }
  if (path.includes('/search/poi/')) {
    const id = decodeURIComponent(path.split('/').pop());
    const result = (await read('places')).all?.find(p => String(p.POI_ID) === id);
    return { code: 0, result: result ?? null };
  }
  if (path.includes('/resource/editor/')) throw Object.assign(new Error('本地快照未包含该可选地图资源'), { code: 'NO_LOCAL_RESOURCE' });
  throw missing(path);

}

// Match product IDs only. Project and building IDs use different API namespaces.
const productPath = /^\/(?:c-client\/(?:h5-template|v5)\/product|guide-screen\/(?:h5-template\/)?product|find-car\/atom\/products|infant-room\/(?:atom|consumer)\/products)\/([^/?#]*)(?:[/?#]|$)/;

export function snapshotAdapter(networkAdapter) {
  return async config => {
    const match = productPath.exec(config.url);
    if (match || config.brandList) {
      const { productApiOrigin, result } = await read('project');
      if (match) {
        const id = decodeURIComponent(match[1]);
        const products = [...(result?.applications ?? []), ...(result?.functions ?? [])];
        if (!id || !products.some(item => item.id != null && String(item.id) === id)) {
          throw new Error('产品 ID 与当前项目不匹配');
        }
      } else {
        const base = `/map-poi/${result.id}/${result.building.id}/public/hot/`;
        const filters = config.method === 'get' && config.url === base + 'selected/brand';
        const list = config.method === 'post' && config.url === base + 'v2/search/poi';
        if (!filters && !list) throw new Error('品牌接口与当前项目不匹配');
      }
      const origin = new URL(productApiOrigin);
      if (origin.protocol !== 'https:' || origin.origin !== productApiOrigin) {
        throw new Error('请在 project.json 配置有效的 HTTPS 产品接口地址');
      }
      const request = { ...config, baseURL: origin.origin };
      // The brand list POST is a read-only query.
      const canRetry = config.brandList || (config.method === 'get' &&
        !config.url.includes('/find-car/') && !config.url.includes('/played-report'));
      if (!canRetry) return networkAdapter(request);
      if (!request.timeout) request.timeout = 15000;
      try {
        return await networkAdapter(request);
      } catch (error) {
        if (error.response || config.signal?.aborted ||
            (error.message !== 'Network Error' && error.code !== 'ECONNABORTED')) throw error;
        await new Promise(resolve => setTimeout(resolve, 400));
        if (config.signal?.aborted) throw error;
        config.cancelToken?.throwIfRequested();
        return networkAdapter(request);
      }
    }
    const data = structuredClone(await resolve(config));
    return { data, status: 200, statusText: 'OK', headers: {}, config };
  };
}
