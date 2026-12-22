/* global window */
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
  show(data) {
    this.install().then(() => {
      this.visible = true;
      this.object?.show?.(data);
    });
  },
  hide() {
    this.install().then(() => {
      this.visible = false;
      this.object?.hide?.();
    });
  },
  close() {
    this.install().then(() => {
      this.visible = false;
      this.object?.close?.();
    });
  },
});

window.addEventListener("map-navi.ended", (event) => instance.show(event.detail));
window.addEventListener("map-navi-ended.close", () => {
  instance.visible = false;
});

export default instance;
