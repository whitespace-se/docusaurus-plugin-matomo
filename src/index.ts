import type { LoadContext, Plugin } from '@docusaurus/types';
import type { MatomoPluginOptions } from './types';

type AdditionalTracker = { siteId: string; trackerUrl: string };

/**
 * Serialize a value as a JavaScript literal that is safe to embed in an
 * inline <script> tag (no quote breakouts, no premature </script>).
 */
function js(value: unknown): string {
  return JSON.stringify(String(value)).replace(
    /[<\u2028\u2029]/g,
    (char) => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')
  );
}

export default function pluginMatomo(
  _context: LoadContext,
  options: MatomoPluginOptions
): Plugin<void> {
  const {
    siteId,
    tagManagerContainerId,
    trackingEnabled = true,
    respectDoNotTrack = true,
    disableCookies = false,
    anonymizeIp = false,
    phpScript = 'matomo.php',
    jsScript = 'matomo.js',
    additionalTrackers,
    debug = false,
  } = options;

  // Tolerate trailing slashes so we never emit "https://host//matomo.js"
  const matomoUrl = options.matomoUrl ? String(options.matomoUrl).replace(/\/+$/, '') : '';

  // Validate required options
  const hasTarget = Boolean(siteId || tagManagerContainerId);
  if (!hasTarget) {
    console.warn('Matomo plugin: Either siteId or tagManagerContainerId is required');
  }
  if (!matomoUrl) {
    console.warn('Matomo plugin: matomoUrl is required');
  }

  const isProd = process.env.NODE_ENV === 'production';
  // Never inject a script pointing at "undefined/matomo.js"
  const shouldTrack = (isProd || debug) && trackingEnabled && hasTarget && Boolean(matomoUrl);

  return {
    name: 'docusaurus-plugin-matomo',

    getClientModules() {
      return shouldTrack ? [require.resolve('./client')] : [];
    },

    injectHtmlTags() {
      if (!shouldTrack) {
        return {};
      }

      const scriptContent = tagManagerContainerId
        ? generateTagManagerScript(tagManagerContainerId, matomoUrl)
        : generateTrackingScript({
            siteId: siteId as string,
            matomoUrl,
            respectDoNotTrack,
            disableCookies,
            anonymizeIp,
            phpScript,
            jsScript,
            additionalTrackers,
          });

      return {
        headTags: [
          {
            tagName: 'script',
            innerHTML: scriptContent,
          },
        ],
      };
    },
  };
}

function generateTagManagerScript(containerId: string, matomoUrl: string): string {
  const src = js(`${matomoUrl}/js/container_${containerId}.js`);
  return [
    'var _mtm=window._mtm=window._mtm||[];',
    "_mtm.push({'mtm.startTime':(new Date().getTime()),'event':'mtm.Start'});",
    `(function(){var d=document,g=d.createElement('script'),s=d.getElementsByTagName('script')[0];g.async=true;g.src=${src};s.parentNode.insertBefore(g,s);})();`,
  ].join('\n');
}

function generateTrackingScript({
  siteId,
  matomoUrl,
  respectDoNotTrack,
  disableCookies,
  anonymizeIp,
  phpScript,
  jsScript,
  additionalTrackers,
}: {
  siteId: string;
  matomoUrl: string;
  respectDoNotTrack: boolean;
  disableCookies: boolean;
  anonymizeIp: boolean;
  phpScript: string;
  jsScript: string;
  additionalTrackers?: AdditionalTracker[];
}): string {
  const lines = ['var _paq=window._paq=window._paq||[];'];

  if (respectDoNotTrack) {
    lines.push("_paq.push(['setDoNotTrack',true]);");
  }

  if (disableCookies) {
    lines.push("_paq.push(['disableCookies']);");
  }

  if (anonymizeIp) {
    lines.push("_paq.push(['anonymizeIp']);");
  }

  additionalTrackers?.forEach(({ siteId: additionalSiteId, trackerUrl }) => {
    lines.push(`_paq.push(['addTracker',${js(trackerUrl)},${js(additionalSiteId)}]);`);
  });

  lines.push(
    "_paq.push(['trackPageView']);",
    "_paq.push(['enableLinkTracking']);",
    `_paq.push(['setTrackerUrl',${js(`${matomoUrl}/${phpScript}`)}]);`,
    `_paq.push(['setSiteId',${js(siteId)}]);`,
    `(function(){var d=document,g=d.createElement('script'),s=d.getElementsByTagName('script')[0];g.async=true;g.src=${js(`${matomoUrl}/${jsScript}`)};s.parentNode.insertBefore(g,s);})();`
  );

  return lines.join('\n');
}

export type { MatomoConfig, MatomoPluginOptions } from './types';
