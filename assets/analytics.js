/* armantik.com visit counter: Cloudflare Web Analytics.
   Loaded on every page. It counts page views without cookies, without saving anything in the visitor's browser,
   and without following anyone from site to site. What it does is explained on the privacy page.
   TOKEN is the site token from the Cloudflare dashboard (Observability, Web Analytics, armantik.com, JS snippet).
   It is not a secret: it sits in the page source of every site that uses the counter. While TOKEN is empty,
   this file does nothing and no request leaves the site. The script tag matches Cloudflare's own snippet.
   It also stays quiet when the browser sends Do Not Track or Global Privacy Control, and on any address
   other than armantik.com, so previews and local tests are not counted. */
(function () {
  var TOKEN = '039e158fabcb4455bcadb23566da97ac';
  if (!TOKEN) return;
  var host = location.hostname;
  if (host !== 'armantik.com' && host !== 'www.armantik.com') return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  var s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
  document.head.appendChild(s);
})();
