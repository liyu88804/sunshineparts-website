// Lightweight analytics bootstrap. Nothing is injected unless the env vars are set,
// so the site keeps working (and stays clean) before the IDs exist.
//   VITE_GA_ID      - GA4 measurement id, e.g. G-XXXXXXXXXX
//   VITE_CLARITY_ID - Microsoft Clarity project id

const GA_ID = import.meta.env.VITE_GA_ID;
const CLARITY_ID = import.meta.env.VITE_CLARITY_ID;

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (GA_ID) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false });
  }

  if (CLARITY_ID) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
    document.head.appendChild(script);
  }
}

export function trackPageView(path) {
  if (typeof window === 'undefined') return;
  if (GA_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', { page_path: path, page_location: window.location.origin + path });
  }
  if (CLARITY_ID && typeof window.clarity === 'function') {
    window.clarity('set', 'path', path);
  }
}

export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined') return;
  if (GA_ID && typeof window.gtag === 'function') window.gtag('event', name, {
    ...params, page_location: window.location.origin + window.location.pathname
  });
}