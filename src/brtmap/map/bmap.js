let sdkPromise = null;

function loadBMapSDK(appKey) {
  if (window.BMapGL?.Map) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    window.initBaiduMap = () => {
      delete window.initBaiduMap;
      resolve();
    };
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = `https://api.map.baidu.com/api?type=webgl&v=1.0&ak=${appKey}&callback=initBaiduMap`;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return sdkPromise;
}

export async function createBMap(container, outdoorOpts, indoorOpts) {
  await loadBMapSDK(outdoorOpts.appKey);

  const $worldMap = new window.BMapGL.Map(container, {
    minZoom: 2,
    maxZoom: 22,
    enableAutoResize: true,
    enableIconClick: true,
    displayOptions: {
      building: false,
      indoor: false,
    },
  });
  $worldMap.centerAndZoom(new window.BMapGL.Point(outdoorOpts.center.lng, outdoorOpts.center.lat), 18);
  $worldMap.enableScrollWheelZoom(true);

  return {
    $worldMap,
    $map: new window.brtmap.BMap($worldMap, indoorOpts),
  };
}
