// Counts visits and App Store button clicks for Meta, so an ad on Instagram or Facebook can be judged.
// It does nothing until this app has a pixel of its own: put its number between the quotes to turn it on,
// and rewrite "This website" on the Privacy page in the same change, which today says there is no visit tracking.
// The app itself tracks nothing. Not served to visitors in the EU, EEA, UK or Switzerland
// (functions/_middleware.js), and skipped for a browser that sends Global Privacy Control.
const VOCALTUNE_META_PIXEL_ID = '';

if (VOCALTUNE_META_PIXEL_ID && !navigator.globalPrivacyControl) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
  s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', VOCALTUNE_META_PIXEL_ID);
  fbq('track', 'PageView');
  // Meta's standard Lead event for an App Store click: a custom name cannot be optimized on until it is approved.
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href*="id6757347332"]')) fbq('track', 'Lead', { content_name: 'App Store' });
  });
}
