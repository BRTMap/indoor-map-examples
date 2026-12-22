import request from '../request';


// 与 BigData 的 share 事件协议保持一致，无需加载 BRTLIB。
export function postPoiShareReport(data) {
  return request.post('/d/u/o', data, {
    baseURL: '//a.brtmap.com', params: { bi: data.bi },
  });
}
