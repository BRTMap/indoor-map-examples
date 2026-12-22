import { GetParams } from "brt-utils";
// root
const rootURL = "https://brtmap.com";
// config
const Config = {
  // Service URL
  serviceURL: "./local-data",
  // 静态资源地址
  filesURL: "//files.brtmap.com",
  // language
  language: "zh",
  // 基础应用代码
  baseCode: "c-client",
  // debug
  debug: null,
  // cdns
  cdns: {
    // threejs
    threejs: {
      sdk: () => `${rootURL}/sdk/libs/three.min.js`,
    },
    // gltf loader
    gltfLoader: {
      sdk: () => `${rootURL}/sdk/libs/GLTFLoader.js`,
    },
    // draco loader
    dracoLoader: {
      sdk: () => `${rootURL}/sdk/libs/DRACOLoader.js`,
    },
    // draco decoder
    dracoDecoder: {
      sdk: () => `${rootURL}/sdk/libs/draco/`,
    },
    // 地图
    map: {
      sdk: () => `${rootURL}/sdk/map/latest/brtmap.min.js`,
      api: {
        baseURL: "//map-sdk.brtmap.com",
        fileURL: "//files.brtmap.com",
      },
    },
    // 定位
    location: {
      sdk: () => `${rootURL}/sdk/location/latest/brtloc.min.js`,
      api: {
        baseURL: "//map-sdk.brtmap.com",
        collectPullURL: "//map-tool.brtmap.com",
        wxPullURL: "//wx-lts-pull.brtmap.com",
      },
    },
    // 导航
    navigation: {
      sdk: () => `${rootURL}/sdk/navigation/latest/brtmap.navigation.min.js`,
      api: {
        // 语音合成
        onlineVoiceURL: "//map-sdk.brtmap.com",
      },
    },
    // AR导航
    arNavi: {
      sdk: () => `${rootURL}/sdk/ar-navi/beta/brtmap.arnavi.min.js`,
    },
    // debug log
    debuglog: {
      sdk: (version = "latest") => {
        return `${rootURL}/sdk/tools/debuglog/${version}/debuglog.min.js`;
      },
    },
    // vconsole
    vconsole: {
      sdk: () => {
        return `${rootURL}/sdk/libs/vconsole.min.js`;
      },
    },
  },
  // Merge global config
  ...window.__BrtGlobalConfig__,
};

// debug
if (!Config.debug) Config.debug = GetParams("debug");

// Export the configuration object
export default Config;
