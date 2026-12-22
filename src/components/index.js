// components
// preload
import Preload from "./preload";
import Loading from "./loading";
import MapPoiDetail from "./map-poi-detail";
import MapPoiIntro from "./map-poi-intro";
import MapRoutePlanning from "./map-route-planning";
import MapNavi from "./map-navi";
import MapNaviEnded from "./map-navi-ended";
// ...
// components
const components = {
  // preload
  "preload": Preload,
  // loading
  "loading": Loading,
  "map-poi-detail": MapPoiDetail,
  "map-poi-intro": MapPoiIntro,
  "map-route-planning": MapRoutePlanning,
  "map-navi": MapNavi,
  "map-navi-ended": MapNaviEnded,
  // ...
};

// instance
const instance = {
  // install
  install(app) {
    // ...
  },
  // 全局任务队列：保证组件操作严格按调用顺序执行
  _queue: Promise.resolve(),
  // 内部方法：将组件任务压入全局队列
  _task(key, callback) {
    const component = components[key];
    if (component) {
      this._queue = this._queue.then(async () => {
        await callback(component);
      }).catch(err => {
        console.error(`Component [${key}] Task Error:`, err);
      });
    }
  },
  // show
  show(keys, ...args) {
    keys = typeof keys === "string" ? [keys] : (keys ?? []);
    keys.forEach(key => {
      this._task(key, async (comp) => {
        if (!comp.object) await comp.install();
        comp.show?.(...args);
      });
    });
    return this;
  },
  // hide
  hide(keys) {
    keys = (typeof keys === "string") ? [keys] : (keys ?? Object.keys(components));
    keys.forEach(key => {
      this._task(key, (comp) => {
        comp.hide?.();
      });
    });
    return this;
  },
  // 执行组件方法
  trigger(keys, name, ...args) {
    keys = typeof keys === "string" ? [keys] : (keys ?? []);
    keys.forEach(key => {
      this._task(key, (comp) => {
        if (typeof comp?.[name] === "function") {
          comp[name](...args);
        }
      });
    });
    return this;
  },
  // setProps
  setProps(keys, name, value) {
    keys = typeof keys === "string" ? [keys] : (keys ?? []);
    keys.forEach(key => {
      this._task(key, (comp) => {
        comp[name] = value;
      });
    });
    return this;
  },
  // hasVisible(组件是否可见)
  hasVisible(keys) {
    keys = typeof keys === "string" ? [keys] : (keys ?? []);
    for (let i = 0; i < keys.length; i++) {
      const component = components[keys[i]];
      if (component === undefined || component?.visible || component?.object?.visible) return true;
    }
    return false;
  }
};
//
export default instance;
