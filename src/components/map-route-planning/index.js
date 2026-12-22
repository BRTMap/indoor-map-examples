import { createApp, reactive } from "vue";

const instance = reactive({
  _promise: null,
  object: null,
  visible: false,
  install: () => {
    if (!instance._promise) {
      instance._promise = (async () => {
        const component = (await import("./Index.vue"))?.default;
        const element = document.createElement("div");
        document.body.appendChild(element);
        instance.object = createApp(component).mount(element);
      })();
    }
    return instance._promise;
  },
  show: (options) => {
    instance.install().then(() => {
      instance.visible = true;
      instance.object?.show?.(options);
    });
  },
  hide: () => {
    instance.install().then(() => {
      instance.visible = false;
      instance.object?.hide?.();
    });
  },
});

window.addEventListener("map-route-planning.show", () => {
  instance.visible = true;
});

window.addEventListener("map-route-planning.hide", () => {
  instance.visible = false;
});

window.addEventListener("map-navi.simulation-ended", () => {
  instance.show();
});

window.addEventListener("map-navi.exit", () => {
  instance.show();
});

window.addEventListener("map-poi-detail.goto", (event) => {
  const detail = event?.detail || {};
  instance.show({ endPoi: detail.poi || detail, autoLocateStart: true, returnState: detail.returnState });
});

window.addEventListener("map-poi-intro.set-start", (event) => {
  const detail = event?.detail || {};
  instance.show({ startPoi: detail.poi || detail, returnState: detail.returnState });
});

window.addEventListener("map-poi-intro.set-end", (event) => {
  const detail = event?.detail || {};
  instance.show({ endPoi: detail.poi || detail, autoLocateStart: true, returnState: detail.returnState });
});

window.addEventListener("map-navi-ended.close", () => {
  instance.object?.reset?.();
});

export default instance;
