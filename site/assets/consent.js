// Cookie banner and Google tags (Tag Manager and Google Ads).
// Nothing from Google loads until the visitor clicks "Akzeptieren".
// The choice is stored in localStorage under "ks-consent" ("granted" or "denied").
(function () {
  var GTM_ID = 'GTM-5XG4MHXC';
  var ADS_ID = 'AW-18567654845';
  var CONVERSION = ADS_ID + '/J_WcCNjIhNIdEL3b35VF';
  var KEY = 'ks-consent';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  var loaded = false;
  var pendingConversion = false;

  function choice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function addScript(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  function loadGoogle() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    addScript('https://www.googletagmanager.com/gtm.js?id=' + GTM_ID);
    addScript('https://www.googletagmanager.com/gtag/js?id=' + ADS_ID);
    gtag('js', new Date());
    gtag('config', ADS_ID);
    if (pendingConversion) sendConversion();
  }

  function sendConversion() {
    pendingConversion = false;
    gtag('event', 'conversion', { send_to: CONVERSION });
  }

  // Called once by kontakt.html after the server confirmed the form was sent.
  // Without consent yet, it waits for "Akzeptieren" on this page; after "Ablehnen" it does nothing.
  window.ksConversion = function () {
    if (loaded) sendConversion();
    else if (choice() !== 'denied') pendingConversion = true;
  };

  function save(value) {
    try { localStorage.setItem(KEY, value); } catch (e) { /* private mode: ask again next time */ }
  }

  function showBanner() {
    if (document.getElementById('ks-consent')) return;
    var box = document.createElement('div');
    box.id = 'ks-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookies');
    box.innerHTML =
      '<p>Wir verwenden Cookies von Google, um zu sehen, ob unsere Werbung ankommt. ' +
      '<a href="/Datenschutzerkl%C3%A4rung.html">Mehr dazu</a></p>' +
      '<div class="ks-consent-buttons">' +
      '<button type="button" data-consent="denied">Ablehnen</button>' +
      '<button type="button" data-consent="granted" class="ks-consent-ok">Akzeptieren</button>' +
      '</div>';
    box.addEventListener('click', function (event) {
      var value = event.target.getAttribute && event.target.getAttribute('data-consent');
      if (!value) return;
      save(value);
      box.remove();
      if (value === 'granted') loadGoogle();
      else pendingConversion = false;
    });
    document.body.appendChild(box);
  }

  // Link "Cookie-Einstellungen ändern" in the Datenschutzerklärung.
  window.ksConsentSettings = function () {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    if (loaded) { location.reload(); return; }
    showBanner();
  };

  var current = choice();
  if (current === 'granted') {
    loadGoogle();
  } else if (current !== 'denied') {
    if (document.body) showBanner();
    else document.addEventListener('DOMContentLoaded', showBanner);
  }
})();
