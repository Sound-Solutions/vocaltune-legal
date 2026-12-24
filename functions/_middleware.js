// The site lives at vocaltune.soundsolutions.cc. The address Cloudflare assigns the project forwards there,
// path and query kept.
//
// The visit-tracking script is not served where the law wants a visitor's consent first (EU, EEA, UK,
// Switzerland): those visitors get an empty script, so the site needs no consent banner.
const HOME = 'vocaltune.soundsolutions.cc';
const CONSENT_FIRST = new Set(('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE ' +
  'IS LI NO GB CH').split(' '));

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname.endsWith('.pages.dev')) {
    url.hostname = HOME;
    return Response.redirect(url.toString(), 301);
  }
  if (url.pathname === '/visits.js' && CONSENT_FIRST.has(request.cf && request.cf.country)) {
    return new Response('// no visit tracking here\n', {
      headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'private, no-store' },
    });
  }
  return next();
}
