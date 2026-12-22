// Local adapter for the original brand-list configuration templates.
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const GetMappingValue = (data, key) => typeof key === 'string' ? key.split('.').reduce((value, part) => value?.[part], data) : undefined;
const GetVisible = item => Boolean(item) && item.visible !== false;
const GetHtmlReplace = (html = '', keys, data = {}) => html.replace(/\$\{([^}]+)\}/g, (_, key) => escape(GetMappingValue(data, key)));
const GetHtmlImageUrl = html => html;
export default { GetVisible, GetMappingValue, GetHtmlReplace, GetHtmlImageUrl };
