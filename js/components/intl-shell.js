import { getLocale, LOCALES } from '../i18n/home-locales.js';

const languageOrder = ['en','zh','es','de','ja','fr','ko'];
const labels = { en:'English', zh:'简体中文', es:'Español', de:'Deutsch', ja:'日本語', fr:'Français', ko:'한국어' };

function pageSuffix() {
  const parts = location.pathname.split('/').filter(Boolean);
  if (['zh','es','de','ja','fr','ko','en'].includes(parts[0])) parts.shift();
  return parts.join('/');
}

function languageHref(code) {
  let suffix = pageSuffix();
  if (code === 'zh' && suffix === 'tools/markdown-to-html.html') return '/zh/';
  const prefix = code === 'en' ? '/' : `/${code}/`;
  return prefix + suffix;
}

import { renderSitesNav } from './aixuno-sites.js';

export function renderIntlHeader() {
  const locale = getLocale();
  const home = locale.code === 'en' ? '/' : `/${locale.code}/`;
  const helpWords = { en: 'Help', es: 'Ayuda', de: 'Hilfe', ja: 'ヘルプ', fr: 'Aide', ko: '도움말' };
  const helpHref = '/help.html';
  const languageLinks = languageOrder.map(code => `<a href="${languageHref(code)}" hreflang="${code}" lang="${code}" data-locale="${code}">${labels[code]}</a>`).join('');
  return `${renderSitesNav(locale.code)}<header class="site-header"><div class="container site-header__inner"><a class="brand" href="${home}"><span class="brand__mark" aria-hidden="true">M</span><span>${locale.brand}</span><small>Aixuno</small></a><nav class="nav" aria-label="Primary navigation"><a href="${home}#tools">${locale.nav[0]}</a><a href="${home}#guides">${locale.nav[1]}</a><a href="${home}#faq">${locale.nav[2]}</a><a href="${helpHref}">${helpWords[locale.code] || 'Help'}</a><details class="language-menu"><summary>🌐 ${labels[locale.code]}</summary><div class="language-menu__list">${languageLinks}</div></details></nav></div></header>`;
}

export function renderIntlFooter() {
  const locale = getLocale();
  const prefix = '/';
  const words = {
    en:['About','Contact','Privacy','Terms','Disclaimer','Changelog','Your content stays in your browser.'],
    es:['Acerca de','Contacto','Privacidad','Términos','Aviso legal','Cambios','Tu contenido permanece en tu navegador.'],
    de:['Über uns','Kontakt','Datenschutz','Nutzungsbedingungen','Haftungsausschluss','Änderungen','Deine Inhalte bleiben im Browser.'],
    ja:['概要','お問い合わせ','プライバシー','利用規約','免責事項','更新履歴','コンテンツはブラウザ内に保持されます。'],
    fr:['À propos','Contact','Confidentialité','Conditions','Mentions légales','Modifications','Votre contenu reste dans votre navigateur.'],
    ko:['소개','문의하기','개인정보처리방침','서비스 이용약관','면책조항','업데이트 내역','내용은 브라우저 안에만 남습니다.']
  }[locale.code] || ['About','Contact','Privacy','Terms','Disclaimer','Changelog','Your content stays in your browser.'];
  const pages=['about.html','contact.html','privacy.html','terms.html','disclaimer.html','changelog.html'];
  return `<footer class="site-footer"><div class="container site-footer__inner"><span>© ${new Date().getFullYear()} Aixuno</span><span class="footer-links">${pages.map((p,i)=>`<a href="${prefix}${p}">${words[i]}</a>`).join('')}<a href="https://md.aixuno.com/">Markdown</a><a href="https://image.aixuno.com/">Pixkit</a><a href="https://compress.aixuno.com/">Compress</a><a href="https://pdf.aixuno.com/">PDF</a><a href="https://bg.aixuno.com/">AI Cutout</a><a href="https://scan.aixuno.com/">Document Scan</a><a href="https://restore.aixuno.com/">Photo Restore</a><a href="https://watermark.aixuno.com/">Watermark Remover</a></span><span>${words[6]}</span></div></footer>`;
}
