import "./index.less";
// resize
function resize() {
  // 比例
  let scale = 100 / 375; // / window.devicePixelRatio;
  let width = Math.max(320, Math.min(500, window.innerWidth));
  // 当前root的 font-size 像素值
  document.documentElement.style.setProperty('font-size', scale * width + 'px');
}
resize();
// 监听窗口大小变化
window.addEventListener('resize', resize, false);
