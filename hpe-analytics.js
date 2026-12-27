/* HPE first-party analytics preference. Runs synchronously before either vendor tag.
 * Internal and test modes send no GA4 or Clarity events, including CTA clicks.
 * The preference is not authentication and never changes access to site content.
 */
(function () {
  'use strict';
  const key = 'hpe_analytics_mode_v1';
  const measurement = 'G-5EZ66W4JTW';
  const valid = value => ['internal','test','normal'].includes(value);
  const preferencePage = document.currentScript && document.currentScript.hasAttribute('data-preferences');
  function stored() {
    try {
      const item = document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='));
      const value = item && item.slice(key.length+1);
      if (valid(value)) return value;
    } catch (_) {}
    try {
      const value = localStorage.getItem(key);
      if (valid(value)) return value;
    } catch (_) {}
    return null;
  }
  function save(value) {
    try { localStorage.setItem(key,value); } catch (_) {}
    try {
      const domain = /^(www\.)?hiddenprairieengineering\.com$/i.test(location.hostname)
        ? '; Domain=hiddenprairieengineering.com' : '';
      document.cookie = key+'='+value+'; Max-Age=31536000; Path=/; SameSite=Lax; Secure'+domain;
    } catch (_) {}
    return stored() === value;
  }
  const url = new URL(location.href);
  const requested = url.searchParams.get('hpe-analytics');
  const explicit = valid(requested);
  const mode = explicit ? requested : (stored() || 'normal');
  const persisted = explicit ? save(mode) : stored() === mode;
  if (explicit && !preferencePage && persisted) {
    url.searchParams.delete('hpe-analytics');
    try { history.replaceState(null,'',url.pathname+url.search+url.hash); } catch (_) {}
  }
  const excluded = mode !== 'normal' || preferencePage;
  window.HPEAnalytics = Object.freeze({mode:mode, excluded:!!excluded, persisted:persisted});
  document.documentElement.setAttribute('data-hpe-analytics',mode);
  window['ga-disable-'+measurement] = !!excluded;
  // Existing inline CTA handlers call gtag even on excluded pages; use a no-op.
  window.gtag = function() {};
  if (!excluded) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurement, {
      allow_google_signals:false,
      allow_ad_personalization_signals:false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id='+measurement;
    document.head.appendChild(tag);
  }
  // Re-evaluate restored pages if analytics preferences changed in another tab.
  window.addEventListener('pageshow',function(event) {
    if (event.persisted && stored() && stored() !== mode) location.reload();
  });
})();
