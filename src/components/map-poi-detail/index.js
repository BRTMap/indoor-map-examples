import { createApp, reactive } from "vue";
import { reportPoiShare } from '@/modules/share/report';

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
        instance.object = createApp(component, {
          onShare: (poi) => {
            Promise.resolve().then(() => reportPoiShare(poi)).catch(error => {
              console.error('POI share report failed', error);
            });
          },
        }).mount(element);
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
  hide: (options) => {
    instance.install().then(() => {
      instance.visible = false;
      instance.object?.hide?.(options);
    });
  },
});

export default instance;
