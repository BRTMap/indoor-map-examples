import { shallowRef } from 'vue';
// 获取消息值，支持嵌套键，格式为 'a.b.c'
const getMessageValue = (message, key) => {
    if (!message || typeof key !== 'string') return undefined;
    if (Object.prototype.hasOwnProperty.call(message, key)) return message[key];
    return key.split('.').reduce((value, k) => value?.[k], message);
};
// createI18n
export function createI18n(options = {}) {
    // locale
    const locale = shallowRef(options.locale);
    // messages
    const messages = shallowRef(options.messages);
    // t
    // 兼容 key 为对象时 示例：t({zh: "中文", en: "English"});
    const t = (key, vars, props = {}) => {
        // lang
        const lang = props.locale || locale.value;
        // value
        let value = typeof key === 'object' ? key[lang] : getMessageValue(messages.value?.[lang], key);
        if (value == null) return key;
        //
        if (vars) {
            // isArray
            if (Array.isArray(vars)) {
                vars.forEach((v, i) => {
                    value = value.replace(new RegExp(`\\{${i}\\}`, 'g'), v);
                });
            }
            // isObject
            else if (vars instanceof Object) {
                Object.keys(vars).forEach(k => {
                    value = value.replace(new RegExp(`\\{${k}\\}`, 'g'), vars[k]);
                });
            }
        }
        //
        return value;
    };

    // i18n
    const i18n = {
        get locale() {
            return locale.value;
        },
        set locale(value) {
            locale.value = value;
        },
        // t
        t
    };
    //
    return {
        // install
        install(app) {
            //
            app.config.globalProperties.$i18n = i18n;
            // $t
            app.config.globalProperties.$t = t;
        },
        // global
        global: i18n
    }
}
