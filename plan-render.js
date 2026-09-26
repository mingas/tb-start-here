/* ============================================================================
 * plan-render.js  ·  "Start Here / My Hormone Plan" UI sluoksnis
 * ----------------------------------------------------------------------------
 * Priklauso nuo: plan-maps.js (window.HormonePlan). Ikrauk plan-maps.js PIRMA.
 *
 * Ka daro:
 *  - Surenderina 4 klausimu srauta (SPA stiliumi, be perkrovimo)
 *  - Kvieczia HormonePlan.buildPlan() ir surenderina rezultatu dashboard'a
 *  - Issaugo atsakymus + savaites indeksa localStorage (be backend)
 *  - Grizes vartotojas iskart mato savo planą (su "edit answers")
 *
 * Imontavimas Webflow puslapyje (vienas tuscias konteineris):
 *    <div id="hormone-plan-root"></div>
 *  + abu scriptai per jsDelivr (footer): plan-maps.js, tada plan-render.js
 *
 * Stilius: visi CSS injektuojami cia (scoped .hp-*), kad nepriklausytume nuo
 * Webflow klasiu. British English copy. Be em-dash proza.
 * ==========================================================================*/

(function () {
  'use strict';

  var ROOT_ID = 'hormone-plan-root';
  var STORAGE_KEY = 'hp_plan_v1';
  var BRAND = {
    men:   { accent: '#11294A', accent2: '#1C3A60' },   // navy
    women: { accent: '#7A4E6B', accent2: '#8E5C7D' }    // plum
  };

  /* ---- saugiklis: ar variklis ikrautas? -------------------------------- */
  function engineReady() {
    return typeof window.HormonePlan === 'object' && typeof window.HormonePlan.buildPlan === 'function';
  }

  /* ---- localStorage helperiai (su try/catch, niekada nemeta) ----------- */
  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; } catch (e) { return null; }
  }
  function save(obj) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function clearSaved() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  /* ---- URL <-> profile (shareable plans) -------------------------------- */
  var URL_KEYS = { t: 'track', g: 'goal', a: 'ageBand', s: 'stage' };
  var VALID = {
    track: { men: 1, women: 1 },
    goal: { energy: 1, libido: 1, mood: 1, weight: 1, sleep: 1, strength: 1, optimise: 1, flushes: 1, cycles: 1, brainfog: 1 },
    ageBand: { u30: 1, '30s': 1, '40s': 1, '50s': 1, '60plus': 1 },
    stage: { starting: 1, normal_but_off: 1, have_bloods: 1 }
  };
  function readURL() {
    try {
      var q = window.location.search.replace(/^\?/, '');
      if (!q) return null;
      var out = {}, parts = q.split('&');
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split('=');
        var key = URL_KEYS[kv[0]];
        if (key) out[key] = decodeURIComponent(kv[1] || '');
      }
      if (!out.track || !out.goal || !out.ageBand || !out.stage) return null;
      if (!VALID.track[out.track] || !VALID.goal[out.goal] || !VALID.ageBand[out.ageBand] || !VALID.stage[out.stage]) return null;
      /* goal must belong to the track (women goals differ from men) */
      var menGoals = { energy: 1, libido: 1, mood: 1, weight: 1, sleep: 1, strength: 1, optimise: 1 };
      var womenGoals = { flushes: 1, mood: 1, cycles: 1, brainfog: 1, weight: 1, energy: 1, optimise: 1 };
      if (out.track === 'men' && !menGoals[out.goal]) return null;
      if (out.track === 'women' && !womenGoals[out.goal]) return null;
      return out;
    } catch (e) { return null; }
  }
  function planURL(answers) {
    return window.location.pathname
      + '?t=' + encodeURIComponent(answers.track)
      + '&g=' + encodeURIComponent(answers.goal)
      + '&a=' + encodeURIComponent(answers.ageBand)
      + '&s=' + encodeURIComponent(answers.stage);
  }
  function writeURL(answers) {
    try { window.history.replaceState(null, '', planURL(answers)); } catch (e) {}
  }
  function clearURL() {
    try { window.history.replaceState(null, '', window.location.pathname); } catch (e) {}
  }
  function sameAnswers(a, b) {
    return a && b && a.track === b.track && a.goal === b.goal && a.ageBand === b.ageBand && a.stage === b.stage;
  }

  /* ---- weekly auto-advance: the plan moves forward on its own ----------- */
  function weeksElapsed(saved) {
    try {
      var t = saved && saved.savedAt;
      if (!t) return 0;
      var w = Math.floor((Date.now() - t) / (7 * 86400000));
      return w > 0 ? w : 0;
    } catch (e) { return 0; }
  }
  function effectiveWeek(saved) {
    var manual = (saved && saved.weekIndex) || 0;
    var auto = weeksElapsed(saved);
    return auto > manual ? auto : manual;
  }
  function track(action, label) {
    try { if (typeof window.gtag === 'function') window.gtag('event', action, { event_category: 'start_here', event_label: label || '' }); } catch (e) {}
  }

  /* ---- maza util: sukurti elementa is HTML stringo ---------------------- */
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---- klausimu apibrezimas (UI tekstas; track = Q1 viduje) ------------- */
  var Q_GENDER = {
    key: 'track', title: 'First, who is this for?',
    sub: 'This sets your whole plan: testosterone, or perimenopause and hormones.',
    options: [ { v: 'men', label: 'Man' }, { v: 'women', label: 'Woman' } ]
  };
  var Q_AGE = {
    key: 'ageBand', title: 'How old are you?',
    sub: 'Hormones shift with each decade. This tunes what "normal" means for you.',
    options: [
      { v: 'u30', label: 'Under 30' }, { v: '30s', label: '30 to 39' },
      { v: '40s', label: '40 to 49' }, { v: '50s', label: '50 to 59' },
      { v: '60plus', label: '60 or over' }
    ]
  };
  // Q3 (goal) priklauso nuo track
  var Q_GOAL = {
    men: {
      key: 'goal', title: "What's bugging you most right now?",
      sub: 'Pick the one that matters most. Your plan leads with this.',
      options: [
        { v: 'energy', label: 'Low energy & fatigue' }, { v: 'libido', label: 'Low sex drive' },
        { v: 'mood', label: 'Mood, motivation & focus' }, { v: 'weight', label: 'Weight & belly fat' },
        { v: 'sleep', label: 'Poor sleep' }, { v: 'strength', label: 'Strength & muscle' },
        { v: 'optimise', label: 'Just optimising / not sure' }
      ]
    },
    women: {
      key: 'goal', title: "What's bothering you most right now?",
      sub: 'Pick the one that matters most. Your plan leads with this.',
      options: [
        { v: 'flushes', label: 'Hot flushes & night sweats' }, { v: 'mood', label: 'Mood swings & anxiety' },
        { v: 'cycles', label: 'Changing or irregular cycles' }, { v: 'brainfog', label: 'Brain fog' },
        { v: 'weight', label: 'Weight changes' }, { v: 'energy', label: 'Low energy & fatigue' },
        { v: 'optimise', label: 'Getting ahead / not sure' }
      ]
    }
  };
  var Q_STAGE = {
    key: 'stage', title: 'Where are you in figuring this out?',
    sub: 'So we pitch the plan at the right level.',
    options: [
      { v: 'starting', label: 'Just starting out', d: "We'll keep it simple and foundational." },
      { v: 'normal_but_off', label: 'Told I\u2019m "normal" but I feel off', d: "We'll show you what a standard test often misses." },
      { v: 'have_bloods', label: "I've already had bloodwork done", d: "We'll help you read it, not just 'normal'." }
    ]
  };

  /* ====================================================================== *
   * CSS (scoped .hp-*)
   * ====================================================================== */
  var CSS = ''
  + '#' + ROOT_ID + '{--cream:#FAF6EC;--paper:#fff;--ink:#23303F;--muted:#6E7A88;--line:#E7E0CF;'
  + '--gold:#C39A4A;--gold-d:#A9822F;--gold-soft:#E7D8B0;--sage:#5E8B6A;--sage-soft:#DCE9DE;--rose:#B07A6E;'
  + '--accent:#11294A;--accent2:#1C3A60;'
  + '--serif:"Fraunces",Georgia,serif;--sans:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}'
  + '#' + ROOT_ID + ' *{box-sizing:border-box}'
  + '.hp-wrap{max-width:920px;margin:0 auto;padding:0 18px;font-family:var(--sans);color:var(--ink);line-height:1.55}'
  + '.hp-card{background:var(--paper);border:1px solid var(--line);border-radius:18px;box-shadow:0 1px 2px rgba(17,41,74,.05),0 12px 30px -16px rgba(17,41,74,.18)}'
  + '.hp-eye{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold-d);font-weight:600}'
  + '.hp-serif{font-family:var(--serif);font-weight:500;color:var(--accent);letter-spacing:-.01em;line-height:1.14}'
  + '.hp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--gold);color:#fff;border:none;border-radius:11px;padding:13px 22px;font:600 14.5px var(--sans);cursor:pointer;text-decoration:none;box-shadow:0 10px 22px -10px rgba(169,130,47,.9);transition:transform .15s,opacity .15s}'
  + '.hp-btn:hover{transform:translateY(-1px)} .hp-btn[disabled]{background:#C9CFD7;box-shadow:none;cursor:default;transform:none}'
  + '.hp-btn.ghost{background:transparent;color:var(--accent);border:1px solid var(--line);box-shadow:none}'
  + '.hp-micro{font-size:12px;color:var(--muted)}'
  /* progress */
  + '.hp-prog{display:flex;align-items:center;gap:10px;margin-bottom:18px}'
  + '.hp-bars{display:flex;gap:5px;flex:1}.hp-bars i{height:5px;border-radius:3px;flex:1;background:#ECE4D2}.hp-bars i.on{background:var(--gold)}'
  + '.hp-prog .lbl{font-size:11px;color:var(--muted);font-weight:600;white-space:nowrap}'
  /* question */
  + '.hp-q{padding:30px 28px}'
  + '.hp-q h2{font-family:var(--serif);font-weight:500;color:var(--accent);font-size:23px;line-height:1.16;margin:0 0 4px}'
  + '.hp-q .qsub{font-size:13.5px;color:var(--muted);margin-bottom:18px}'
  + '.hp-intro{background:var(--paper);border:1px solid var(--line);border-left:3px solid var(--gold);border-radius:14px;padding:18px 20px;margin-bottom:14px}'
  + '.hp-intro h2{font-family:var(--serif);font-weight:500;color:var(--accent);font-size:21px;line-height:1.18;margin:5px 0 6px}'
  + '.hp-intro p{font-size:13px;color:var(--muted);margin:0 0 9px}'
  + '.hp-intro ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}'
  + '.hp-intro li{font-size:13px;color:var(--ink);padding-left:22px;position:relative;line-height:1.4}'
  + '.hp-intro li:before{content:"\u2713";position:absolute;left:0;top:0;color:var(--gold);font-weight:700}'
  + '.hp-opts{display:flex;flex-direction:column;gap:9px}'
  + '.hp-opt{display:flex;align-items:center;gap:11px;width:100%;text-align:left;border:1.5px solid var(--line);background:var(--paper);border-radius:12px;padding:14px 15px;font:500 14.5px var(--sans);color:var(--ink);cursor:pointer;transition:.13s}'
  + '.hp-opt:hover{border-color:var(--gold-soft);background:#FFFDF8}'
  + '.hp-opt .mk{flex:none;width:20px;height:20px;border-radius:6px;border:1.5px solid var(--line);display:grid;place-items:center;font-size:11px;color:transparent}'
  + '.hp-opt.sel{border-color:var(--accent);background:#F6F9FC}.hp-opt.sel .mk{background:var(--accent);border-color:var(--accent);color:#fff}'
  + '.hp-opt .od{display:block;font-size:12px;color:var(--muted);font-weight:400;margin-top:2px}'
  + '.hp-foot{display:flex;align-items:center;gap:12px;margin-top:18px;flex-wrap:wrap}'
  /* loading */
  + '.hp-load{padding:46px 28px;text-align:center}'
  + '.hp-spin{width:42px;height:42px;border-radius:50%;border:4px solid #EAE2CE;border-top-color:var(--gold);margin:0 auto 16px;animation:hp-rot 1s linear infinite}'
  + '@keyframes hp-rot{to{transform:rotate(360deg)}}'
  /* result */
  + '.hp-mirror{background:var(--accent);color:#F4EEDD;border-radius:18px;padding:30px 30px 26px;position:relative;overflow:hidden}'
  + '.hp-mirror::after{content:"";position:absolute;right:-60px;top:-60px;width:230px;height:230px;border-radius:50%;background:radial-gradient(circle at 30% 30%,rgba(195,154,74,.34),transparent 62%)}'
  + '.hp-mirror .hp-eye{color:var(--gold-soft)}'
  + '.hp-mirror h1{font-family:var(--serif);font-weight:500;color:#fff;font-size:27px;line-height:1.12;margin:9px 0 12px;max-width:640px;position:relative}'
  + '.hp-mirror p{color:#D8E0EC;font-size:14.5px;max-width:600px;position:relative}'
  + '.hp-pills{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;position:relative}'
  + '.hp-pills span{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:5px 12px;font-size:12px;color:#EAEFF6}'
  + '.hp-sec{margin-top:22px}'
  + '.hp-sec>.hp-h{display:flex;align-items:baseline;gap:10px;margin-bottom:12px;flex-wrap:wrap}'
  + '.hp-sec>.hp-h h3{font-family:var(--serif);font-weight:500;color:var(--accent);font-size:20px;margin:0}'
  + '.hp-sec>.hp-h .k{font-size:12px;color:var(--muted)}'
  /* levers */
  + '.hp-lever{display:flex;gap:14px;padding:15px 20px;border-top:1px solid var(--line)}.hp-lever:first-child{border-top:none}'
  + '.hp-lever .rank{flex:none;width:30px;height:30px;border-radius:50%;background:var(--accent);color:#fff;font-family:var(--serif);font-size:15px;display:grid;place-items:center;margin-top:2px}'
  + '.hp-lever.big .rank{background:var(--gold)}'
  + '.hp-lever h4{font:600 15px var(--sans);color:var(--accent);margin:0 0 2px}'
  + '.hp-lever p{font-size:13.5px;color:var(--muted);margin:0}'
  + '.hp-lever a{color:var(--gold-d);text-decoration:none;font-weight:600;font-size:12.5px;border-bottom:1px solid var(--gold-soft)}'
  /* foods */
  + '.hp-foods{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:20px}'
  + '.hp-fcol h5{font:700 12px var(--sans);letter-spacing:.04em;text-transform:uppercase;margin:0 0 10px}'
  + '.hp-fcol.good h5{color:var(--sage)}.hp-fcol.limit h5{color:var(--rose)}'
  + '.hp-food{display:flex;align-items:center;gap:11px;padding:9px 8px;margin:0 -8px;border-bottom:1px solid var(--line);border-radius:8px;cursor:pointer;transition:background .12s}.hp-food:last-child{border-bottom:none}'
  + '.hp-food:hover{background:#FBF7EC}.hp-food:hover .nm{text-decoration:underline}'
  + '.hp-food .nm{flex:1;font-size:13.5px;color:var(--accent);font-weight:500;display:flex;align-items:center;gap:6px}'
  + '.hp-food .nm .ar{color:var(--muted);font-size:11px;opacity:.5;text-decoration:none;display:inline-block}'
  + '.hp-food .grp{font-size:11px;letter-spacing:.02em;border:1px solid var(--line);border-radius:999px;padding:2px 9px;white-space:nowrap;color:var(--muted)}'
  + '.hp-food.g .grp{color:var(--sage);border-color:var(--sage)}'
  + '.hp-weeks{list-style:none;margin:0;padding:0}'
  + '.hp-weeks li{display:flex;gap:13px;align-items:flex-start;padding:13px 0;border-bottom:1px solid var(--line)}.hp-weeks li:last-child{border-bottom:none}'
  + '.hp-weeks .n{flex:0 0 26px;height:26px;border-radius:50%;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;'
  + 'background:#fff;cursor:pointer;padding:0;position:relative;transition:background .13s,border-color .13s,color .13s}'
  + '.hp-weeks .n:hover{border-color:var(--gold-d);background:#FFFBF1}'
  + '.hp-weeks .n:focus-visible{outline:2px solid var(--gold-d);outline-offset:2px}'
  + '.hp-weeks .n .mk{display:none;font-size:13px;line-height:1;color:#fff}'
  + '.hp-weeks li.done .n{background:var(--gold);border-color:var(--gold);color:#fff}'
  + '.hp-weeks li.done .n .mk{display:block}.hp-weeks li.done .n .num{display:none}'
  + '.hp-weeks li.done .t{text-decoration:line-through;opacity:.45}'
  + '.hp-weeks li.cur .t{opacity:1;font-weight:600}'
  + '.hp-weeks .now{font-style:normal;font-weight:600;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--gold-d);margin-left:7px;white-space:nowrap}'
  /* discoverability: the circles are tickable, so say so and show it on hover */
  + '.hp-wkhint{display:flex;align-items:center;gap:8px;margin:0 0 4px;padding-bottom:12px;border-bottom:1px solid var(--line);font-size:12.5px;color:var(--muted);line-height:1.45}'
  + '.hp-wkhint-ic{flex:none;width:20px;height:20px;border-radius:50%;border:1.5px dashed var(--gold-d);color:var(--gold-d);display:flex;align-items:center;justify-content:center;font-size:11px;line-height:1}'
  + '.hp-weeks .n{border-style:dashed}'
  + '.hp-weeks li.done .n{border-style:solid}'
  + '.hp-weeks .n:hover .num{display:none}'
  + '.hp-weeks .n:hover .mk{display:block;color:var(--gold-d)}'
  + '.hp-weeks li.done .n:hover .mk{color:#fff}'
  /* bigger tap target than the visual circle, for thumbs */
  + '.hp-weeks .n::before{content:"";position:absolute;top:-9px;right:-9px;bottom:-9px;left:-9px;border-radius:50%}'
  + '.hp-weeks .n .num{'
  +   'font-family:var(--serif);font-size:13px;color:var(--muted);margin-top:1px}'
  + '.hp-weeks .t{flex:1;font-size:14px;line-height:1.55;color:var(--accent);opacity:.82}'
  + '.hp-wknote{margin:10px 2px 0;font-size:12.5px;color:var(--muted)}'
  + '.hp-done-ct{color:var(--gold);font-weight:600}'
  + '@media print{'
  +   '.hp-actions,.hp-seeall,.hp-tools{display:none!important}'
  +   '.hp-card{box-shadow:none!important;break-inside:avoid;page-break-inside:avoid}'
  +   '.hp-sec,.hp-week,.hp-food,.hp-weeks li{break-inside:avoid;page-break-inside:avoid}'
  +   '.hp-foods{grid-template-columns:1fr 1fr}'
  +   'a{text-decoration:none}'
  +   '.hp-mirror h1{font-size:21px}'
  + '}'
  /* recs */
  + '.hp-row{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:14px}'
  + '.hp-mini{padding:18px;display:flex;flex-direction:column}.hp-mini .tag{font:600 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--gold-d)}'
  + '.hp-mini h4{font-family:var(--serif);font-weight:500;color:var(--accent);font-size:16px;margin:7px 0 6px}'
  + '.hp-mini p{font-size:12.5px;color:var(--muted);margin:0 0 12px}'
  + '.hp-mini a.go{font:600 13px var(--sans);color:var(--accent);text-decoration:none;border-bottom:2px solid var(--gold-soft);padding-bottom:1px;margin-top:auto;align-self:flex-start}'
  + '.hp-mini.tool{background:linear-gradient(160deg,var(--accent2),var(--accent));color:#EAEFF6}'
  + '.hp-mini.tool .tag{color:var(--gold-soft)}.hp-mini.tool h4{color:#fff}.hp-mini.tool p{color:#C4D0DE}.hp-mini.tool a.go{color:#fff;border-color:rgba(255,255,255,.35)}'
  + '.hp-mini.tool .hp-tgfx{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:11px;padding:6px 0 2px}'
  + '.hp-mini.tool .hp-tgfx-cap{font-size:11.5px;color:#C4D0DE;text-align:center;max-width:165px;line-height:1.4}'
  + '.hp-mini.tool a.go{margin-top:6px}'
  + '.hp-legend{font-size:12px;color:var(--muted);margin:-4px 0 12px;line-height:1.45}'
  + '.hp-legend b{font-weight:600;color:var(--accent)}.hp-legend .g{color:var(--sage)}.hp-legend .l{color:var(--rose)}'
  + '.hp-supp{display:flex;flex-direction:column;gap:0}'
  + '.hp-supp .s{padding:11px 0;border-top:1px solid var(--line)}.hp-supp .s:first-child{border-top:none;padding-top:2px}'
  + '.hp-supp .top{display:flex;align-items:center;gap:8px;justify-content:space-between}'
  + '.hp-supp .nm{font-weight:600;color:var(--accent);font-size:13.5px;line-height:1.3}'
  + '.hp-supp .links{display:flex;gap:18px;align-items:center;margin-top:7px}'
  + '.hp-supp .links a{font-size:12px;text-decoration:none;color:var(--accent);font-weight:600;border-bottom:1.5px solid var(--gold-soft);padding-bottom:1px;white-space:nowrap}'
  + '.hp-supp .links a:hover{border-color:var(--gold-d)}.hp-supp .links a.buy{color:var(--gold-d)}'
  + '.hp-tier{font:700 9.5px var(--sans);padding:2px 7px;border-radius:5px;letter-spacing:.03em;text-transform:uppercase}'
  + '.hp-tier.works{background:var(--sage-soft);color:#3C6147}.hp-tier.some{background:#F4E9CF;color:#8A6B23}.hp-tier.unproven{background:#EEE7DA;color:#7A7160}'
  + '.hp-qs{display:flex;flex-direction:column}.hp-qs a{display:flex;justify-content:space-between;gap:10px;padding:11px 8px;margin:0 -8px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--accent);font-size:13.5px;font-weight:500;border-radius:8px;transition:background .12s}.hp-qs a:last-child{border-bottom:none}.hp-qs a:hover{background:#FBF7EC;text-decoration:underline}.hp-qs a .ar{color:var(--gold-d);flex:none;text-decoration:none}'
  /* see-all + more tools + clickable helpers */
  + '.hp-seeall{display:inline-flex;align-items:center;gap:6px;margin-top:13px;font:600 13px var(--sans);color:var(--accent);text-decoration:none;border-bottom:2px solid var(--gold-soft);padding-bottom:2px}'
  + '.hp-seeall:hover{border-color:var(--gold-d)}.hp-seeall .ar{color:var(--gold-d)}'
  + '.hp-tools{display:flex;flex-wrap:wrap;gap:9px}'
  + '.hp-tchip{display:inline-flex;align-items:center;gap:7px;background:#FFFDF8;border:1.5px solid var(--gold-soft);border-radius:11px;padding:11px 16px;font:600 13px var(--sans);color:var(--accent);text-decoration:none;box-shadow:0 1px 2px rgba(17,41,74,.06);transition:.13s}'
  + '.hp-tchip:hover{border-color:var(--gold-d);background:#fff;transform:translateY(-1px);box-shadow:0 7px 16px -8px rgba(17,41,74,.25)}.hp-tchip .ar{color:var(--gold-d)}'
  + '.hp-mini .hp-seeall{margin-top:auto;padding-top:14px;align-self:flex-start}'
  /* this week */
  + '.hp-week{background:var(--paper);border:1px solid var(--gold-soft);border-radius:18px;box-shadow:0 1px 2px rgba(17,41,74,.05),0 12px 30px -16px rgba(17,41,74,.18);padding:22px;display:flex;gap:18px;align-items:center;margin-top:22px}'
  + '.hp-week .badge{flex:none;width:52px;height:52px;border-radius:14px;background:var(--gold);color:#fff;display:grid;place-items:center;font-family:var(--serif);font-size:12px;text-align:center;line-height:1.1}'
  + '.hp-week h3{font-family:var(--serif);font-weight:500;color:var(--accent);font-size:17px;margin:2px 0 3px}'
  + '.hp-week p{font-size:12.5px;color:var(--muted);margin:0}'
  + '.hp-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;align-items:center}'
  + '.hp-stage{background:var(--paper);border:1px solid var(--line);border-left:3px solid var(--gold);border-radius:14px;padding:16px 20px}'
  + '.hp-stage p{margin:0 0 10px;font-size:14px;line-height:1.6;color:var(--ink)}'
  + '.hp-stage .lk{display:flex;flex-wrap:wrap;gap:8px 18px}'
  + '.hp-stage .lk a{font-size:13px;font-weight:600;color:var(--accent);text-decoration:none;border-bottom:1.5px solid var(--gold-soft);padding-bottom:1px}'
  + '.hp-stage .lk a:hover{border-color:var(--gold-d)}'
  + '.hp-safe{margin-top:14px;background:#F3F6F9;border:1px solid #D9E2EC;border-radius:12px;padding:12px 16px;font-size:13px;line-height:1.55;color:var(--ink)}'
  + '.hp-safe b{color:var(--accent)}'
  + '.hp-skip{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line);font-size:12px;color:var(--muted);line-height:1.5}'
  + '.hp-skip a{color:var(--muted);font-weight:600;text-decoration:underline;text-underline-offset:2px}'
  + '.hp-rcps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}'
  + '.hp-rcp{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#fff;text-decoration:none;color:var(--ink);transition:transform .15s,box-shadow .15s}'
  + '.hp-rcp:hover{transform:translateY(-2px);box-shadow:0 12px 26px -16px rgba(20,35,60,.45)}'
  + '.hp-rcp .ph{aspect-ratio:4/3;background:#F1ECE1;overflow:hidden}.hp-rcp .ph img{width:100%;height:100%;object-fit:cover;display:block;font-size:0}'
  + '.hp-supp .top .hp-tier{white-space:nowrap;flex:none}'
  + '.hp-rcp .tx{padding:11px 13px 13px}.hp-rcp .mt{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold-d);font-weight:700}'
  + '.hp-rcp .nm{display:block;margin-top:4px;font-size:14px;font-weight:600;color:var(--accent);line-height:1.3}'
  + '@media (max-width:767px){.hp-rcps{grid-template-columns:1fr}.hp-rcp{flex-direction:row}.hp-rcp .ph{width:108px;flex:none;aspect-ratio:auto;min-height:92px}}'
  + '@media print{.hp-rcp .ph{display:none}}'
  + '.hp-disc{font-size:11.5px;color:var(--muted);margin-top:32px;padding-top:22px;border-top:1px solid var(--line);text-align:center;max-width:620px;margin-left:auto;margin-right:auto}'
  /* responsive */
  + '@media(max-width:680px){.hp-wrap{padding:0 16px}.hp-foods{grid-template-columns:1fr}.hp-row{grid-template-columns:1fr}.hp-mirror h1{font-size:23px}.hp-q h2{font-size:20px}}';

  function injectCSS() {
    if (document.getElementById('hp-style')) return;
    var s = document.createElement('style');
    s.id = 'hp-style'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  // Fraunces + Inter (jei dar neikrauti)
  function injectFonts() {
    if (document.getElementById('hp-fonts')) return;
    var l = document.createElement('link');
    l.id = 'hp-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(l);
  }

  /* ====================================================================== *
   * STATE
   * ====================================================================== */
  var state = { answers: {}, step: 0, root: null };

  function setAccent(track) {
    var b = BRAND[track] || BRAND.men;
    state.root.style.setProperty('--accent', b.accent);
    state.root.style.setProperty('--accent2', b.accent2);
  }

  /* ---- klausimu seka pagal dabartini track ------------------------------ */
  function currentQuestions() {
    var track = state.answers.track || 'men';
    return [ Q_GENDER, Q_AGE, Q_GOAL[track], Q_STAGE ];
  }

  /* ====================================================================== *
   * RENDER: klausimai
   * ====================================================================== */
  var INTRO_HTML =
    '<div class="hp-intro">'
    + '<div class="hp-eye">Your free hormone plan</div>'
    + '<h2>Answer 4 quick questions, get your plan</h2>'
    + '<p>Takes about 60 seconds, no email. You\u2019ll get:</p>'
    + '<ul>'
    + '<li>The few things worth focusing on first</li>'
    + '<li>Foods, supplements &amp; habits matched to you</li>'
    + '<li>One small step to start this week</li>'
    + '</ul>'
    + '</div>';

  function renderQuestion() {
    var qs = currentQuestions();
    var total = qs.length;
    var q = qs[state.step];
    var chosen = state.answers[q.key];

    var bars = '';
    for (var i = 0; i < total; i++) bars += '<i class="' + (i <= state.step ? 'on' : '') + '"></i>';

    var opts = q.options.map(function (o) {
      var sel = chosen === o.v ? ' sel' : '';
      var desc = o.d ? '<span class="od">' + esc(o.d) + '</span>' : '';
      return '<button class="hp-opt' + sel + '" data-v="' + esc(o.v) + '">'
        + '<span class="mk">\u2713</span><span><span>' + esc(o.label) + '</span>' + desc + '</span></button>';
    }).join('');

    var backBtn = state.step > 0 ? '<button class="hp-btn ghost" data-act="back">Back</button>' : '';
    var nextLabel = state.step === total - 1 ? 'See my plan \u2192' : 'Continue';
    var nextDis = chosen ? '' : ' disabled';

    var intro = state.step === 0 ? INTRO_HTML : '';
    var node = el(
      '<div class="hp-flow">' + intro
      + '<div class="hp-card hp-q">'
      + '<div class="hp-prog"><div class="hp-bars">' + bars + '</div><span class="lbl">' + (state.step + 1) + ' of ' + total + '</span></div>'
      + '<h2>' + esc(q.title) + '</h2>'
      + '<div class="qsub">' + esc(q.sub) + '</div>'
      + '<div class="hp-opts">' + opts + '</div>'
      + '<div class="hp-foot">' + backBtn
      + '<button class="hp-btn" data-act="next"' + nextDis + '>' + nextLabel + '</button>'
      + '<span class="hp-micro">60 seconds \u00b7 no email</span></div>'
      + '</div></div>'
    );

    // events
    node.querySelectorAll('.hp-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        state.answers[q.key] = v;
        if (q.key === 'track') { setAccent(v); delete state.answers.goal; } // track keiczia Q3
        renderQuestion();
      });
    });
    var nextEl = node.querySelector('[data-act="next"]');
    if (nextEl) nextEl.addEventListener('click', function () {
      if (!state.answers[q.key]) return;
      if (state.step === total - 1) { buildAndShow(); }
      else { state.step++; renderQuestion(); }
    });
    var backEl = node.querySelector('[data-act="back"]');
    if (backEl) backEl.addEventListener('click', function () { state.step--; renderQuestion(); });

    mount(node);
  }

  /* ====================================================================== *
   * RENDER: loading -> result
   * ====================================================================== */
  function buildAndShow() {
    var node = el('<div class="hp-card hp-load"><div class="hp-spin"></div>'
      + '<div class="hp-eye">Building your plan</div>'
      + '<p class="hp-micro" style="margin-top:6px">Pulling the right pieces from the library for you\u2026</p></div>');
    mount(node);

    var prev = loadSaved();
    var saved = {
      answers: state.answers,
      savedAt: Date.now(),
      weekIndex: (prev && sameAnswers(prev.answers, state.answers) && prev.weekIndex) || 0,
      done: (prev && sameAnswers(prev.answers, state.answers) && prev.done) || []
    };
    save(saved);
    writeURL(saved.answers);
    track('plan_built', saved.answers.track + ':' + saved.answers.goal + ':' + saved.answers.stage);

    setTimeout(function () { renderResult(saved); }, 650);
  }

  function tierLabel(t) { return t === 'works' ? 'Good evidence' : (t === 'some' ? 'Some evidence' : 'Weak evidence'); }

  /* Recipes come from a hidden Collection List on the page (#hp-rcp-src), so a
     recipe published in the CMS reaches the plan with no code change. */
  function readRecipes() {
    var out = [], seen = {};
    try {
      var blocks = document.querySelectorAll('#hp-rcp-src, [data-hp-recipes]');
      Array.prototype.forEach.call(blocks, function (block) {
        Array.prototype.forEach.call(block.querySelectorAll('[data-f="slug"]'), function (slugEl) {
          var rec = slugEl.parentNode; if (!rec) return;
          function v(k) { var e = rec.querySelector('[data-f="' + k + '"]'); return e ? (e.textContent || '').trim() : ''; }
          var slug = v('slug'); if (!slug || seen[slug] || !/^[a-z0-9-]+$/.test(slug)) return; seen[slug] = 1;
          var img = rec.querySelector('[data-f="photo"]'), goals = [];
          Array.prototype.forEach.call(rec.querySelectorAll('[data-g]'), function (g) {
            if ((' ' + (g.className || '') + ' ').indexOf(' w-condition-invisible ') !== -1) return;
            var n = g.getAttribute('data-g'); if (n) goals.push(n);
          });
          out.push({ slug: slug, name: v('name'), meal: v('meal'), time: v('time'), tags: v('tags'), goals: goals,
            photo: img ? (img.getAttribute('src') || '') : '', alt: img ? (img.getAttribute('alt') || '') : '' });
        });
      });
    } catch (e) {}
    return out;
  }

  function renderResult(saved) {
    var plan;
    try { plan = window.HormonePlan.buildPlan(saved.answers, { weekIndex: saved.weekIndex || 0 }); }
    catch (e) { return renderError(); }

    setAccent(plan.meta.track);

    // mirror pills
    var pills = '';
    if (plan.levers && plan.levers[0]) pills += '<span>Priority: ' + esc(plan.meta.goalLabel) + '</span>';
    pills += '<span>Top lever: ' + esc(plan.levers[0].title) + '</span>';

    // levers
    var levers = plan.levers.map(function (l, i) {
      var link = l.link ? ' <a target="_blank" rel="noopener" href="' + esc(l.link) + '">Learn more \u2192</a>' : '';
      return '<div class="hp-lever' + (i === 0 ? ' big' : '') + '"><div class="rank">' + (i + 1) + '</div>'
        + '<div><h4>' + esc(l.title) + '</h4><p>' + esc(l.why) + link + '</p></div></div>';
    }).join('');

    // foods (deep-linked, clearly clickable)
    function foodRow(f, cls) {
      var chip = (cls === 'g' && f.group) ? ('<span class="grp">' + esc(f.group) + '</span>') : '';
      return '<a class="hp-food ' + cls + '" target="_blank" rel="noopener" href="' + esc(f.href) + '">'
        + '<span class="nm">' + esc(f.name) + '<span class="ar">\u2197</span></span>'
        + chip + '</a>';
    }
    var boosters = plan.foods.boosters.map(function (f) { return foodRow(f, 'g'); }).join('');
    var limits = plan.foods.limits.map(function (f) { return foodRow(f, 'l'); }).join('');

    /* weeklySteps has always been built (15 curated steps per profile) and never shown. */
    /* Steps list: the active step first, then the next four. Each row can be
       ticked off. Step indexes are canonical (0..steps-1) so they stay stable
       however far the weekly counter has advanced. */
    function doneSet(arr, len) {
      var m = {};
      arr = arr || [];
      for (var i = 0; i < arr.length; i++) {
        var v = Number(arr[i]);
        if (!isNaN(v) && len > 0) m[((v % len) + len) % len] = 1;
      }
      return m;
    }
    function weeksHtml(ws, wi, dArr) {
      if (!ws || !ws.length) return '';
      var out = '', n = Math.min(5, ws.length), dm = doneSet(dArr, ws.length);
      for (var i = 0; i < n; i++) {
        var idx = ((wi + i) % ws.length + ws.length) % ws.length;
        var isDone = !!dm[idx];
        var cls = (isDone ? ' done' : '') + (i === 0 ? ' cur' : '');
        out += '<li class="' + cls.replace(/^ /, '') + '">'
          + '<button type="button" class="n" data-idx="' + idx + '" role="checkbox" aria-checked="' + (isDone ? 'true' : 'false') + '" '
          + 'aria-label="Mark this step done"><span class="mk">\u2713</span><span class="num">' + (idx + 1) + '</span></button>'
          + '<span class="t">' + esc(ws[idx]) + (i === 0 ? ' <em class="now">this week</em>' : '') + '</span></li>';
      }
      return out;
    }

    function seeAll(href, label) {
      return '<a class="hp-seeall" target="_blank" rel="noopener" href="' + esc(href) + '">' + esc(label) + ' <span class="ar">\u2192</span></a>';
    }

    // primary tool (navy card)
    var tool = '<div class="hp-mini tool hp-card"><div class="tag">Your tool</div>'
      + '<h4>' + esc(plan.tool.name) + '</h4><p>' + esc(plan.tool.blurb) + '</p>'
      + '<div class="hp-tgfx">'
      + '<svg width="104" height="104" viewBox="0 0 120 120" aria-hidden="true">'
      + '<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.13)" stroke-width="11"/>'
      + '<circle cx="60" cy="60" r="50" fill="none" stroke="#E7D8B0" stroke-width="11" stroke-linecap="round" stroke-dasharray="314" stroke-dashoffset="88" transform="rotate(-90 60 60)"/>'
      + '<path d="M44 67 L60 49 L76 67" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M60 49 L60 74" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
      + '</svg>'
      + '<span class="hp-tgfx-cap">Your result in minutes. Free, no email.</span></div>'
      + '<a class="go" target="_blank" rel="noopener" href="' + esc(plan.tool.href) + '">Open the tool \u2192</a></div>';

    // supplements (clean aligned rows)
    var supps = plan.supplements.map(function (s) {
      var why = s.info ? '<a href="' + esc(s.info) + '" target="_blank" rel="noopener">Why it helps \u2192</a>' : '';
      var buy = s.recommends ? '<a class="buy" href="' + esc(s.recommends) + '" rel="sponsored nofollow noopener" target="_blank">Shop \u2192</a>' : '';
      return '<div class="s"><div class="top"><span class="nm">' + esc(s.name) + '</span>'
        + '<span class="hp-tier ' + esc(s.tier) + '">' + tierLabel(s.tier) + '</span></div>'
        + '<div class="links">' + why + buy + '</div></div>';
    }).join('');
    var skip = (plan.supplementsSkip || []).map(function (s) {
      return '<a href="' + esc(s.info) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>';
    }).join(', ');
    var suppCard = '<div class="hp-mini hp-card"><div class="tag">Your supplements</div>'
      + '<div class="hp-supp" style="margin-top:6px">' + supps + '</div>'
      + (skip ? '<div class="hp-skip">Probably skip: ' + skip + '. Heavily marketed for this, but the evidence is weak.</div>' : '')
      + seeAll(plan.supplementsSeeAll || '/supplements-guide', 'Full supplements guide') + '</div>';

    // questions
    var qs = plan.questions.map(function (q) {
      return '<a target="_blank" rel="noopener" href="' + esc(q.href) + '">' + esc(q.label) + ' <span class="ar">\u2192</span></a>';
    }).join('');
    var qCard = '<div class="hp-mini hp-card"><div class="tag">Your questions</div>'
      + '<div class="hp-qs" style="margin-top:6px">' + qs + '</div>'
      + seeAll(plan.questionsSeeAll || '/ask', 'See all questions') + '</div>';

    // recommended reading (articles)
    var arts = (plan.articles || []).map(function (a) {
      return '<a target="_blank" rel="noopener" href="' + esc(a.href) + '">' + esc(a.label) + ' <span class="ar">\u2192</span></a>';
    }).join('');
    var readingSec = arts
      ? ('<div class="hp-sec"><div class="hp-h"><h3>Recommended reading</h3><span class="k">matched to your goal</span></div>'
         + '<div class="hp-card" style="padding:4px 20px"><div class="hp-qs">' + arts + '</div></div>'
         + seeAll(plan.articlesSeeAll || '/resources', 'Browse more articles') + '</div>')
      : '';

    // more tools (excluding the primary one already shown)
    var moreTools = (plan.tools || []).filter(function (t) { return t.href !== plan.tool.href; }).map(function (t) {
      return '<a class="hp-tchip" target="_blank" rel="noopener" href="' + esc(t.href) + '">' + esc(t.name) + ' <span class="ar">\u2192</span></a>';
    }).join('');
    var moreToolsSec = moreTools
      ? ('<div class="hp-sec"><div class="hp-h"><h3>More tools for you</h3><span class="k">free \u00b7 on this site</span></div>'
         + '<div class="hp-tools">' + moreTools + '</div></div>')
      : '';

    // the deepest-intent moment on the site: one restrained line about the book
    var ctaSec = (plan.meta.track === 'women')
      ? ('<div class="hp-sec"><div class="hp-h"><h3>The full method</h3><span class="k">coming to the site shortly</span></div>'
         + '<div class="hp-card" style="padding:20px 22px">'
         + '<p style="margin:0 0 14px;color:var(--muted);line-height:1.6">This plan is the first few steps. '
         + '<em>The Hormone Blueprint</em>, the women\u2019s companion, is written and arriving on the site shortly: '
         + 'the complete method for perimenopause, menopause and beyond.</p>'
         + '<a class="hp-seeall" target="_blank" rel="noopener" href="/hormone-blueprint">See what\u2019s coming <span class="ar">\u2192</span></a>'
         + '</div></div>')
      : ('<div class="hp-sec"><div class="hp-h"><h3>The full method</h3><span class="k">if you want the whole picture</span></div>'
         + '<div class="hp-card" style="padding:20px 22px">'
         + '<p style="margin:0 0 14px;color:var(--muted);line-height:1.6">This plan is the first few steps. '
         + '<em>The Testosterone Blueprint</em> is the whole method, chapter by chapter: the science, the protocols '
         + 'and how to read your own blood work.</p>'
         + '<a class="hp-seeall" target="_blank" rel="noopener" href="/book">About the book <span class="ar">\u2192</span></a>'
         + '<a class="hp-seeall" target="_blank" rel="noopener" href="/free-guide" style="margin-left:18px">Or start with the free 7-day guide <span class="ar">\u2192</span></a>'
         + '</div></div>');

    var sc = plan.stageCard;
    var stageSec = (sc && sc.title)
      ? ('<div class="hp-sec"><div class="hp-h"><h3>' + esc(sc.title) + '</h3><span class="k">based on where you are</span></div>'
         + '<div class="hp-stage"><p>' + esc(sc.body) + '</p><div class="lk">'
         + (sc.links || []).map(function (l) { return '<a target="_blank" rel="noopener" href="' + esc(l.href) + '">' + esc(l.label) + ' \u2192</a>'; }).join('')
         + '</div></div></div>')
      : '';
    var safetyBox = plan.safety ? ('<div class="hp-safe" role="note"><b>Look after yourself.</b> ' + esc(plan.safety) + '</div>') : '';
    var rcps = [];
    try { if (window.HormonePlan.pickRecipes) rcps = window.HormonePlan.pickRecipes(plan.meta.track, plan.meta.goal, readRecipes()); } catch (e) { rcps = []; }
    var rcpSec = rcps.length
      ? ('<div class="hp-sec"><div class="hp-h"><h3>Recipes for your goal</h3><span class="k">built around the foods above</span></div>'
         + '<div class="hp-rcps">' + rcps.map(function (r) {
             var ph = r.photo ? '<img src="' + esc(r.photo) + '" alt="' + esc(r.alt || r.name) + '" loading="lazy" width="400" height="300">' : '';
             return '<a class="hp-rcp" target="_blank" rel="noopener" href="' + esc(r.href) + '"><span class="ph">' + ph + '</span>'
               + '<span class="tx"><span class="mt">' + esc(r.meal) + (r.time ? ' \u00b7 ' + esc(r.time) + ' min' : '') + '</span>'
               + '<span class="nm">' + esc(r.name) + '</span></span></a>';
           }).join('') + '</div>'
         + seeAll('/recipes', 'All recipes') + '</div>')
      : '';

    var ws = plan.weeklySteps || [];
    /* Weekly auto-advance: the active step moves forward one per week since the
       plan was made, without the user pressing anything. Manual advances are
       kept (we take whichever is further ahead), and the plan is rebuilt on the
       effective index so thisWeek matches. */
    var wi = effectiveWeek(saved);
    if (wi !== (saved.weekIndex || 0)) {
      saved.weekIndex = wi;
      save(saved);
      try { plan = window.HormonePlan.buildPlan(saved.answers, { weekIndex: wi }); } catch (e) {}
    }
    var doneArr = saved.done || [];
    var doneCount = doneArr.length;
    var weeksSec = (ws.length > 1)
      ? ('<div class="hp-sec"><div class="hp-h"><h3>Your next steps</h3><span class="k">tick them off as you go</span></div>'
         + '<div class="hp-card" style="padding:16px 20px 4px">'
         + '<p class="hp-wkhint"><span class="hp-wkhint-ic">\u2713</span> Tap a circle to tick a step off once you\u2019ve done it. Your ticks are saved on this device.</p>'
         + '<ol class="hp-weeks" id="hp-weeks">' + weeksHtml(ws, wi, doneArr) + '</ol></div>'
         + '<p class="hp-wknote">' + ws.length + ' steps in all, one a week. The active step moves on automatically; come back any week and it will be waiting.</p></div>')
      : '';

    var node = el(
      '<div>'
      + '<div class="hp-mirror"><div class="hp-eye">Your plan</div>'
      + '<h1>' + esc(plan.mirror.headline) + '</h1>'
      + '<p>' + esc(plan.mirror.sub) + '</p>'
      + '<div class="hp-pills">' + pills + '</div></div>'
      + safetyBox

      + '<div class="hp-week"><div class="badge">THIS<br>WEEK</div><div style="flex:1">'
      + '<div class="hp-eye">Your one step' + (doneCount > 0 ? ' \u00b7 <span class="hp-done-ct">' + doneCount + ' step' + (doneCount === 1 ? '' : 's') + ' done \u2713</span>' : '') + '</div><h3>' + esc(plan.thisWeek) + '</h3>'
      + '<p>One small change with the biggest payoff. It moves on to the next step automatically each week.</p></div></div>'

      + '<div class="hp-actions">'
      + '<button class="hp-btn ghost" data-act="next-week">Skip to the next step</button>'
      + '<button class="hp-btn ghost" data-act="copy-link">Copy plan link</button>'
      + '<button class="hp-btn ghost" data-act="restart">Start over / edit answers</button>'
      + '<button class="hp-btn ghost" data-act="print">Save or print your plan</button></div>'

      + weeksSec

      + stageSec

      + '<div class="hp-sec"><div class="hp-h"><h3>Your top 3 levers</h3><span class="k">ranked for your profile</span></div>'
      + '<div class="hp-card">' + levers + '</div></div>'

      + '<div class="hp-sec"><div class="hp-h"><h3>Foods picked for you</h3><span class="k">tap any food for the full guide</span></div>'
      + '<div class="hp-legend">Chosen for your goal and ordered by how closely each one matches it. <b class="g">Green: lean into these.</b> <b class="l">Red: ease off these.</b></div>'
      + '<div class="hp-card hp-foods">'
      + '<div class="hp-fcol good"><h5>\u25C9 Lean into these</h5>' + boosters + '</div>'
      + '<div class="hp-fcol limit"><h5>\u25C9 Ease off these</h5>' + limits + '</div></div>'
      + seeAll(plan.foods.seeAll || '/foods', 'See all foods') + '</div>'

      + rcpSec

      + readingSec

      + '<div class="hp-sec"><div class="hp-h"><h3>Built for you, from the site</h3><span class="k">your tool \u00b7 supplements \u00b7 questions</span></div>'
      + '<div class="hp-row">' + tool + suppCard + qCard + '</div></div>'

      + moreToolsSec

      + ctaSec

      + '<p class="hp-disc">This plan is general wellbeing information, not medical advice or a diagnosis. '
      + 'Always speak to a qualified clinician about your symptoms and before changing medication or supplements.</p>'
      + '</div>'
    );
    node.querySelector('[data-act="restart"]').addEventListener('click', function () {
      clearSaved(); clearURL(); state.answers = {}; state.step = 0;
      state.root.style.setProperty('--accent', BRAND.men.accent);
      state.root.style.setProperty('--accent2', BRAND.men.accent2);
      renderQuestion();
    });
    var pb = node.querySelector('[data-act="print"]');
    if (pb) pb.addEventListener('click', function () { try { window.print(); } catch (e) {} });

    /* Tick a step off. Pure toggle: it records what you have done and never
       moves the week on by itself (time does that, or the skip button). */
    function countDone(s) {
      var dm = doneSet(s.done, (ws && ws.length) || 0), c = 0, k;
      for (k in dm) { if (dm.hasOwnProperty(k)) c++; }
      return c;
    }
    function paintDoneBadge(s) {
      var eye = node.querySelector('.hp-week .hp-eye');
      if (!eye) return;
      var c = countDone(s);
      eye.innerHTML = 'Your one step' + (c > 0 ? ' \u00b7 <span class="hp-done-ct">' + c + ' step' + (c === 1 ? '' : 's') + ' done \u2713</span>' : '');
    }
    var weeksList = node.querySelector('#hp-weeks');
    if (weeksList) weeksList.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button.n') : null;
      if (!btn || !weeksList.contains(btn)) return;
      var idx = parseInt(btn.getAttribute('data-idx'), 10);
      if (isNaN(idx)) return;
      var s = loadSaved() || saved;
      s.done = (s.done || []).slice();
      var len = (ws && ws.length) || 0;
      var dm = doneSet(s.done, len);
      if (dm[idx]) {
        /* untick: drop every stored value that maps to this step */
        s.done = s.done.filter(function (v) {
          var n = Number(v);
          return isNaN(n) || len <= 0 || ((n % len) + len) % len !== idx;
        });
      } else {
        s.done.push(idx);
      }
      save(s);
      var nowDone = !dm[idx];
      var li = btn.parentNode;
      if (li) { if (nowDone) li.classList.add('done'); else li.classList.remove('done'); }
      btn.setAttribute('aria-checked', nowDone ? 'true' : 'false');
      paintDoneBadge(s);
      if (nowDone) track('step_done', String(countDone(s)));
    });

    /* Copy plan link: a shareable URL that rebuilds this exact plan. */
    var cb = node.querySelector('[data-act="copy-link"]');
    if (cb) cb.addEventListener('click', function () {
      var url = window.location.origin + planURL(saved.answers);
      function ok() { cb.textContent = 'Link copied \u2713'; setTimeout(function () { cb.textContent = 'Copy plan link'; }, 1600); track('plan_link_copied', saved.answers.track + ':' + saved.answers.goal); }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          document.execCommand('copy'); document.body.removeChild(ta); ok();
        } catch (e) { try { window.prompt('Copy your plan link:', url); } catch (e2) {} }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(ok, fallback);
      } else { fallback(); }
    });

    node.querySelector('[data-act="next-week"]').addEventListener('click', function () {
      var s = loadSaved() || saved;
      s.weekIndex = (s.weekIndex || 0) + 1;
      save(s);
      // Swap ONLY the weekly step text in place — keeps the user on the step so the change is visible.
      try {
        var np = window.HormonePlan.buildPlan(s.answers, { weekIndex: s.weekIndex });
        var h = node.querySelector('.hp-week h3');
        if (h && np && np.thisWeek) h.textContent = np.thisWeek;
        var ol = node.querySelector('#hp-weeks');
        if (ol && np && np.weeklySteps) ol.innerHTML = weeksHtml(np.weeklySteps, s.weekIndex, s.done);
        var card = node.querySelector('.hp-week');
        if (card) {
          card.style.transition = 'box-shadow .25s ease, transform .25s ease';
          card.style.boxShadow = '0 0 0 2px var(--gold), 0 12px 30px -16px rgba(17,41,74,.18)';
          card.style.transform = 'translateY(-2px)';
          setTimeout(function () { card.style.boxShadow = ''; card.style.transform = ''; }, 550);
        }
      } catch (e) {}
    });

    mount(node);
  }

  function renderError() {
    mount(el('<div class="hp-card hp-q"><h2>Something went wrong</h2>'
      + '<div class="qsub">Please refresh the page and try again.</div>'
      + '<div class="hp-foot"><button class="hp-btn" onclick="location.reload()">Refresh</button></div></div>'));
  }

  /* ====================================================================== *
   * MOUNT / INIT
   * ====================================================================== */
  function mount(node) {
    var w = state.root.querySelector('.hp-wrap');
    w.innerHTML = '';
    w.appendChild(node);
  }

  function start() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    state.root = root;
    injectFonts(); injectCSS();
    if (!root.querySelector('.hp-wrap')) {
      var wrap = document.createElement('div'); wrap.className = 'hp-wrap'; root.appendChild(wrap);
    }
    if (!engineReady()) {
      mount(el('<div class="hp-card hp-q"><h2>Loading\u2026</h2><div class="qsub">If this persists, please refresh.</div></div>'));
      var tries = 0, t = setInterval(function () {
        tries++;
        if (engineReady()) { clearInterval(t); boot(); }
        else if (tries > 40) { clearInterval(t); renderError(); }
      }, 100);
      return;
    }
    boot();
  }

  function boot() {
    var saved = loadSaved();
    var fromURL = readURL();

    if (fromURL) {
      /* A shared or bookmarked plan link. Keep the visitor's own progress
         (weekIndex, done steps) when the profile matches; otherwise build
         fresh from the URL without touching a different saved plan's data. */
      if (saved && sameAnswers(saved.answers, fromURL)) {
        setAccent(fromURL.track);
        renderResult(saved);
      } else {
        var fresh = { answers: fromURL, savedAt: Date.now(), weekIndex: 0, done: [] };
        save(fresh);
        setAccent(fromURL.track);
        track('plan_from_url', fromURL.track + ':' + fromURL.goal);
        renderResult(fresh);
      }
      return;
    }

    if (saved && saved.answers && saved.answers.track && saved.answers.goal) {
      setAccent(saved.answers.track);
      writeURL(saved.answers);    // returning visitor: reflect their plan in the URL
      renderResult(saved);        // grizes vartotojas -> iskart planas
    } else {
      state.answers = {}; state.step = 0;
      renderQuestion();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  // viesas API (debug / re-init)
  window.HormonePlanUI = { restart: function () { clearSaved(); location.reload(); }, start: start };
})();
