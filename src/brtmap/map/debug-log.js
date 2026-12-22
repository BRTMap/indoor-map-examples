import Config from "@/config.js";

//
function loadDebugLog() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = Config.cdns.debuglog.sdk();
    script.onload = () => resolve();
    document.head.appendChild(script);
  });
}
//
function loadVConsole() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = Config.cdns.vconsole.sdk();
    script.onload = () => resolve();
    document.head.appendChild(script);
  });
}
// createDebuglog
export async function createDebugLog($map, $loc) {
  // console
  if (!window.VConsole) {
    // load
    await loadVConsole();
    // create
    new window.VConsole();
  }
  // debuglog
  if (!window.brtsaas?.Debuglog) {
    // load
    await loadDebugLog();
    // create
    new brtsaas.Debuglog($map, $loc);
  }
}
