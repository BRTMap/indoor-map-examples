let sdkPromise = null;

function loadGMapSDK(appKey, language) {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    window.initGoogleMap = () => {
      delete window.initGoogleMap;
      resolve();
    };
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${appKey}&language=${language}&v=weekly&callback=initGoogleMap`;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return sdkPromise;
}

export async function createGMap(container, outdoorOpts, indoorOpts) {
  await loadGMapSDK(outdoorOpts.appKey, outdoorOpts.language);

  const $worldMap = new window.google.maps.Map(container, {
    center: outdoorOpts.center,
    zoom: 18,
    tilt: 0,
    heading: 0,
    gestureHandling: "greedy",
    mapId: outdoorOpts.mapId,
    disableDefaultUI: true,
    keyboardShortcuts: false,
  });
  $worldMap.resize = () => {};

  return {
    $worldMap,
    $map: new window.brtmap.GMap($worldMap, indoorOpts),
  };
}
