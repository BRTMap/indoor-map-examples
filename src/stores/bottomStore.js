import { reactive } from "vue";

export const bottomStore = reactive({
  bottom: 0,
  hideControls: false,
  dragging: false,
  offsets: {},
  setBottom(value = 0, source = 'default') {
    const bottom = Math.max(0, Number(value) || 0);
    bottomStore.offsets[source] = bottom;
    bottomStore.bottom = Math.max(0, ...Object.values(bottomStore.offsets));
    bottomStore.hideControls = bottomStore.bottom > window.innerHeight / 2;
  },
  setDragging(value = false) {
    bottomStore.dragging = Boolean(value);
  },
  reset(source = 'default') {
    delete bottomStore.offsets[source];
    bottomStore.bottom = Math.max(0, ...Object.values(bottomStore.offsets));
    bottomStore.hideControls = bottomStore.bottom > window.innerHeight / 2;
    bottomStore.dragging = false;
  },
});
