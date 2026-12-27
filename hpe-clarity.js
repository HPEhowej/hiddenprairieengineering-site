/* HPE public-site optional Microsoft Clarity analytics.
 * Do not load Clarity until a visitor explicitly grants permission.
 * GA4 is separate and already disclosed in the footer.
 */
(function () {
  'use strict';
  const key = 'hpe_clarity_consent_v1';
  const project = 'zzelglvn27';
  const settings = document.getElementById('hpe-clarity-settings');
  if (!settings) return;
  if (!window.HPEAnalytics || window.HPEAnalytics.excluded) {
    settings.textContent = 'Clarity disabled for this browser';
    settings.disabled = true;
    return;
  }
  let choice = null;
  let started = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  const banner = document.createElement('section');
  banner.id = 'hpe-clarity-consent';
  banner.setAttribute('aria-label', 'Optional website analytics');
  banner.setAttribute('data-clarity-mask', 'true');
  banner.hidden = true;
  banner.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;max-width:520px;z-index:1000;background:#fff;color:#26372b;border:1px solid #78917b;border-radius:8px;padding:16px;box-shadow:0 3px 18px #0003;font:15px/1.5 system-ui,sans-serif;';
  banner.innerHTML = '<strong>Optional website analytics</strong><p style="margin:6px 0 12px">Allow Microsoft Clarity to record masked website interactions, clicks and scrolling to help us improve this site. This is optional and does not affect access to bidding documents or registration. <a href="https://privacy.microsoft.com/en-us/privacystatement" style="color:#355e3b;text-decoration:underline">Microsoft privacy statement</a>.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-choice="granted" style="background:#355e3b;color:white;border:1px solid #355e3b;border-radius:4px;padding:8px 14px;font:inherit;cursor:pointer">Allow Clarity</button><button type="button" data-choice="denied" style="background:#fff;color:#355e3b;border:1px solid #355e3b;border-radius:4px;padding:8px 14px;font:inherit;cursor:pointer">Decline Clarity</button></div>';
  document.body.appendChild(banner);
  function loadClarity() {
    if (started || navigator.globalPrivacyControl === true) return;
    started = true;
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    window.clarity('consentv2', {ad_Storage:'denied', analytics_Storage:'granted'});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.clarity.ms/tag/' + project;
    document.head.appendChild(tag);
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    banner.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    if (value === 'granted') {
      loadClarity();
    } else if (started) {
      window.clarity('consentv2', {ad_Storage:'denied', analytics_Storage:'denied'});
      // End the active recording; the next page load will not load Clarity.
      window.location.reload();
    }
  }
  function show(focus) {
    banner.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    if (focus) banner.querySelector('[data-choice="denied"]').focus();
  }
  settings.setAttribute('aria-controls', banner.id);
  settings.setAttribute('aria-expanded', 'false');
  settings.addEventListener('click', function () {
    if (navigator.globalPrivacyControl === true) return;
    if (banner.hidden) show(true);
    else { banner.hidden = true; settings.setAttribute('aria-expanded', 'false'); }
  });
  banner.addEventListener('click', function (event) {
    const button = event.target.closest('button[data-choice]');
    if (button) { save(button.dataset.choice); settings.focus(); }
  });
  if (navigator.globalPrivacyControl === true) {
    settings.textContent = 'Clarity disabled by Global Privacy Control';
    settings.disabled = true;
  } else if (choice === 'granted') loadClarity();
  else if (choice !== 'denied') show(false);
})();
