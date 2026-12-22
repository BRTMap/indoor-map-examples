import { createApp } from 'vue'
import App from './App.vue'
import components from "@/components"
import router from '@/router'
import pinia, { useAppStore } from "@/pinia"
import i18n from "@/i18n"
import './styles/index.js'
// app
const app = createApp(App)
// use
app.use(pinia).use(i18n).use(components)
// setup
const setup = async () => {
  // 初始化全局设置
  const { initGlobalSetting } = useAppStore();
  // 显示加载组件
  try {
    // preload
    components.show('preload');
    // init
    await initGlobalSetting();
  } finally {
    // hide
    components.hide('preload');
  }
  // mount
  app.use(router).mount('#app');
}
// start setup
setup().catch(error => {
  console.warn('[app setup]', error);
  const message = document.createElement('div');
  message.className = 'page-error';
  message.setAttribute('role', 'alert');
  message.textContent = error?.message || i18n.global.t('startup.loadError');
  document.getElementById('page-errors')?.append(message);
});
//
// export modules
export { router, i18n, components };
