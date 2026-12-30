/* Small things every page needs. */
(function () {
  'use strict';
  // Opened straight from a folder, "about/" would list files, so point links at index.html.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!/^(#|[a-z]+:)/i.test(h)) a.setAttribute('href', h.replace(/\/(?=#|\?|$)/, '/index.html'));
    });
  }
  var mail = (window.SITE || {}).contactEmail;
  document.querySelectorAll('[data-email]').forEach(function (el) {
    if (!mail) return;
    var a = document.createElement('a');
    a.href = 'mailto:' + mail;
    a.textContent = mail;
    el.replaceChildren(a);
  });
  /* Sends "template_downloaded" and "quote_sent" to Google Tag Manager or Analytics once either is added. */
  window.trackEvent = function (name, data) {
    if (typeof window.gtag === 'function') { window.gtag('event', name, data); return; }
    (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, data));
  };
})();
