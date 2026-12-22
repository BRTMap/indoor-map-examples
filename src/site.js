// Optional deployment settings. Do not put server credentials in browser code.
const sites = import.meta.glob('./site.*.js', { eager: true, import: 'default' });
export default sites['./site.local.js'] ?? {};
