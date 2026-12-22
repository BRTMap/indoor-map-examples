import { GetParams, GetSystem } from 'brt-utils';
import Config from '@/config';
import i18n from '@/i18n';
import pinia, { useAppStore } from '@/pinia';

let clientCache;
export function GetClient() {
  return (clientCache = GetParams('client') || clientCache || GetSystem().env);
}

const scripts = new Map();
let wechatSDKSource = 'self';

function reuseHostWechatSDK() {
  try {
    const host = window.top;
    if (!host || host === window) return;
    const sdk = host.wx;
    if (typeof sdk?.miniProgram?.getEnv !== 'function'
      || typeof sdk?.miniProgram?.navigateTo !== 'function') return;
    // hash 定位模式由 wxframe.html 承载 H5；桥接属于外层 web-view。
    // 复用整个 SDK 对象，使其方法继续使用外层的 WeixinJSBridge。
    window.wx = sdk;
    wechatSDKSource = 'top';
  } catch {
    // 跨域 iframe 无法读取外层 SDK，保留当前窗口的 SDK 与环境校验。
  }
}

export async function ensureShareClient(client) {
  if (client === 'wechat') reuseHostWechatSDK();
  const src = client === 'wechat' && (
    typeof window.wx?.miniProgram?.navigateTo !== 'function'
    || typeof window.wx?.miniProgram?.getEnv !== 'function'
  )
    ? '//brtmap.com/sdk/libs/jweixin-1.3.2.js'
    : client === 'alipay' && !window.my ? '//appx/web-view.min.js' : null;
  if (!src) return;
  if (!scripts.has(src)) {
    const ready = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('Share SDK load failed')); };
      document.head.appendChild(script);
    }).catch(error => { scripts.delete(src); throw error; });
    scripts.set(src, ready);
  }
  await scripts.get(src);
}

function miniProgramError(key, detail = '') {
  const error = new Error(i18n.global.t(`miniProgram.${key}`, { detail }));
  error.code = 'WECHAT_MINI_PROGRAM';
  return error;
}

// SDK 对象存在不代表原生桥接已就绪；getEnv 会通过 SDK 等待桥接。
export async function navigateToWechatMiniProgram(url) {
  const pagePath = typeof url === 'string' ? url.split('?')[0] : '';
  if (!/^\/(?!\/)[^?#]+$/.test(pagePath) || url.includes('#')) {
    throw miniProgramError('invalidPage');
  }
  await ensureShareClient('wechat');
  const miniProgram = window.wx?.miniProgram;
  if (typeof miniProgram?.getEnv !== 'function' || typeof miniProgram?.navigateTo !== 'function') {
    throw miniProgramError('sdkUnavailable');
  }
  try {
    const inMiniProgram = await new Promise((resolve, reject) => {
      let settled = false;
      const timer = window.setTimeout(() => {
        settled = true;
        reject(miniProgramError('environmentTimeout'));
      }, 8000);
      try {
        miniProgram.getEnv(result => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          console.info('[mini-program] getEnv', {
            miniprogram: result?.miniprogram, pagePath,
            sdkSource: wechatSDKSource,
          });
          resolve(result?.miniprogram === true);
        });
      } catch (error) {
        settled = true;
        window.clearTimeout(timer);
        reject(miniProgramError('environmentFailed', error?.message || String(error)));
      }
    });
    if (!inMiniProgram) throw miniProgramError('notInMiniProgram');
    return await new Promise((resolve, reject) => {
      let settled = false;
      const finish = (error, result) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (error) reject(error);
        else resolve(result);
      };
      const timer = window.setTimeout(() => finish(miniProgramError('navigateTimeout')), 8000);
      console.info('[mini-program] navigateTo', { pagePath });
      try {
        miniProgram.navigateTo({
          url,
          success: result => {
            console.info('[mini-program] navigateTo success', { pagePath, result });
            finish(null, result);
          },
          fail: result => {
            console.error('[mini-program] navigateTo fail', { pagePath, result });
            finish(miniProgramError('navigateFailed', result?.errMsg || String(result)));
          },
        });
      } catch (error) {
        finish(miniProgramError('navigateFailed', error?.message || String(error)));
      }
    });
  } catch (error) {
    console.error('[mini-program] navigation failed', { pagePath, message: error.message });
    throw error;
  }
}

// 原 Share.js 配置映射到本项目，业务域名在启动校验后动态读取。
export default {
  get language() { return i18n.global.locale; },
  get debug() { return Config.debug; },
  get globalSetting() {
    const { project, product } = useAppStore(pinia);
    return { project, product };
  },
  get baseAPI() { return { serverURL: Config.serviceURL }; },
  get rootDir() {
    const env = GetParams('env') || window.sessionStorage.getItem('__saas_env__') || 'prod';
    return `//brtmap.com/${env}/nav/app/v5`;
  },
};
