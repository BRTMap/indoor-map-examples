//
export * from './stores/appStore';
export * from './stores/collectionStore';
export * from './stores/findCarStore';

// create Pinia instance
import { createPinia } from 'pinia';
// export the Pinia instance as the default export
export default createPinia();
