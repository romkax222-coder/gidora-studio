(() => {
  'use strict';
  const base = '/gidora-studio/';
  if (location.origin !== 'https://romkax222-coder.github.io' ||
      !location.pathname.startsWith(base) || location.pathname.slice(base.length).includes('/')) return;

  const id = 116294842;
  const key = 'gidora:analytics:v1';
  let active = false;
  let script;

  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function enable() {
    if (active) return;
    active = true;
    if (!script) {
      window.ym = window.ym || function () { (window.ym.a ||= []).push(arguments); };
      window.ym.l = Date.now();
      script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'origin';
      script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
      document.head.append(script);
    }
    // Order and calculator links can include a private draft. Never track link targets.
    window.ym(id, 'init', {
      url: location.origin + location.pathname.replace(/\/index\.html$/, '/'),
      referrer: document.referrer ? new URL(document.referrer).origin : '',
      webvisor: false, trackLinks: false, clickmap: false, ecommerce: false,
      accurateTrackBounce: true
    });
  }

  const options = document.createElement('button');
  options.id = 'privacy-options';
  options.type = 'button';
  options.textContent = 'Настройки аналитики';
  document.querySelector('footer').append(options);
  const panel = document.createElement('aside');
  panel.id = 'privacy-panel';
  panel.setAttribute('aria-labelledby', 'privacy-title');
  panel.hidden = true;
  panel.innerHTML = `
    <strong id="privacy-title">Аналитика сайта</strong>
    <p>Яндекс Метрика использует cookie, чтобы считать посещения и показывать нам популярные страницы. Запись сеансов выключена. <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Политика Яндекса</a></p>
    <div><button type="button" value="no">Отказаться</button><button type="button" value="yes">Разрешить</button></div>`;
  document.body.append(panel);
  const first = panel.querySelector('button');

  function apply(choice) {
    panel.hidden = choice === 'yes' || choice === 'no';
    if (choice === 'yes') enable();
    else if (active) {
      active = false;
      window.ym(id, 'destruct');
    }
    options.setAttribute('aria-expanded', String(!panel.hidden));
  }

  options.setAttribute('aria-controls', panel.id);
  options.onclick = () => {
    panel.hidden = false;
    options.setAttribute('aria-expanded', 'true');
    first.focus({preventScroll: true});
  };
  panel.onclick = event => {
    if (!event.target.matches('button')) return;
    const choice = event.target.value;
    try { localStorage.setItem(key, choice); } catch { /* Only for this page. */ }
    apply(choice);
    options.focus({preventScroll: true});
  };
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(readChoice());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(readChoice());
  });
  apply(readChoice());
})();
