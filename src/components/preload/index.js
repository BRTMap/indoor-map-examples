import { createApp, reactive } from "vue";
// instance
const instance = reactive({
  // promise
  _promise: null,
  // object
  object: null,
  // visible
  visible: false,
  // install
  install: () => {
    // promise
    if (!instance._promise) {
      //
      instance._promise = (async () => {
        // component
        const component = (await import('./Index.vue'))?.default;
        // element
        const element = document.createElement("div");
        // appendChild
        document.body.appendChild(element);
        // object
        instance.object = createApp(component).mount(element);
      })();
    }
    //
    return instance._promise;
  },
  // show
  show: () => {
    instance.install().then(() => {
      if (instance.object) instance.visible = true;
    });
  },
  // hide
  hide: () => {
    instance.install().then(() => {
      if (instance.object) instance.visible = false;
    });
  }
});
//
export default instance;
