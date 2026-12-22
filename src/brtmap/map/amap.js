let sdkPromise = null;

function loadAMapSDK(appKey) {
  if (window.AMap?.Map) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${appKey}&plugin=AMap.Walking,AMap.Driving,AMap.PlaceSearch`;
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return sdkPromise;
}

export async function createAMap(container, outdoorOpts, indoorOpts) {
  window._AMapSecurityConfig = {
    securityJsCode: outdoorOpts.secretKey,
  };
  window.forceWebGL = true;

  await loadAMapSDK(outdoorOpts.appKey);

  const $worldMap = new window.AMap.Map(container, {
    viewMode: "3D",
    isHotspot: true,
    showBuildingBlock: false,
    zoom: 18,
    zooms: [2, 22],
    center: [outdoorOpts.center.lng, outdoorOpts.center.lat],
  });

  return {
    $worldMap,
    $map: new window.brtmap.AMap($worldMap, indoorOpts),
  };
}
