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
  show: (poi) => {
    instance.install().then(() => {
      instance.visible = true;
      instance.object?.show?.(poi);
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
  instance.visible = false;
  instance.object?.hide?.();
});

export default instance;
