import { createApp, reactive } from "vue";

const instance = reactive({
  _promise: null,
  object: null,
  visible: false,
  install() {
    if (!this._promise) {
      this._promise = (async () => {
        const Component = (await import("./Index.vue")).default;
        const element = document.createElement("div");
        document.body.appendChild(element);
        this.object = createApp(Component).mount(element);
      })();
    }
    return this._promise;
  },
  show(options) {
    this.install().then(() => {
      this.visible = true;
      this.object?.show?.(options);
    });
  },
  hide() {
    this.install().then(() => {
      this.visible = false;
      this.object?.hide?.();
    });
  },
});

export default instance;
