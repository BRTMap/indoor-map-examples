export function TouchSlider(element, options = {}) {
  const listeners = {};
  const emit = (name, ...args) => (listeners[name] || []).forEach((fn) => fn(...args));
  const on = (name, fn) => {
    listeners[name] = listeners[name] || [];
    listeners[name].push(fn);
  };

  const dragElement = options.dragElement || element.querySelector(".drag");
  const getHeight = () => options.height ?? element.clientHeight;
  const getMinHeight = () => options.minHeight ?? 0;
  const getMaxHeight = () => options.maxHeight ?? window.innerHeight - 62;

  const state = {
    enable: false,
    time: 0,
    pageX: 0,
    pageY: 0,
    height: 0,
    scrollElement: null,
    lock: "",
    dragEnabled: false,
  };

  const getPoint = (event) => event.changedTouches?.[0] || event;

  const getScrollElement = (target) => {
    if (!target || target === element || target === document.body || target === document.documentElement) return element;
    if (target.hasAttribute?.("slider-scroll")) return target;
    return getScrollElement(target.parentNode);
  };

  const isAtTop = (el) => !el || el.scrollTop <= 1;
  const canScroll = (el) => el && el !== element && el.scrollHeight - el.clientHeight > 1;

  const resolveLock = (diffX, diffY) => {
    if (state.dragEnabled) return "drag";
    const absX = Math.abs(diffX);
    const absY = Math.abs(diffY);
    const isHalfScreen = state.height < getMaxHeight() - 1;
    if (isHalfScreen) return absX > absY ? "scroll" : "drag";
    if (canScroll(state.scrollElement) && !(isAtTop(state.scrollElement) && diffY > 0)) return "scroll";
    return "drag";
  };

  const start = (event) => {
    if (element.hasAttribute("drag-disabled")) return;
    const point = getPoint(event);
    document.activeElement?.blur?.();
    state.enable = true;
    state.time = Date.now();
    state.pageX = point.pageX;
    state.pageY = point.pageY;
    state.height = element.clientHeight;
    state.scrollElement = getScrollElement(event.target);
    state.dragEnabled = event.target === dragElement;
    state.lock = state.dragEnabled ? "drag" : "";
    emit("start", state.height);
  };

  const move = (event) => {
    if (!state.enable) return;
    const point = getPoint(event);
    const diffX = point.pageX - state.pageX;
    const diffY = point.pageY - state.pageY;
    if (!state.lock) {
      if (Math.abs(diffX) < 8 && Math.abs(diffY) < 8) return;
      state.lock = resolveLock(diffX, diffY);
    }
    if (state.lock === "scroll" && !state.dragEnabled) return;

    event.preventDefault?.();
    const nextHeight = Math.min(Math.max(state.height - diffY, getMinHeight()), getMaxHeight());
    element.style.transition = "none";
    element.style.height = `${nextHeight}px`;
    emit("change", nextHeight);
  };

  const end = (event) => {
    if (!state.enable) return;
    state.enable = false;
    if (state.lock === "scroll" && !state.dragEnabled) {
      state.lock = "";
      state.dragEnabled = false;
      return;
    }

    const point = getPoint(event);
    let nextHeight = element.clientHeight;
    const height = getHeight();
    const minHeight = getMinHeight();
    const maxHeight = getMaxHeight();
    if (Date.now() - state.time <= 300) {
      const diffY = state.pageY - point.pageY;
      if (state.dragEnabled && Math.abs(diffY) < 2) nextHeight = height;
      else if (diffY > 5) nextHeight = nextHeight > height ? maxHeight : height;
      else if (diffY < -5) nextHeight = nextHeight > height ? height : minHeight;
    } else if (nextHeight < (minHeight + height) / 2) {
      nextHeight = minHeight;
    } else if (nextHeight > (maxHeight + height) / 2) {
      nextHeight = maxHeight;
    } else {
      nextHeight = height;
    }

    state.lock = "";
    state.dragEnabled = false;
    element.style.transition = "";
    element.style.height = `${nextHeight}px`;
    emit("change", nextHeight);
    emit("end", nextHeight);
  };

  dragElement?.addEventListener("touchstart", start, { passive: false });
  element.addEventListener("touchstart", start, { passive: false });
  document.addEventListener("touchmove", move, { passive: false });
  document.addEventListener("touchend", end, { passive: false });
  dragElement?.addEventListener("mousedown", start);
  element.addEventListener("mousedown", start);
  document.addEventListener("mousemove", move);
  document.addEventListener("mouseup", end);

  const destroy = () => {
    dragElement?.removeEventListener("touchstart", start);
    element.removeEventListener("touchstart", start);
    document.removeEventListener("touchmove", move);
    document.removeEventListener("touchend", end);
    dragElement?.removeEventListener("mousedown", start);
    element.removeEventListener("mousedown", start);
    document.removeEventListener("mousemove", move);
    document.removeEventListener("mouseup", end);
  };

  return { on, destroy };
}
