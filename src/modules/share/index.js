import site from '@/site';
import Config from "./context";
import {
  GetClient,
  ensureShareClient,
  navigateToWechatMiniProgram,
} from "./context";
//
function setShareParam(params, name, value, encode = true) {
  const pattern = new RegExp(`([?&]${name}=)[^&#]*`, "i");
  const encodedValue = encode ? encodeURIComponent(value) : String(value);
  if (pattern.test(params)) {
    return params.replace(
      pattern,
      (match, prefix) => `${prefix}${encodedValue}`,
    );
  }
  return `${params}${params.includes("?") ? "&" : "?"}${name}=${encodedValue}`;
}

const Share = {
  // info
  info: {},
  // setDefault
  async setDefault(info) {
    info.path = setShareParam(info.path, "language", Config.language);
    // info
    Share.info = info;

    // client
    const client = GetClient();
    if (client === "wechat" || client === "alipay")
      await ensureShareClient(client);

    // jsBridge 暂不处理
    if (window.jsBridge) {
      // 默认分享信息由原生桥接接管，无需推送至小程序。
    }
    // 微信小程序
    else if (client === "wechat") {
      window.wx?.miniProgram.postMessage({
        data: {
          title: info.title,
          imageUrl: info.imageUrl,
          path: encodeURIComponent(info.path),
        },
      });
    }
    // 支付宝小程序
    else if (client === "alipay") {
      window.my.postMessage({
        title: info.title,
        imageUrl: info.imageUrl,
        path: encodeURIComponent(info.path),
      });
    }
  },
  //
  async toPage(info, isSharing) {
    Config.debug &&
      console.log(
        "toPage->",
        info && JSON.parse(JSON.stringify(info)),
        isSharing,
      );

    // language, buildingName, poiName, poiId, floorName, path, imageUrl
    info = { ...(info || Share.info) };

    // path
    info.path = setShareParam(info.path, "language", Config.language);

    let params = "";
    const values = {
      language: Config.language,
      buildingName: info.buildingName,
      poiName: info.poiName,
      poiId: info.poiId,
      floorName: info.floorName,
      title: info.title,
      path: info.path,
      imageUrl: info.imageUrl,
      style: info.style || 0,
      shareType: info.shareType || 0,
      backgroundImageUrl: info.backgroundImageUrl,
    };
    // V5 小程序直接显示这些字段，不执行 URL 解码，需传递原始文本。
    const textKeys = ["buildingName", "poiName", "floorName", "title"];
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "")
        params = setShareParam(params, key, value, !textKeys.includes(key));
    });

    const client = GetClient();
    if (client === "wechat" || client === "alipay")
      await ensureShareClient(client);

    if (Config.globalSetting?.project?.customShare) {
      // 分享定制处理区域
      if (
        [site.shareTemplate].includes(
          Config.globalSetting?.project?.customShare,
        )
      ) {
        /**********定制分享开始**********/


        if (client == "devapp") {
          if (!info.imageUrl) {
            info.imageUrl = `${Config.rootDir}/assets/images/${site.shareImage}`;
            if (!info.imageUrl.startsWith("http"))
              info.imageUrl = window.location.protocol + info.imageUrl;
            params = setShareParam(params, "imageUrl", info.imageUrl);
          }

          info.subTitle =
            Config.globalSetting?.project?.[
              Config.language == "en" ? "subTitleEn" : "subTitle"
            ];

          // 定制分享图片
          if (info.poi) {
            info.imageUrl = info.poi?.images?.[0] || info.imageUrl;
            params = setShareParam(params, "imageUrl", info.imageUrl);
            info.region =
              info.poi[Config.language == "en" ? "REGION_EN" : "REGION_NAME"];
            info.roomNum = info.poi.ROOM_NUM;
          }

          const sharePath = info.path;
          params = setShareParam(params, "path", sharePath);

          Config.debug && console.log("info->", info, "params->", params);

          if (window.jsBridge) {
            // 共享
            if (isSharing) {
              window.jsBridge.call(
                "shareLocation",
                JSON.stringify({
                  locationUrl: encodeURIComponent(info.path),
                }),
              );
              return;
            }

            // 分享
            window.jsBridge.call(
              "sharePoi",
              JSON.stringify({
                poiName: info.title,
                poiUrl: encodeURIComponent(info.path),
              }),
            );
          } else if (window.zs) {
            //防止与原生端冲突
            info.params = params;
            info.link = info.path;
            delete info.path;
            window.zs.share && window.zs.share(JSON.stringify(info));
          } else {
            window.addEventListener(
              "onJsBridgeReady",
              () => {
                Share.toPage(info, isSharing).catch(console.error);
              },
              { once: true },
            );
          }

          //
          return;
        }

        /**********定制分享结束**********/
      }
    }

    if (client === "wechat") {
      const shareUrl =
        Config.globalSetting?.product?.xcxShareUrl || "/pages/share/share";
      const query = shareUrl.includes("?")
        ? params.replace(/^\?/, "&")
        : params;
      return await navigateToWechatMiniProgram(shareUrl + query);
    }
    // 支付宝小程序
    else if (client === "alipay") {
      let shareUrl =
        Config.globalSetting?.product?.xcxShareUrl || "/pages/share/share";
      window.my.navigateTo({
        url: shareUrl + params,
      });
    }
    // 其他
    else {
      const path = `${info.path}`;
      // 一点万象城APP
      if (window.MixcApp) {
        // 分享选项
        window.onShareClick(
          () => {
            return path;
          },
          () => {
            return info.title;
          },
          () => {
            return info.buildingName;
          },
          () => {
            return info.imageUrl;
          },
        );
      } else if (window.zs) {
        //防止与原生端冲突
        info.params = params;
        info.link = path;
        delete info.path;
        window.zs.share && window.zs.share(JSON.stringify(info));
      }
    }
  },

  // 右上角分享指示
  showTip: () => {
    const url = `${Config.rootDir}/assets/images/${Config.language === "zh" ? "share" : "share_en"}.png`;
    const div = document.createElement("div");
    div.style.position = "absolute";
    div.style.left = "0";
    div.style.right = "0";
    div.style.top = "0";
    div.style.bottom = "0";
    div.style.zIndex = "999999";
    div.style.background = `url(${url}) top center no-repeat`;
    div.style.backgroundColor = `rgba(0, 0, 0, 0.5)`;
    div.style.backgroundSize = "100% auto";
    // append
    document.body?.appendChild(div);
    // click
    div.addEventListener(
      "click",
      () => {
        div.parentNode?.removeChild(div);
      },
      false,
    );
  },
};

export { Share };
