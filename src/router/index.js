import { createRouter, createWebHashHistory } from 'vue-router'
import components from "@/components"
//  routes
import { routes } from './routes'
//  router
const router = createRouter({
  history: createWebHashHistory(),
  routes
});
// beforeEach
router.beforeEach(() => {
  components.show('loading');
});

router.afterEach(() => {
  components.hide('loading');
});

router.onError(() => {
  components.hide('loading');
});

export default router
