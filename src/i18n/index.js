import { createI18n } from './i18n.js';
//
import zhCN from './locales/zh-CN.js';
import enUS from './locales/en-US.js';

// export i18n instance
export default createI18n({
  locale: "zh",
  messages: {
    zh: zhCN,
    en: enUS
  }
});
