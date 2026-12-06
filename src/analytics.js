const GA_MEASUREMENT_ID = 'G-NPCY0YQXCD';
const GA_CONSENT_KEY = 'onebill-ga4-consent';

function getGtag() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };
  return window.gtag;
}

export function getAnalyticsConsent() {
  try {
    const value = window.localStorage.getItem(GA_CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

function setConsent(value) {
  try {
    window.localStorage.setItem(GA_CONSENT_KEY, value);
  } catch {
    // Analytics remains disabled when the browser does not allow storage.
  }
}

function loadGoogleTag() {
  if (!document.querySelector(`script[data-onebill-ga4="${GA_MEASUREMENT_ID}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    script.dataset.onebillGa4 = GA_MEASUREMENT_ID;
    document.head.appendChild(script);
  }
}

export function enableAnalytics() {
  const gtag = getGtag();
  gtag('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  loadGoogleTag();
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
}

export function recordAnalyticsConsent(value) {
  setConsent(value);
}

export function trackPageView() {
  if (getAnalyticsConsent() !== 'granted' || typeof window.gtag !== 'function') return;
  const pagePath = window.location.pathname.replace(/\/$/, '') || '/';
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: `${window.location.origin}${pagePath}`,
    page_path: pagePath,
  });
}

export function trackDownloadClick(buttonText, downloadDestination) {
  if (getAnalyticsConsent() !== 'granted' || typeof window.gtag !== 'function') return;
  const pagePath = window.location.pathname.replace(/\/$/, '') || '/';
  window.gtag('event', 'download_click', {
    button_text: buttonText,
    download_destination: downloadDestination,
    page_location: `${window.location.origin}${pagePath}`,
    transport_type: 'beacon',
  });
}
