// One take, two files. Both are decoded, started on the same tick and left running together; the switch only
// turns one down and the other up over 30 ms, so there is no gap and the song keeps its place.
(() => {
const $ = id => document.getElementById(id);
const FILES = ['/assets/rising-original.m4a', '/assets/rising-tuned.m4a'], FADE = .03;
let ctx, out, gains = [], buffers, loading, sources = [], sleeper;
let which = 0, at = 0, zero = 0, playing = false, wanted = false;

// Fetched and decoded before anyone presses play. An offline context may decode without a tap; a live one may not start.
const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
const decode = data => new Promise((ok, no) => new Offline(1, 1, 48000).decodeAudioData(data, ok, no));
const load = () => loading ||= Promise.all(FILES.map(f => fetch(f, { priority: 'low' }).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r.arrayBuffer(); }).then(decode)))
  .then(got => buffers = got).catch(e => { loading = null; throw e; });

function wake() {                                  // called inside the tap, which is what iPhone Safari asks for
  clearTimeout(sleeper);
  // An iPhone with its ring switch off mutes web audio unless the page says it is playing media.
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
  if (!ctx || !['running', 'suspended'].includes(ctx.state)) {
    if (ctx) ctx.close().catch(() => {});
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    gains = [0, 1].map(i => { const g = ctx.createGain(); g.gain.value = +(i === which); g.connect(out); return g; });
    const mine = ctx;
    ctx.onstatechange = () => { if (mine === ctx && playing && ctx.state !== 'running') pause(); };   // a call, a lock, an unplug
  }
  return ctx.resume();
}
function ramp(param, to, secs) {
  const now = ctx.currentTime, from = param.value;
  param.cancelScheduledValues(now); param.setValueAtTime(from, now); param.linearRampToValueAtTime(to, now + secs);
}
function begin() {
  const when = ctx.currentTime + .02;
  sources = buffers.map((b, i) => { const s = ctx.createBufferSource(); s.buffer = b; s.connect(gains[i]); s.start(when, at); return s; });
  sources[0].onended = () => { halt(); at = 0; rest(); };          // the end of the song: back to the top
  zero = when - at; playing = true;
  ramp(out.gain, 1, .03);
}
function halt() {
  at = Math.max(0, ctx.currentTime - zero); playing = false;
  sources[0].onended = null;
  if (ctx.state === 'running') ramp(out.gain, 0, .02);
  for (const s of sources) s.stop(ctx.currentTime + .03);
  sources = [];
}
async function play() {
  wanted = true; show(); $('trouble').textContent = '';
  const ready = wake();
  try {
    await Promise.all([ready, load()]);
    if (wanted && !playing) begin();
  } catch (e) {
    console.error(e); wanted = false; show();
    $('trouble').textContent = 'The audio didn’t load. Try again.';
  }
}
function pause() { if (playing) halt(); rest(); }
function rest() {
  wanted = false; show();
  clearTimeout(sleeper); sleeper = setTimeout(() => { if (!wanted && ctx) ctx.suspend(); }, 80);
}
function choose(i) {
  which = i;
  if (ctx) gains.forEach((g, k) => ramp(g.gain, +(k === i), FADE));
}
function show() {
  $('player').classList.toggle('on', wanted);
  $('play').setAttribute('aria-label', wanted ? 'Pause' : 'Play');
}

$('play').addEventListener('click', () => wanted ? pause() : play());
$('flip').addEventListener('change', e => choose(+e.target.value));
document.addEventListener('visibilitychange', () => { if (document.hidden && wanted) pause(); });
choose(+document.querySelector('#flip :checked').value);
load().catch(() => {});                            // a failure here is tried again, and reported, on the first press

// Apple's campaign tag: the store buttons say "site" unless a post or an ad sent the visitor here with ?ct=<name>,
// and then they carry that name on, so App Store Connect can tell them apart.
const ct = (new URLSearchParams(location.search).get('ct') || '').replace(/[^\w-]/g, '').slice(0, 40);
if (ct) for (const a of document.querySelectorAll('a[href*="apps.apple.com"]')) a.href = a.href.replace('ct=site', 'ct=' + ct);
})();
