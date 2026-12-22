import { snapshotAdapter } from './snapshot';
// axios
import axios from "axios";
// i18n
import i18n from "@/i18n";
// service URL
import Config from "@/config";

// instance
const instance = axios.create({
  adapter: snapshotAdapter(axios.defaults.adapter),
  baseURL: Config.serviceURL
});

// before
instance.interceptors.request.use(async config => {
  // language
  config.headers['Content-Language'] = i18n.global.locale;
  //
  return config;
}, function (error) {
  return Promise.reject(error);
});
// after
instance.interceptors.response.use(response => {
  // 只返回响应数据
  return response.data;
}, error => {
  // 对响应错误做点什么
  return Promise.reject(error.config?.preserveHttpError ? error : error.response?.data || error);
});

// export instance
export default instance;
