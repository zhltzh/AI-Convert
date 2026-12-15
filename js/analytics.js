const baiduTongjiId = 'ef887868142b18a0c32bd9e20da7d91f';

// 百度统计仅面向中文页；海外语言页不加载（避免被 CSP 拦截的报错与跨境请求）
const pageLang = (document.documentElement.lang || 'en').toLowerCase();

if (pageLang.indexOf('zh') === 0 && !document.querySelector('script[src*="hm.baidu.com"]')) {
  const hm = document.createElement('script');
  hm.src = `https://hm.baidu.com/hm.js?${baiduTongjiId}`;
  const s = document.getElementsByTagName('script')[0];
  s.parentNode.insertBefore(hm, s);
}
