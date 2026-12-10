import type { ClientModule } from '@docusaurus/types';

type LocationLike = { pathname?: string; search?: string; hash?: string };

const toUrl = ({ pathname, search, hash }: LocationLike): string =>
  (pathname || '') + (search || '') + (hash || '');

// Client-side module for handling SPA navigation tracking
const clientModule: ClientModule = {
  onRouteDidUpdate({ location, previousLocation }) {
    // Don't track the initial page load, it's already tracked by the embedded script
    if (!previousLocation) {
      return;
    }

    const customUrl = toUrl(location);
    const referrerUrl = toUrl(previousLocation);
    if (customUrl === referrerUrl) {
      return;
    }

    // Docusaurus updates document.title on the next tick (react-helmet-async),
    // so defer to report the new page's title instead of the previous one's.
    setTimeout(() => {
      const paq = window._paq;
      if (!paq || typeof paq.push !== 'function') {
        return;
      }
      paq.push(['setReferrerUrl', referrerUrl]);
      paq.push(['setCustomUrl', customUrl]);
      paq.push(['setDocumentTitle', document.title]);
      paq.push(['trackPageView']);
    }, 0);
  },
};

export default clientModule;
