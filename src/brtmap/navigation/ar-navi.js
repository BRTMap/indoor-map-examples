/* global window */
import Config from "@/config";

export let $arnavi = null;

let sdkPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`BRT AR navigation SDK load failed: ${src}`));
    document.head.appendChild(script);
  });
}

async function loadARNaviSDK() {
  if (window.brtmap?.ARNavi) return;
  if (!sdkPromise) {
    sdkPromise = (async () => {
      if (!window.THREE) await loadScript(Config.cdns.threejs.sdk());
      await loadScript(Config.cdns.arNavi.sdk());
    })().catch((error) => {
      sdkPromise = null;
      throw error;
    });
  }
  await sdkPromise;
}
//
export async function createARNavi(container) {
  await loadARNaviSDK();
  // ar navi
  $arnavi = new window.brtmap.ARNavi(container, {
    width: window.innerWidth,
    height: window.innerHeight
  });
  //
  return $arnavi;
}
