/* ============================================================================
 * plan-render.js 3.0.0 · Start Here / My Hormone Plan · page display
 * ----------------------------------------------------------------------------
 * Needs plan-maps.js (window.HormonePlan) loaded first. Draws into the empty
 * <div id="hormone-plan-root">. Everything is saved on the visitor's device:
 *   hp_plan_v1 = { answers, savedAt, weekIndex, seen, done[], days{}, log[], past{} }
 * `past` keeps the progress of other problems, so changing an answer never
 * deletes anything. `seen`, `days`, `log` and `past` are new in version 3. Older saved plans open as before.
 * ==========================================================================*/
(function () {
  'use strict';
  var ROOT_ID = 'hormone-plan-root', KEY = 'hp_plan_v1', DAY = 86400000;
  var BRAND = { men: ['#11294A', '#F3F6FA'], women: ['#70465F', '#FAF4F8'] };
  var EMERGENCY = 'Call your local emergency number (999 in the UK, 112 in the EU, 911 in the US).';
  var PHOTO = 'https://cdn.prod.website-files.com/69ff750b2b104a42071c24b4/6b36f5af85e8db03f411a72a_photo-1713617663351-2ac05e7367f4.webp';
  var state = { answers: {}, step: 0, root: null, moved: false };

  function H() { return window.HormonePlan; }
  function ready() { return typeof H() === 'object' && typeof H().buildPlan === 'function'; }

  /* ---- saved plan --------------------------------------------------------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function same(a, b) {
    return !!(a && b) && a.track === b.track && a.goal === b.goal && a.ageBand === b.ageBand && a.stage === b.stage && (a.periods || '') === (b.periods || '') && (a.impact || '') === (b.impact || '');
  }
  function fresh(ans) { return { answers: ans, savedAt: Date.now(), weekIndex: 0, seen: 0, done: [], days: {}, log: [] }; }

  function progress(s) { return { savedAt: s.savedAt, weekIndex: s.weekIndex || 0, seen: s.seen, done: s.done || [], days: s.days || {}, log: s.log || [] }; }
  /* make a plan with these answers; keep or bring back the progress for the same problem */
  function change(prev, ans, carried) {
    var s = fresh(ans), id = ans.track + ':' + ans.goal, k, p;
    if (prev && prev.answers) {
      s.past = prev.past || {};
      s.past[prev.answers.track + ':' + prev.answers.goal] = progress(prev);
      p = s.past[id]; delete s.past[id];
    }
    p = p || carried;
    if (p) for (k in p) if (p[k] !== undefined) s[k] = p[k];
    save(s); return s;
  }

  /* ---- plan links: #t=men&g=energy&a=40s&s=starting (&p= periods, &i= impact)
   * and the progress: &w= first day, &n= step, &d= done steps, &l= weekly scores.
   * Answers are health data. They go behind the # so they are not sent to any
   * server or to the site statistics, and are taken out of the address bar at
   * once. Old links with ? still open. ------------------------------------- */
  function readURL() {
    try {
      var q = {}; (window.location.search.replace(/^\?/, '') + '&' + window.location.hash.replace(/^#/, '')).split('&').forEach(function (x) { var i = x.indexOf('='); if (i > 0) q[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1)); });
      if (!q.t || !q.g || !q.a || !q.s) return null;
      var n = H().normalise({ track: q.t, goal: q.g, ageBand: q.a, stage: q.s, periods: q.p, impact: q.i });
      if (n.track !== q.t || n.goal !== q.g || n.ageBand !== q.a || n.stage !== q.s) return null;
      var o = { track: n.track, goal: n.goal, ageBand: n.ageBand, stage: n.stage };
      if (n.periods) o.periods = n.periods;
      if (n.impact) o.impact = n.impact;
      var c = null, w = parseInt(q.w, 36) * DAY, now = Date.now();
      if (w > now - 1500 * DAY && w <= now) {
        c = { savedAt: w, weekIndex: Math.min(200, parseInt(q.n, 10) || 0), days: {},
          done: (q.d || '').split('.').filter(function (x) { return /^\d{1,2}$/.test(x) && x < 15; }).map(Number),
          log: (q.l || '').split('.').filter(function (x) { return /^\d{1,3}-[1-5]$/.test(x); }).map(function (x) { return x.split('-').map(Number); }) };
        c.seen = elapsed(c);
      }
      return { answers: o, carried: c };
    } catch (e) { return null; }
  }
  function planURL(a) {
    return window.location.pathname + '#t=' + encodeURIComponent(a.track) + '&g=' + encodeURIComponent(a.goal) + '&a=' + encodeURIComponent(a.ageBand) +
      '&s=' + encodeURIComponent(a.stage) + (a.periods ? '&p=' + encodeURIComponent(a.periods) : '') + (a.impact ? '&i=' + encodeURIComponent(a.impact) : '');
  }
  function keepURL(s) {
    var u = planURL(s.answers); if (!s.savedAt) return u;
    return u + '&w=' + Math.floor(s.savedAt / DAY).toString(36) + '&n=' + (s.weekIndex || 0) + ((s.done || []).length ? '&d=' + s.done.join('.') : '') +
      ((s.log || []).length ? '&l=' + s.log.map(function (x) { return x.join('-'); }).join('.') : '');
  }
  function cleanURL() { try { if (/[?&#]t=/.test(window.location.href)) window.history.replaceState(null, '', window.location.pathname); } catch (e) {} }
  /* statistics get the name of the action only, never an answer */
  function track(action) { try { if (typeof window.gtag === 'function') window.gtag('event', action, { event_category: 'start_here' }); } catch (e) {} }

  /* ---- time --------------------------------------------------------------- */
  function elapsed(s) { var t = s && s.savedAt; if (!t) return 0; var w = Math.floor((Date.now() - t) / (7 * DAY)); return w > 0 ? w : 0; }
  /* version 2 moved the step on by itself; take that place over once */
  function upgrade(s) { if (typeof s.seen !== 'number') { s.seen = elapsed(s); s.weekIndex = Math.max(s.seen, s.weekIndex || 0); save(s); } return s; }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function link(h, t, cls) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' target="_blank" rel="noopener" href="' + esc(h) + '">' + esc(t) + '</a>'; }
  /* step texts can hold {label|/address} */
  function rich(t) { return esc(t).replace(/\{([^|{}]+)\|(\/[a-z0-9\/-]+)\}/g, '<a target="_blank" rel="noopener" href="$2">$1</a>'); }
  function plain(t) { return String(t).replace(/\{([^|{}]+)\|[^}]+\}/g, '$1'); }

  /* ======================================================================== *
   * STYLE
   * ======================================================================== */
  var R = '#' + ROOT_ID + ' ';
  var CSS = '#' + ROOT_ID + '{--ink:#26313D;--soft:#586473;--line:#E6DFCF;--gold:#B58A3A;--goldt:#80611C;--paper:#fff;--cream:#FBF8F1;--acc:#11294A;--tint:#F3F6FA;'
  + '--serif:"Fraunces",Georgia,serif;--sans:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;scroll-margin-top:96px}'
  + R + '*{box-sizing:border-box}'
  + R + '.hp-wrap{max-width:936px;margin:0 auto;padding:0 18px;font-family:var(--sans);color:var(--ink);font-size:16px;line-height:1.6}'
  + R + 'h1,' + R + 'h2,' + R + 'h3{font-family:var(--serif);font-weight:500;color:var(--acc);letter-spacing:-.005em;margin:0;text-wrap:balance}'
  + R + 'h1:focus,' + R + 'h2:focus{outline:none}'
  + R + 'p{margin:0}'
  + R + 'ul,' + R + 'ol{list-style:none;margin:0;padding:0}'
  + R + 'a{color:var(--acc);text-decoration:underline;text-decoration-color:var(--gold);text-decoration-thickness:1.5px;text-underline-offset:3px;font-weight:600}'
  + R + 'h2 a{font-weight:inherit}' + R + 'a:hover{text-decoration-color:var(--acc)}'
  + R + 'a:focus-visible,' + R + 'button:focus-visible,' + R + 'summary:focus-visible{outline:2px solid var(--gold);outline-offset:3px;border-radius:6px}'
  + R + '.eye{font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;color:var(--goldt)}'
  /* quiet buttons: small to look at, 44px to touch */
  + R + '.bt{font:600 14px/1.2 var(--sans);color:var(--acc);background:var(--paper);border:1px solid var(--line);border-radius:999px;padding:10px 16px;min-height:44px;cursor:pointer;transition:border-color .15s,background .15s}'
  + R + '.bt:hover{border-color:var(--gold);background:var(--cream)}'
  + R + '.bt.main{background:var(--acc);border-color:var(--acc);color:#fff}' + R + '.bt.main:hover{opacity:.92}'
  + R + '.bt.txt{border-color:transparent;background:none;padding:10px 6px;text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:3px}'
  /* questions */
  + R + '.q{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:26px}'
  + R + '.one{max-width:680px;margin:0 auto}' + R + '[hidden]{display:none!important}'
  + R + '.first{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);grid-template-rows:auto auto 1fr;gap:0 44px;align-items:start}'
  + R + '.intro{grid-column:1}' + R + '.intro h1{font-size:38px;line-height:1.12;margin:10px 0 12px}' + R + '.intro p:not(.eye){color:var(--soft);font-size:18px;margin-bottom:22px}'
  + R + '.first .q{grid-column:1}' + R + '.pic{grid-column:2;grid-row:1 / span 3;width:100%;height:100%;max-height:560px;object-fit:cover;object-position:50% 45%;border-radius:16px;background:#DFE5D8}'
  + R + '.gets{grid-column:1;display:grid;grid-template-columns:1fr 1fr;gap:6px 20px;margin-top:20px;font-size:15px;color:var(--soft)}' + R + '.gets li{padding-left:18px;position:relative}' + R + '.gets li:before{content:"";position:absolute;left:0;top:.62em;width:8px;height:2px;background:var(--gold)}'
  + R + '.bar{display:flex;align-items:center;gap:12px;margin-bottom:18px;font-size:13px;color:var(--soft)}'
  + R + '.bar i{flex:1;height:4px;border-radius:4px;background:#EEE8DA}' + R + '.bar i.on{background:var(--gold)}'
  + R + '.q h2{font-size:24px;line-height:1.2}' + R + '.q .sub{color:var(--soft);font-size:15px;margin:6px 0 16px}' + R + '.q h3{font-size:19px;margin:22px 0 12px}'
  + R + '.ops{display:grid;gap:9px}' + R + '.ops.two{grid-template-columns:1fr 1fr}'
  + R + '.op{display:block;width:100%;text-align:left;font:500 16px/1.35 var(--sans);color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:14px 16px;min-height:52px;cursor:pointer;transition:border-color .15s,background .15s}'
  + R + '.op:hover{border-color:var(--gold);background:var(--cream)}'
  + R + '.op[aria-pressed=true]{border-color:var(--acc);background:var(--tint);box-shadow:inset 0 0 0 1px var(--acc)}'
  + R + '.op small{display:block;font-size:14px;color:var(--soft);font-weight:400;margin-top:2px}'
  + R + '.two .op{text-align:center;font-weight:600;padding:22px 12px}'
  + R + '.ft{display:flex;align-items:center;gap:10px;margin-top:16px;min-height:44px;font-size:14px;color:var(--soft);flex-wrap:wrap}'
  /* plan */
  + R + '.hero{background:var(--acc);color:#F2EFE6;border-radius:18px;padding:30px 30px 24px}'
  + R + '.hero .eye{color:#E4CF9B}' + R + '.hero h1{color:#fff;font-size:30px;line-height:1.16;margin:8px 0 10px;max-width:22em}'
  + R + '.hero p{max-width:38em}' + R + '.hero p+p{margin-top:8px;color:#E4CF9B}'
  + R + '.chips{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin-top:16px;font-size:14px}'
  + R + '.chips span{border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:4px 12px}'
  + R + '.chips button{font:600 14px var(--sans);color:#fff;background:none;border:0;padding:10px 6px;min-height:44px;cursor:pointer;text-decoration:underline;text-decoration-color:#E4CF9B;text-underline-offset:3px}'
  + R + '.sec{margin-top:34px}' + R + '.sec>h2{font-size:24px;line-height:1.2;margin-bottom:12px}' + R + '.lead{color:var(--soft);margin:-4px 0 14px}'
  + R + '.card{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:22px 24px}'
  + R + '.alert{margin-top:14px;background:#FFF8F4;border:1px solid #EBCDBF;border-radius:16px;padding:18px 24px;font-size:15px}'
  + R + '.alert h2{font-size:18px;color:#7A2E1D;margin-bottom:6px}' + R + '.alert b{color:#7A2E1D}'
  + R + '.alert li{position:relative;padding-left:16px;margin-top:3px}' + R + '.alert li:before{content:"";position:absolute;left:2px;top:.66em;width:5px;height:5px;border-radius:50%;background:#B5624A}'
  + R + '.alert .imp{margin-bottom:8px}'
  + '@media(min-width:701px){' + R + '.alert ul{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}}'
  + R + '.alert .now{margin-top:10px;padding-top:10px;border-top:1px solid #EBCDBF}'
  + R + '.wk{margin-top:14px;border-color:#DCC793;background:var(--cream)}'
  + R + '.wk h2{font-size:25px;line-height:1.22;margin:6px 0 14px}'
  + R + '.days{display:flex;gap:8px;flex-wrap:wrap}'
  + R + '.day{width:44px;height:44px;border-radius:50%;border:1px solid #D9CCA9;background:var(--paper);font:600 14px var(--sans);color:var(--ink);cursor:pointer;padding:0}'
  + R + '.day.today{border:2px solid var(--gold)}' + R + '.day[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}' + R + '.day:disabled{color:#8C95A0;background:none;cursor:default;border-style:dashed}'
  + R + '.hint{font-size:14px;color:var(--soft);margin-top:8px}'
  + R + '.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}'
  + R + '.chk{margin-top:14px;padding:20px 24px}' + R + '.chk h2{font-size:19px;margin-bottom:12px}'
  + R + '.sc{display:flex;gap:8px}' + R + '.ends{display:flex;justify-content:space-between;max-width:252px;font-size:13px;color:var(--soft);margin-top:3px}'
  + R + '.sc button{width:44px;height:44px;border-radius:10px;border:1px solid #D9CCA9;background:var(--paper);font:600 16px var(--sans);color:var(--acc);cursor:pointer;padding:0}'
  + R + '.sc button:hover{border-color:var(--gold)}' + R + '.sc button[aria-pressed=true]{background:var(--acc);color:#fff;border-color:var(--acc)}'
  + R + '.bars{display:flex;gap:8px;align-items:flex-end;margin-top:14px;min-height:0}' + R + '.bars div{width:30px;text-align:center;font-size:12px;color:var(--soft);line-height:1.3}'
  + R + '.bars i{display:block;background:var(--gold);border-radius:4px 4px 0 0;margin-bottom:4px}' + R + '.bars b{display:block;color:var(--ink);font-weight:600}'
  + R + 'details{border-top:1px solid var(--line)}' + R + 'details:last-of-type{border-bottom:1px solid var(--line)}'
  + R + 'summary{cursor:pointer;list-style:none;padding:15px 30px 15px 0;position:relative;font-weight:600;color:var(--acc);min-height:44px}' + R + 'summary::-webkit-details-marker{display:none}'
  + R + 'summary:after{content:"";position:absolute;right:8px;top:21px;width:8px;height:8px;border-right:2px solid var(--gold);border-bottom:2px solid var(--gold);transform:rotate(45deg);transition:transform .15s}'
  + R + 'details[open]>summary:after{transform:rotate(225deg);top:25px}' + R + 'details .in{padding:0 0 18px}'
  + R + '.wk details{margin-top:16px;border-color:#E4D8B8;border-bottom:0!important}' + R + '.wk details .in{padding-bottom:0}'
  + R + '.stp li{display:flex;gap:12px;align-items:flex-start;padding:5px 0;font-size:15px}'
  + R + '.stp button{flex:none;width:44px;height:44px;margin:-8px 0 -8px -9px;border:0;background:none;cursor:pointer;padding:0;display:grid;place-items:center}'
  + R + '.stp button span{width:24px;height:24px;border-radius:50%;border:1px solid #CDBD92;background:var(--paper);font:600 12px/22px var(--sans);color:var(--soft)}'
  + R + '.nn{flex:none;min-width:22px;color:var(--soft)}' + R + '.stp li.done button span{background:var(--gold);border-color:var(--gold);color:#fff}' + R + '.stp li.done p{color:var(--soft)}' + R + '.stp li.cur p{font-weight:600}'
  + R + '.pr li{display:flex;gap:16px;padding:18px 0;border-top:1px solid var(--line)}' + R + '.pr li:first-child{border-top:0;padding-top:2px}' + R + '.pr li:last-child{padding-bottom:2px}'
  + R + '.pr .n{flex:none;width:32px;height:32px;border-radius:50%;background:var(--tint);color:var(--acc);font:500 17px/32px var(--serif);text-align:center}'
  + R + '.pr h3{font-size:19px;line-height:1.25;margin-bottom:4px}' + R + '.more{margin-top:7px;font-size:15px}' + R + '.src{font-size:13px;color:var(--soft);margin-top:5px}' + R + '.src a{font-weight:400;color:var(--soft)}'
  + R + '.lks{display:flex;flex-direction:column;gap:9px;margin-top:12px;font-size:15px}'
  + R + '.ask{margin-top:18px;background:var(--tint);border-radius:12px;padding:16px 18px}' + R + '.ask h3{font-size:18px;margin-bottom:6px}' + R + '.ask li{padding-left:18px;position:relative;margin-top:4px;font-size:15px}' + R + '.ask li:before{content:"?";position:absolute;left:2px;color:var(--goldt);font-weight:700}'
  + R + '.rc{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}'
  + R + '.rc a{display:block;background:var(--paper);border:1px solid var(--line);border-radius:14px;overflow:hidden;text-decoration:none;line-height:1.35;font-size:15px}' + R + '.rc a:hover{border-color:var(--gold)}'
  + R + '.rc img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;background:#F1ECE1;font-size:0}' + R + '.rc div{padding:11px 14px 14px}' + R + '.rc small{display:block;color:var(--goldt);font-size:13px;font-weight:600;margin-bottom:2px}'
  + R + '.fd{display:grid;grid-template-columns:1.6fr 1fr;gap:18px 26px;margin-top:20px}' + R + '.fd h3{font-size:17px;margin-bottom:8px}' + R + '.tags{display:flex;flex-wrap:wrap;gap:8px}'
  + R + '.tags a{border:1px solid #CFDDD0;background:#F5FAF5;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:500;text-decoration:none;line-height:1.4}' + R + '.tags.l a{border-color:#E9D3CA;background:#FDF7F4}' + R + '.tags a:hover{border-color:var(--gold)}'
  + R + '.tl{display:flex;gap:20px;align-items:center;justify-content:space-between;background:var(--tint);border-color:transparent}' + R + '.tl h3{font-size:20px;margin-bottom:4px}' + R + '.tl a.bt{flex:none;text-decoration:none;display:inline-flex;align-items:center}'
  + R + '.sp li{padding:12px 0;border-top:1px solid var(--line);font-size:15px}' + R + '.sp li:first-child{border-top:0;padding-top:0}' + R + '.vd{display:inline-block;font-size:13px;font-weight:600;border-radius:6px;padding:1px 8px;margin-left:8px;background:#F1ECE0;color:#5E5437}' + R + '.vd.good{background:#E4EFE5;color:#2F5A3A}' + R + '.vd.ask{background:#FBEAE3;color:#7A2E1D}'
  + R + '.end{margin-top:34px;padding-top:18px;border-top:1px solid var(--line);font-size:14px;color:var(--soft)}' + R + '.end .row{margin:0 0 14px}'
  + R + '.nt{margin:14px 0 0}' + R + '.ak{margin-top:14px}' + R + '.ak h2{font-size:19px;margin-bottom:10px}' + R + '.ak .row{margin-top:0}'
  + R + '.sh{background:var(--tint);border-radius:14px;padding:14px 18px;margin-bottom:14px;font-size:15px}'
  + '@media(max-width:700px){' + R + '.wrap,' + R + '.hp-wrap{padding:0 14px}' + R + '.first{display:block}' + R + '.intro h1{font-size:30px}' + R + '.intro p:not(.eye){font-size:17px;margin-bottom:18px}' + R + '.pic{height:auto;max-height:none;aspect-ratio:16/10;object-position:50% 42%;margin-top:20px}' + R + '.gets{grid-template-columns:1fr;margin-top:16px}' + R + '.chk{padding:16px}' + R + '.q{padding:20px 16px}' + R + '.q h2{font-size:22px}'
  + R + '.hero{padding:22px 18px 16px;border-radius:16px}' + R + '.hero h1{font-size:25px}' + R + '.card{padding:18px 16px}' + R + '.alert{padding:15px 16px}' + R + '.wk h2{font-size:22px}' + R + '.sec>h2{font-size:22px}'
  + R + '.days{gap:0;justify-content:space-between;flex-wrap:nowrap}' + R + '.day{width:40px;height:44px}'
  + R + '.rc{grid-template-columns:1fr;gap:10px}' + R + '.rc a{display:flex}' + R + '.rc img{width:112px;height:96px;flex:none;aspect-ratio:auto}' + R + '.fd{grid-template-columns:1fr}' + R + '.tl{flex-direction:column;align-items:flex-start;gap:14px}' + R + '.pr li{gap:12px}}'
  + '@media(max-width:359px){' + R + '.day{width:36px}' + R + '.two .op{padding:18px 8px}}'
  + '@media(prefers-reduced-motion:reduce){' + R + '*{transition:none!important}}'
  + '@media print{' + R + '.np,' + R + '.bt,' + R + '.chips button,' + R + '.sc,' + R + '.rc img{display:none!important}' + R + '.hero{background:none;color:#000;border:1px solid #999}' + R + '.hero h1,' + R + '.hero .eye,' + R + '.hero p+p{color:#000}' + R + '.chips span{border-color:#999}'
  + R + '.card,' + R + '.pr li,' + R + '.alert,' + R + '.sec{break-inside:avoid}}';

  function injectHead() {
    if (!document.getElementById('hp-style')) { var s = document.createElement('style'); s.id = 'hp-style'; s.textContent = CSS; document.head.appendChild(s); }
    if (!document.getElementById('hp-fonts')) {
      var l = document.createElement('link'); l.id = 'hp-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap';
      document.head.appendChild(l);
    }
  }
  function brand(t) { var b = BRAND[t] || BRAND.men; state.root.style.setProperty('--acc', b[0]); state.root.style.setProperty('--tint', b[1]); }

  /* swap the view; after the first one, bring the top into sight and tell screen readers */
  function mount(node) {
    document.documentElement.classList.toggle('hp-on', !!node.querySelector('.hero'));
    document.documentElement.classList.remove('hp-how');
    var w = state.root.querySelector('.hp-wrap'); w.innerHTML = ''; w.appendChild(node);
    if (state.moved) {
      var h = w.querySelector('[data-h]');
      try { if (state.root.getBoundingClientRect().top < 0 || state.root.getBoundingClientRect().top > 300) state.root.scrollIntoView({ block: 'start' }); } catch (e) {}
      if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e2) {} }
    }
    state.moved = true;
  }

  /* ======================================================================== *
   * QUESTIONS
   * ======================================================================== */
  function opts(o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); }
  function questions2() { return [['regular', 'Regular'], ['changing', 'Changing', 'Irregular, heavier, or skipping months'], ['stopped', 'None for a year or more'], ['other', 'None for another reason', 'Pill, hormonal coil or surgery'], ['baby', 'Pregnant, breastfeeding, or a birth in the last year']]; }
  function questions() {
    var w = state.answers.track === 'women';
    return [
      { title: 'Who is this plan for?', two: true, parts: [{ key: 'track', o: [['men', 'A man'], ['women', 'A woman']] }] },
      w ? { title: 'How old are you?', parts: [{ key: 'ageBand', o: opts(H().AGE_LABEL) }, { key: 'periods', h: 'What are your periods like now?',
            o: questions2() }] }
        : { title: 'How old are you?', parts: [{ key: 'ageBand', o: opts(H().AGE_LABEL) }] },
      { title: 'What would you most like to change?', sub: 'Pick the one that matters most. You can change it later.', parts: [{ key: 'goal', o: w ?
            [['flushes', 'Hot flushes and night sweats'], ['mood', 'Mood swings, low mood or anxiety'], ['cycles', state.answers.periods === 'stopped' ? 'Bleeding after my periods stopped' : 'Irregular, heavy or missing periods'], ['brainfog', 'Brain fog'], ['weight', 'Weight changes'], ['energy', 'Tiredness'], ['optimise', 'Nothing in particular. I want to stay well']]
          : [['energy', 'Tiredness'], ['libido', 'Low sex drive or erection problems'], ['mood', 'Low mood, motivation or focus'], ['weight', 'Weight and belly fat'], ['sleep', 'Poor sleep'], ['strength', 'Strength and muscle'], ['optimise', 'Nothing in particular. I want to stay well']] },
        { key: 'impact', h: 'How much does it affect you?', o: [['mild', 'I notice it, but I manage'], ['daily', 'It gets in the way of my days'], ['severe', 'It is severe, or getting worse']], skip: function (x) { return x.goal === 'optimise'; } }] },
      { title: 'Have you had blood tests for this?', parts: [{ key: 'stage', o: [['starting', 'No, not yet'], ['normal_but_off', 'Yes, they were normal, but I still feel unwell'], ['have_bloods', 'Yes, and I have the results'],
            ['on_treatment', w ? 'I am already on HRT' : 'I am already on testosterone treatment']].filter(function (x) { return !(x[0] === 'on_treatment' && state.answers.periods === 'baby'); }) }] }
    ];
  }

  function renderQuestion() {
    var qs = questions(), q = qs[state.step], a = state.answers, bars = '';
    for (var i = 0; i < qs.length; i++) bars += '<i class="' + (i <= state.step ? 'on' : '') + '"></i>';
    var body = q.parts.map(function (p, i) {
      var wait = i > 0 && !a[q.parts[i - 1].key] || (p.skip && p.skip(a));
      return '<div data-part="' + p.key + '"' + (wait ? ' hidden' : '') + '>' + (p.h ? '<h3 id="hp-l-' + p.key + '">' + esc(p.h) + '</h3>' : '') + '<div class="ops' + (q.two ? ' two' : '') + '" role="group" aria-labelledby="' + (p.h ? 'hp-l-' + p.key : 'hp-l-q') + '">' +
        p.o.map(function (o) { return '<button type="button" class="op" data-k="' + p.key + '" data-v="' + o[0] + '" aria-pressed="' + (a[p.key] === o[0]) + '">' + esc(o[1]) + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</button>'; }).join('') + '</div></div>';
    }).join('');
    function full() { return q.parts.every(function (p) { return a[p.key] || (p.skip && p.skip(a)); }); }
    var done = full();
    var card = '<div class="q"><div class="bar">' + bars + '<span>' + (state.step + 1) + ' of ' + qs.length + '</span></div>' +
      '<h2 id="hp-l-q"' + (state.step ? ' data-h' : '') + '>' + esc(q.title) + '</h2><p class="sub">' + esc(q.sub || '') + '</p>' + body +
      '<div class="ft">' + (state.step ? '<button type="button" class="bt" data-act="back">Back</button>' : '') +
      (done ? '<button type="button" class="bt main" data-act="next">' + (state.step === qs.length - 1 ? 'Show my plan' : 'Next') + '</button>' : '') +
      (state.step ? '' : '<span>Your answers stay on this device. We do not see them.</span>') + '</div></div>';
    var node = el(state.step ? '<div class="one">' + card + '</div>' : '<div class="first"><div class="intro"><p class="eye">Free, private, about a minute</p><h1 data-h>Your personal hormone health plan</h1>' +
      '<p>See what could be behind your symptoms, and what to do next.</p></div>' + card +
      '<img class="pic" src="' + PHOTO + '" alt="A man and a woman walking together in a park" width="680" height="800">' +
      '<ul class="gets"><li>Three priorities, with sources</li><li>One small step a week</li><li>Recipes that fit your goal</li><li>Questions to take to your doctor</li></ul></div>');
    node.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'back') { state.step--; renderQuestion(); return; }
      if (act === 'next') { next(); return; }
      var k = b.getAttribute('data-k'), v = b.getAttribute('data-v'), was = a[k]; if (!k) return;
      a[k] = v;
      if (k === 'track' && was !== v) { delete a.goal; delete a.periods; delete a.impact; if (a.stage === 'on_treatment') delete a.stage; brand(v); }
      if (k === 'goal' && v === 'optimise') delete a.impact;
      if (v === 'baby' && a.stage === 'on_treatment') delete a.stage;
      if (full()) { next(); return; }
      Array.prototype.forEach.call(node.querySelectorAll('.op[data-k="' + k + '"]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var nx = q.parts[1] && node.querySelector('[data-part="' + q.parts[1].key + '"]');
      if (nx && nx.hidden) { nx.hidden = false; try { nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
    });
    mount(node);
  }
  function next() { if (state.step >= questions().length - 1) finish(); else { state.step++; renderQuestion(); } }

  function finish() {
    var prev = load(), a = {}; ['track', 'goal', 'ageBand', 'stage', 'periods', 'impact'].forEach(function (k) { if (state.answers[k]) a[k] = state.answers[k]; });
    var s = change(prev, a);
    track('plan_built');
    renderPlan(s, false);
  }

  /* ======================================================================== *
   * PLAN
   * ======================================================================== */
  /* recipes come from a hidden Collection List on the page (#hp-rcp-src) */
  function readRecipes() {
    var out = [], seen = {};
    try {
      Array.prototype.forEach.call(document.querySelectorAll('#hp-rcp-src [data-f="slug"],[data-hp-recipes] [data-f="slug"]'), function (e) {
        var rec = e.parentNode; function v(k) { var x = rec.querySelector('[data-f="' + k + '"]'); return x ? (x.textContent || '').trim() : ''; }
        var slug = v('slug'); if (!slug || seen[slug] || !/^[a-z0-9-]+$/.test(slug)) return; seen[slug] = 1;
        var img = rec.querySelector('[data-f="photo"]'), goals = [];
        Array.prototype.forEach.call(rec.querySelectorAll('[data-g]'), function (g) { if ((' ' + (g.className || '') + ' ').indexOf(' w-condition-invisible ') === -1) goals.push(g.getAttribute('data-g')); });
        out.push({ slug: slug, name: v('name'), meal: v('meal'), time: v('time'), goals: goals, photo: img ? img.getAttribute('src') || '' : '', alt: img ? img.getAttribute('alt') || '' : '' });
      });
    } catch (e) {}
    return out;
  }
  function doneMap(s, len) { var m = {}; (s.done || []).forEach(function (v) { v = Number(v); if (!isNaN(v) && len) m[((v % len) + len) % len] = 1; }); return m; }
  /* the first source stands beside the text; the full list is at the end */
  function srcLine(a) { return a && a.length ? '<p class="src">Source: ' + link(a[0].href, a[0].label) + (a.length > 1 ? ', and ' + (a.length - 1) + ' more below' : '') + '</p>' : ''; }

  function renderPlan(s, shared) {
    if (!shared) upgrade(s);
    var wi = shared ? 0 : (s.weekIndex || 0), plan;
    try { plan = H().buildPlan(s.answers, { weekIndex: wi }); } catch (e) { return renderError(); }
    brand(plan.meta.track);
    var m = plan.meta, n = plan.weeklySteps.length;
    var chips = [m.track === 'men' ? 'Man' : 'Woman', m.ageLabel, m.periodLabel, m.goalLabel, m.stageLabel].filter(Boolean).map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
    var f = plan.flags, again0 = !shared && elapsed(s) > 0 && !f.severe;
    var alert = '<div class="alert" role="note"><h2>When to see a doctor</h2>' + (f.impact && !again0 ? '<p class="imp"><b>' + esc(f.impact) + '</b></p>' : '') + '<p>Book an appointment for:</p><ul>' + f.soon.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="now"><b>Get help now for</b> ' + esc(f.now.join('; ')) + '. ' + EMERGENCY + (f.crisis ? ' For a free crisis line in your country, see ' + link('https://findahelpline.com/', 'findahelpline.com') + '.' : '') + '</p></div>';

    var rc = []; try { rc = H().pickRecipes(m.track, m.goal, readRecipes(), shared ? 0 : elapsed(s)); } catch (e) {}
    var recipes = rc.length ? '<div class="rc">' + rc.map(function (r) { return '<a target="_blank" rel="noopener" href="' + esc(r.href) + '"><img src="' + esc(r.photo) + '" alt="' + esc(r.alt) + '" loading="lazy" width="400" height="300"><div><small>' + esc([r.meal, r.time ? r.time + ' min' : ''].filter(Boolean).join(', ')) + '</small>' + esc(r.name) + '</div></a>'; }).join('') + '</div><p class="hint">Three new recipes each week. ' : '<p class="hint">';
    recipes += link('/meal-plan-generator', 'Make a seven-day meal plan') + ' or ' + link('/recipes', 'see all recipes') + '.</p>';
    function tags(a, c) { return '<div class="tags' + c + '">' + a.map(function (x) { return link(x.href, x.name); }).join('') + '</div>'; }

    var t = plan.tools[0], sp = plan.supplements;
    /* from the second week on the step comes first */
    var again = again0, WK = '<section class="card wk" aria-label="This week" id="hp-week"></section>' + (shared ? '' : '<section class="card chk np" aria-label="Your score" id="hp-score"></section>');
    var node = el('<div>' +
      (shared ? '<div class="sh">You opened a shared plan. Your own plan is still saved. <button type="button" class="bt txt" data-act="mine">Back to my plan</button><button type="button" class="bt txt" data-act="use">' + (s.carried && (s.carried.log.length || s.carried.done.length) ? 'Use this one, with its progress' : 'Use this one instead') + '</button></div>' : '') +
      '<div class="hero"><p class="eye">Your plan</p><h1 data-h>' + esc(plan.mirror.headline) + '</h1>' + (again ? '' : '<p>' + esc(plan.mirror.sub) + '</p>') + (plan.mirror.note && !again ? '<p>' + esc(plan.mirror.note) + '</p>' : '') +
        '<div class="chips">' + chips + '<button type="button" data-act="edit">Change answers</button></div></div>' + (again ? (f.impact ? '<p class="sh nt">' + esc(f.impact) + '</p>' : '') + WK + alert : alert + WK) +
      '<section class="sec"><h2>Your three priorities</h2><div class="card"><ol class="pr">' + plan.levers.map(function (l, i) {
        return '<li><span class="n" aria-hidden="true">' + (i + 1) + '</span><div><h3>' + esc(l.title) + '</h3><p>' + esc(l.why) + '</p>' + (l.link ? '<p class="more">' + link(l.link, l.linkLabel) + '</p>' : '') + srcLine(l.src) + '</div></li>'; }).join('') + '</ol></div></section>' +
      '<section class="sec"><h2>' + esc(plan.test.title) + '</h2><div class="card"><p>' + esc(plan.test.body) + '</p><div class="lks">' + plan.test.links.map(function (l) { return '<span>' + link(l.href, l.label) + '</span>'; }).join('') + '</div>' + srcLine(plan.test.src) +
        '<div class="ask"><h3>Questions to take to your doctor</h3><ul>' + plan.test.ask.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><div class="row np"><button type="button" class="bt" data-act="notes">Copy my notes for the doctor</button></div><p class="hint np" aria-live="polite" data-notes></p></div></div></section>' +
      '<section class="sec"><h2>Eat this week</h2><p class="lead">' + esc(plan.foods.note) + '</p>' + recipes +
        '<div class="fd"><div><h3>Have more often</h3>' + tags(plan.foods.boosters, '') + '</div><div><h3>Have less often</h3>' + tags(plan.foods.limits, ' l') + '</div></div></section>' +
      '<section class="sec"><h2>Try this tool</h2><div class="card tl"><div><h3>' + esc(t.name) + '</h3><p>' + esc(t.blurb) + '</p></div>' + link(t.href, 'Open the tool', 'bt') + '</div>' +
        '<p class="hint">Also useful: ' + plan.tools.slice(1).map(function (x) { return link(x.href, x.name); }).join(', ') + '.</p></section>' +
      '<section class="sec"><h2>Read next</h2><div class="lks">' + plan.reading.map(function (l) { return '<span>' + link(l.href, l.label) + '</span>'; }).join('') + '</div></section>' +
      '<section class="sec"><details><summary>Supplements: what is worth it, and what to skip</summary><div class="in">' + (sp.note ? '<p>' + esc(sp.note) + '</p>' : '') + '<ul class="sp">' + sp.list.map(function (x) { return '<li>' + link(x.href, x.name) + '<span class="vd ' + x.verdict + '">' + esc(x.verdictLabel) + '</span><br>' + esc(x.note) + '</li>'; }).join('') +
        '</ul>' + (sp.skip.length ? '<p class="hint">Sold for this, but not proven: ' + sp.skip.map(function (x) { return link(x.href, x.label); }).join(', ') + '. ' : '<p class="hint">') + 'Ask a pharmacist first if you take medicines, are pregnant or have a long-term illness. ' + link(sp.seeAll, 'All supplements, rated') + '.</p></div></details>' +
        '<details><summary>Sources for this plan</summary><div class="in"><ul class="lks">' + plan.sources.map(function (x) { return '<li>' + link(x.href, x.label) + '</li>'; }).join('') + '</ul></div></details></section>' +
      '<div class="end"><div class="row np"><button type="button" class="bt" data-act="how" aria-expanded="false">How this plan works</button><button type="button" class="bt" data-act="link">Copy plan link</button><button type="button" class="bt" data-act="print">Print or save as PDF</button>' + (shared ? '' : '<button type="button" class="bt txt" data-act="wipe">Delete my plan</button>') + '</div>' +
        '<p>' + (m.track === 'women' ? 'Want the whole method? See ' + link('/hormone-blueprint', 'The Hormone Blueprint') + '.' : 'Want the whole method? See ' + link('/book', 'The Testosterone Blueprint') + '.') + '</p>' +
        '<p style="margin-top:8px">This plan is general information, not a diagnosis or medical advice. Talk to a doctor before you change a medicine. Checked January 2027. Your answers and scores are saved only on this device. Some browsers clear such data when you have not visited for a week, so copy your plan link and keep it. The link holds your answers, steps and scores. Share it only with people you trust.</p></div></div>');

    if (!shared && m.track === 'women' && !m.periods && m.ageBand !== '60plus') {
      var P = questions2(), ak = el('<section class="card ak np"><h2>One new question: what are your periods like now?</h2><div class="row">' + P.map(function (o) { return '<button type="button" class="bt" data-pe="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join('') + '</div></section>');
      node.insertBefore(ak, node.querySelector('.hero').nextSibling);
      ak.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; var c = load() || s; c.answers.periods = b.getAttribute('data-pe'); save(c); renderPlan(c, false); });
    }
    var wk = node.querySelector('#hp-week'), sb = node.querySelector('#hp-score');
    function cur() { return shared ? s : (load() || s); }   /* s is the fallback when storage is blocked */
    function start() { return (s.savedAt || Date.now()) + elapsed(s) * 7 * DAY; }

    /* the next step that is not ticked yet */
    function nextStep(c) { var dm = doneMap(c, n), i = ((c.weekIndex || 0) % n + n) % n, k; for (k = 1; k <= n; k++) if (!dm[(i + k) % n]) return (i + k) % n; return (i + 1) % n; }

    function drawWeek() {
      var c = cur(), i = ((shared ? 0 : c.weekIndex || 0) % n + n) % n, dm = doneMap(c, n), days = c.days || {}, log = c.log || [], today = ymd(new Date()), dd = '', j;
      var en = elapsed(c), back = !shared && en > (c.seen || 0), dn = Object.keys(dm).length, top;
      for (j = 0; j < 7; j++) {
        var d = new Date(start() + j * DAY), k = ymd(d), nm = d.toLocaleDateString('en-GB', { weekday: 'long' });
        dd += '<button type="button" class="day' + (k === today ? ' today' : '') + '" data-day="' + k + '" aria-pressed="' + !!days[k] + '"' + (k > today ? ' disabled' : '') + ' aria-label="' + nm + (k === today ? ', today' : '') + '">' + nm.slice(0, 2) + '</button>';
      }
      if (back) top = '<p class="eye">Welcome back, week ' + (en + 1) + '</p><h2>Your last step: ' + rich(plan.weeklySteps[i]) + '</h2><p>How did it go?</p>' +
          '<div class="row np"><button type="button" class="bt" data-act="rv-done">I did it. Next step</button><button type="button" class="bt" data-act="rv-again">Repeat it this week</button><button type="button" class="bt" data-act="rv-other">Not for me. Another step</button></div>';
      else top = '<p class="eye">' + (shared ? 'First step' : 'This week, step ' + (i + 1) + ' of ' + n) + '</p><h2>' + rich(plan.weeklySteps[i]) + '</h2>' + (shared ? '' :
          '<div class="np"><div class="days" role="group" aria-label="Days you did it">' + dd + '</div><p class="hint">' + (dm[i] ? (dn === n ? 'You have done all ' + n + ' steps. Keep the ones that help you.' : 'Done. Go on now, or come back next week.') : 'Tap a day when you did it. Next week you choose: go on, repeat it, or try another.') + '</p>' +
          '<div class="row"><button type="button" class="bt" data-act="done" aria-pressed="' + !!dm[i] + '">' + (dm[i] ? 'Done \u2713' : 'Mark as done') + '</button><button type="button" class="bt" data-act="skip">' + (dm[i] ? 'Next step' : 'Give me another step') + '</button></div></div>');
      var mine = null; log.forEach(function (x) { if (x[0] === en) mine = x[1]; });
      var sc = ''; for (j = 1; j <= 5; j++) sc += '<button type="button" data-sc="' + j + '" aria-pressed="' + (mine === j) + '" aria-label="' + j + ' out of 5">' + j + '</button>';
      var list = ''; for (j = 0; j < n; j++) list += '<li class="' + (dm[j] ? 'done ' : '') + (j === i ? 'cur' : '') + '">' + (shared ? '<span class="nn">' + (j + 1) + '.</span>' : '<button type="button" role="checkbox" aria-checked="' + !!dm[j] + '" data-st="' + j + '" aria-label="Step ' + (j + 1) + ' done"><span>' + (dm[j] ? '\u2713' : (j + 1)) + '</span></button>') + '<p>' + rich(plan.weeklySteps[j]) + '</p></li>';
      wk.innerHTML = top +
        '<details' + (wk.querySelector('details[open]') ? ' open' : '') + '><summary>All ' + n + ' steps' + (dn && !shared ? ', ' + dn + ' done' : '') + '</summary><div class="in"><ol class="stp">' + list + '</ol></div></details>';
      if (sb) sb.innerHTML = '<h2>' + esc(plan.check) + '</h2><div class="sc" role="group" aria-label="Score for this week, 1 is bad, 5 is good">' + sc + '</div><p class="ends" aria-hidden="true"><span>1, bad</span><span>5, good</span></p>' + chart(log);
    }
    function chart(log) {
      if (!log.length) return '<p class="hint">One tap a week. After a few weeks you will see if things are moving.</p>';
      var l = log.slice(-10), a = log[0], b = log[log.length - 1], msg;
      if (log.length === 1) msg = 'Saved on this device. Score it again next week to see the change.';
      else msg = b[1] > a[1] ? 'Up from ' + a[1] + ' to ' + b[1] + ' since week ' + (a[0] + 1) + '.' : (b[1] < a[1] ? 'Down from ' + a[1] + ' to ' + b[1] + ' since week ' + (a[0] + 1) + '.' : 'The same score as in week ' + (a[0] + 1) + '.');
      var need = m.goal === 'mood' ? 2 : 4, last = log.slice(-need);
      if (last.length === need && last.every(function (x) { return x[1] <= 2; })) msg += ' It has stayed low. Take these scores and the questions below to a doctor.';
      return (log.length > 1 ? '<div class="bars" role="img" aria-label="Your scores: ' + l.map(function (x) { return 'week ' + (x[0] + 1) + ', ' + x[1]; }).join('; ') + '">' + l.map(function (x) { return '<div><b>' + x[1] + '</b><i style="height:' + (x[1] * 9) + 'px"></i>W' + (x[0] + 1) + '</div>'; }).join('') + '</div>' : '') + '<p class="hint" aria-live="polite">' + msg + '</p>';
    }
    drawWeek();

    function refocus(sel) { var x = node.querySelector(sel); if (x) try { x.focus({ preventScroll: true }); } catch (e) {} }
    function onTap(ev) {
      var b = ev.target.closest('button'); if (!b || shared) return;
      var c = cur(), dm = doneMap(c, n), i = ((c.weekIndex || 0) % n + n) % n, act = b.getAttribute('data-act'), k, sel;
      function tick(ix, on) { if (!on) c.done = (c.done || []).filter(function (v) { v = Number(v); return isNaN(v) || ((v % n) + n) % n !== ix; }); else if (!dm[ix]) { c.done = (c.done || []).concat(ix); track('step_done'); } }
      function go(ix) { c.weekIndex = ix; c.days = {}; }
      if ((k = b.getAttribute('data-day'))) { c.days = c.days || {}; if (c.days[k]) delete c.days[k]; else c.days[k] = 1; sel = '[data-day="' + k + '"]'; }
      else if ((k = b.getAttribute('data-sc'))) { var en = elapsed(c); c.log = (c.log || []).filter(function (x) { return x[0] !== en; }).concat([[en, Number(k)]]); sel = '[data-sc="' + k + '"]'; track('week_score'); }
      else if ((k = b.getAttribute('data-st'))) { tick(Number(k), !dm[k]); sel = '[data-st="' + k + '"]'; }
      else if (act === 'done') { tick(i, !dm[i]); sel = '[data-act="done"]'; }
      else if (act === 'skip') { go(nextStep(c)); sel = '[data-act="done"]'; }
      else if (act === 'rv-done') { tick(i, true); go(nextStep(c)); c.seen = elapsed(c); sel = '[data-act="done"]'; }
      else if (act === 'rv-again') { go(i); tick(i, false); c.seen = elapsed(c); sel = '[data-act="done"]'; }
      else if (act === 'rv-other') { go(nextStep(c)); c.seen = elapsed(c); sel = '[data-act="done"]'; }
      else return;
      save(c); drawWeek(); refocus(sel);
    }
    wk.addEventListener('click', onTap); if (sb) sb.addEventListener('click', onTap);

    function copy(text, btn, ok) {
      var old = btn.textContent;
      function yes() { btn.textContent = 'Copied \u2713'; setTimeout(function () { btn.textContent = old; }, 1800); if (ok) ok(true); }
      function manual() {
        var done = false;
        try { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); done = document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {}
        if (done) yes(); else if (ok) ok(false);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(yes, manual); else manual();
    }
    function notes() {
      var c = cur(), log = c.log || [];
      return ['My notes for the doctor', '', 'Main problem: ' + m.goalLabel, 'Age: ' + m.ageLabel].concat(m.periodLabel ? ['Periods: ' + m.periodLabel] : []).concat(m.impact ? ['How much it affects me: ' + { mild: 'I notice it, but I manage', daily: 'it gets in the way of my days', severe: 'severe, or getting worse' }[m.impact]] : []).concat(['Tests: ' + m.stageLabel,
        log.length ? 'My weekly scores, 1 is bad and 5 is good: ' + log.map(function (x) { return 'week ' + (x[0] + 1) + ': ' + x[1]; }).join(', ') : 'How long I have had this: ', 'My medicines and supplements: ', '', 'Questions:']).concat(plan.test.ask.map(function (q, i) { return (i + 1) + '. ' + q; })).join('\n');
    }

    node.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-act]'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'edit') { state.answers = JSON.parse(JSON.stringify(s.answers)); state.step = 0; renderQuestion(); }
      else if (act === 'how') { var on = document.documentElement.classList.toggle('hp-how'); b.setAttribute('aria-expanded', String(on)); if (on) { var sq = document.querySelector('.hp-seo'); if (sq) sq.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
      else if (act === 'print') { try { window.print(); } catch (e) {} }
      else if (act === 'link') copy(window.location.origin + keepURL(cur()), b, function (ok) { if (ok) track('plan_link_copied'); });
      else if (act === 'notes') copy(notes(), b, function (ok) { node.querySelector('[data-notes]').textContent = ok ? 'Paste them into a message or a note, and add what is missing.' : 'Your browser does not allow copying. Print the plan instead.'; track('doctor_notes'); });
      else if (act === 'wipe') { if (b.getAttribute('data-sure')) { wipe(); state.answers = {}; state.step = 0; brand('men'); renderQuestion(); } else { b.setAttribute('data-sure', '1'); b.textContent = 'Tap again to delete'; setTimeout(function () { b.removeAttribute('data-sure'); b.textContent = 'Delete my plan'; }, 4000); } }
      else if (act === 'mine') { var mine = load(); if (mine) renderPlan(mine, false); }
      else if (act === 'use') renderPlan(change(load(), s.answers, s.carried), false);
    });
    mount(node);
  }

  function renderError() { mount(el('<div class="q"><h2 data-h>Something went wrong</h2><p class="sub">Please refresh the page and try again.</p></div>')); }

  /* closed parts must not vanish on paper */
  var opened = [];
  window.addEventListener('beforeprint', function () { if (!state.root) return; opened = Array.prototype.filter.call(state.root.querySelectorAll('details'), function (d) { return !d.open; }); opened.forEach(function (d) { d.open = true; }); });
  window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });

  function boot() {
    var s = load(), u = readURL();
    cleanURL();
    if (s && !(s.answers && s.answers.track && s.answers.goal)) s = null;
    if (u) {
      if (s && !same(s.answers, u.answers)) { var o = fresh(u.answers); o.carried = u.carried; renderPlan(o, true); track('plan_shared'); return; }
      /* same plan on both devices: keep the one that is further on */
      if (s && u.carried) { var A = (s.log || []).length * 100 + (s.done || []).length * 10 + (s.weekIndex || 0), B = u.carried.log.length * 100 + u.carried.done.length * 10 + u.carried.weekIndex; if (B > A) { for (var k in u.carried) s[k] = u.carried[k]; save(s); } }
      if (!s) { s = change(null, u.answers, u.carried); track('plan_from_url'); }
      renderPlan(s, false); return;
    }
    if (s) renderPlan(s, false);
    else { state.answers = {}; state.step = 0; renderQuestion(); }
  }
  function start() {
    var root = document.getElementById(ROOT_ID); if (!root) return;
    state.root = root; state.moved = false; injectHead();
    if (!root.querySelector('.hp-wrap')) { var w = document.createElement('div'); w.className = 'hp-wrap'; root.appendChild(w); }
    if (ready()) { boot(); return; }
    var n = 0, t = setInterval(function () { if (ready()) { clearInterval(t); boot(); } else if (++n > 60) { clearInterval(t); renderError(); } }, 100);
  }
  /* a plan link pasted into an open page */
  window.addEventListener('hashchange', function () { if (state.root && ready() && readURL()) boot(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.HormonePlanUI = { version: '3.0.0', start: start };
})();
