/* ==========================================================
   Aura — interactive prototype (vanilla JS, hash router)
   ========================================================== */
(function () {
  'use strict';
  const D = window.DATA, I = window.ICONS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, s = 22, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  const orb = (s, cls = '') => `<span class="orb ${cls}" style="width:${s}px;height:${s}px"></span>`;
  const fmt = n => Number(n).toLocaleString('en-GB');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  /* ---------------- State ---------------- */
  const KEY = 'aura-proto-v1';
  const DEFAULT = {
    authed: false, onboarded: false, pro: false,
    user: { name: 'Alex Morgan', email: 'alex@aura.fit', birthday: '14 Mar 1996', location: 'London, UK', gender: 'Male', height: 178, weight: 72.4, goal: 68, start: 76.2 },
    today: { kcal: 420, kcalGoal: 600, exercise: 32, exerciseGoal: 45, steps: 6840, stepsGoal: 8000, water: 1.2, waterGoal: 2.5 },
    stats: { workouts: 48, streak: 12, hours: 32 },
    favs: [], goalMain: 'lose',
    targets: { workouts: 5, minutes: 250, steps: 8000 },
    prefs: { goals: ['Weight loss', 'Cardio', 'Balanced diet'], level: 'Beginner', place: 'At home' },
    toggles: { remind: true, streak: true, checkin: true, insights: true, meals: false, water: true, health: true, coach: true, voice: false, analytics: false },
    units: { system: 'Metric', weight: 'kg', height: 'cm', distance: 'km', energy: 'kcal', week: 'Monday', appearance: 'Light' },
    read: [], chats: null
  };
  let state = load();
  function load() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
    const m = (k) => Object.assign({}, DEFAULT[k], s[k] || {});
    const out = Object.assign({}, DEFAULT, s, { user: m('user'), today: m('today'), stats: m('stats'), targets: m('targets'), prefs: m('prefs'), toggles: m('toggles'), units: m('units') });
    if (!Array.isArray(out.chats)) out.chats = JSON.parse(JSON.stringify(D.chats));
    return out;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } }
  const first = () => (state.user.name || 'there').split(' ')[0];
  const initials = () => (state.user.name || 'A').split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();

  /* ---------------- UI helpers ---------------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
  }
  function ring(size, sw, pct, color, track) {
    const r = (size - sw) / 2, c = 2 * Math.PI * r, h = size / 2;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${track}" stroke-width="${sw}"/><circle class="ring-fg" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamp(pct, 0, 1))}" style="--c:${c}" transform="rotate(-90 ${h} ${h})"/></svg>`;
  }
  const backBtn = (fb = 'home') => `<button class="icon-btn" data-back="${fb}" aria-label="Back">${ic('chevL', 20)}</button>`;
  const nav = (title, left = '', right = '') => `<header class="nav"><div>${left}</div><h1 class="nav-title">${title}</h1><div class="nav-r">${right}</div></header>`;
  const toggle = (key, label) => `<button class="toggle" role="switch" aria-label="${esc(label)}" aria-checked="${!!state.toggles[key]}" data-act="toggle" data-key="${key}"></button>`;
  function tabbar(active) {
    const t = (id, icon, label) => `<button class="tab ${active === id ? 'on' : ''}" data-go="${id}" aria-label="${label}">${ic(icon, 22)}<span>${label}</span></button>`;
    return `<nav class="tabbar" aria-label="Main">${t('home', 'home', 'Home')}${t('workouts', 'dumbbell', 'Workouts')}<button class="tab-center ${active === 'chats' ? 'on' : ''}" data-go="chats" aria-label="Aura">${ic('sparkle', 24)}</button>${t('progress', 'chart', 'Progress')}${t('profile', 'user', 'Profile')}</nav>`;
  }
  function waveBars(n, hot = 0, seed = 7) {
    let s = seed, out = '';
    for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const h = 5 + Math.round((s / 233280) * 17 * Math.sin((i / n) * Math.PI) + 4); out += `<i class="${i < hot ? 'hot' : ''}" style="height:${h}px"></i>`; }
    return out;
  }
  const socials = `<div class="socials"><button class="social" data-act="social" aria-label="Continue with Google">${ic('google', 22)}</button><button class="social apple" data-act="social" aria-label="Continue with Apple">${ic('appleLogo', 22)}</button><button class="social fb" data-act="social" aria-label="Continue with Facebook">${ic('facebook', 22)}</button></div>`;

  /* ---------------- Sheets ---------------- */
  let sheetActs = null;
  function openSheet(html, acts = {}, onClose) {
    closeSheet(true);
    const phone = $('#phone');
    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.act = 'closeSheet';
    const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.innerHTML = `<div class="grabber"></div>${html}`;
    phone.append(scrim, sh);
    sheetActs = Object.assign({ closeSheet: () => closeSheet() }, acts);
    sh._onClose = onClose;
    return sh;
  }
  function closeSheet(instant) {
    const sh = $('.sheet', $('#phone')), sc = $('.scrim', $('#phone'));
    if (!sh) return;
    if (sh._onClose) sh._onClose();
    sheetActs = null;
    if (instant) { sh.remove(); sc && sc.remove(); return; }
    sh.classList.add('closing'); sc && sc.classList.add('closing');
    setTimeout(() => { sh.remove(); sc && sc.remove(); }, 230);
  }

  /* ---------------- Date slider ---------------- */
  // Swipeable day strip. Offsets are days from today (0 = today).
  const DS_MIN = -60, DS_MAX = 30;
  const dayAt = off => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off); return d; };
  const monthOf = off => dayAt(off).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  function dateSlider(id, sel) {
    let h = '';
    for (let o = DS_MIN; o <= DS_MAX; o++) {
      const d = dayAt(o);
      h += `<button class="day ${o === sel ? 'on' : ''} ${o === 0 ? 'today' : ''}" data-act="day" data-o="${o}" aria-label="${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}"><small>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</small><b>${d.getDate()}</b></button>`;
    }
    return `<div class="ds-head"><span class="ds-month" id="${id}-m">${monthOf(sel)}</span><button class="ds-today" data-act="today" ${sel === 0 ? 'hidden' : ''}>Today</button></div><div class="days-slider" id="${id}">${h}</div>`;
  }
  // Centre the chosen day and keep the month label in step while swiping.
  function wireSlider(root, id, sel) {
    const sl = $('#' + id, root); if (!sl) return () => {};
    const centre = (o, sm) => { const b = $(`[data-o="${o}"]`, sl); if (b) sl.scrollTo({ left: b.offsetLeft - (sl.clientWidth - b.offsetWidth) / 2, behavior: sm ? 'smooth' : 'auto' }); };
    requestAnimationFrame(() => centre(sel, false));
    const m = $('#' + id + '-m', root);
    let raf = 0;
    sl.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const mid = sl.scrollLeft + sl.clientWidth / 2;
      for (const b of sl.children) if (b.offsetLeft + b.offsetWidth > mid) { m.textContent = monthOf(+b.dataset.o); break; }
    }); }, { passive: true });
    return centre;
  }
  function selectDay(root, id, o) {
    $$('.day', $('#' + id, root)).forEach(b => b.classList.toggle('on', +b.dataset.o === o));
    const t = $('.ds-today', root); if (t) t.hidden = o === 0;
  }

  /* ---------------- Router ---------------- */
  const routes = {};
  const PUBLIC = ['welcome', 'signup', 'signin', 'forgot', 'verify', 'newpass', 'success'];
  let stack = [], cur = null, cleanup = null, replacing = false;
  function parse() {
    const h = decodeURIComponent(location.hash.slice(1));
    const [name, ...rest] = h.split('/');
    return { name, param: rest.join('/') };
  }
  function go(path, replace) {
    const h = '#' + path;
    if (replace) { replacing = true; location.replace(h); } else if (location.hash === h) { render(); } else { location.hash = path; }
  }
  function back(fallback) {
    if (stack.length > 1) history.back(); else go(fallback || 'home', true);
  }
  function render() {
    let { name, param } = parse();
    if (!name || !routes[name]) { go(state.authed ? 'home' : 'welcome', true); return; }
    if (!state.authed && !PUBLIC.includes(name)) { go('welcome', true); return; }
    if (state.authed && PUBLIC.includes(name)) { go(state.onboarded ? 'home' : 'customize', true); return; }
    if (state.authed && !state.onboarded && name !== 'customize') { go('customize', true); return; }

    const key = location.hash;
    let dir = 'fwd';
    if (replacing) { replacing = false; if (stack.length) stack[stack.length - 1] = key; else stack.push(key); }
    else if (stack.length > 1 && stack[stack.length - 2] === key) { stack.pop(); dir = 'back'; }
    else if (stack[stack.length - 1] !== key) stack.push(key);
    if (stack.length > 40) stack = stack.slice(-40);

    if (cleanup) { try { cleanup(); } catch (e) { } }
    cleanup = null; closeSheet(true);
    const scr = routes[name];
    cur = { name, param, actions: scr.actions || {} };
    const app = $('#app');
    const el = document.createElement('section');
    el.className = `screen ${scr.tabs ? 'has-tabs' : ''} ${scr.footer ? 'has-footer' : ''} enter-${dir}`;
    el.innerHTML = scr.html(param);
    $$('.screen', app).forEach(o => { o.classList.add('leave', dir === 'back' ? 'leave-back' : 'leave-fwd'); setTimeout(() => o.remove(), 340); });
    app.appendChild(el);
    if (scr.mount) cleanup = scr.mount(el, param) || null;
    syncSegs(el); countUp(el);
  }
  function syncSegs(root = document) {
    $$('.seg', root).forEach(seg => {
      const bs = $$('button', seg); const i = Math.max(0, bs.findIndex(b => b.classList.contains('on')));
      seg.style.setProperty('--n', bs.length); seg.style.setProperty('--i', i);
    });
  }
  function countUp(root) {
    $$('[data-count]', root).forEach(el => {
      if (el._counted) return; el._counted = true;
      const raw = el.dataset.count, to = parseFloat(raw), dec = (raw.split('.')[1] || '').length, suf = el.dataset.suffix || '';
      const t0 = performance.now(), d = 1000;
      const step = now => { const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; if (p < 1) requestAnimationFrame(step); };
      el.textContent = (0).toFixed(dec) + suf; requestAnimationFrame(step);
    });
  }
  window.addEventListener('hashchange', render);

  /* Global click delegation */
  const GLOBAL = {
    toggle(el) {
      const k = el.dataset.key; state.toggles[k] = !state.toggles[k]; save();
      el.setAttribute('aria-checked', state.toggles[k]);
    },
    soon(el) { toast(el.dataset.msg || 'Coming soon'); }
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-back],[data-act]');
    if (!t || !t.closest('#phone')) return;
    if (t.closest('.leave')) return;
    if (t.dataset.go != null) { e.preventDefault(); go(t.dataset.go); return; }
    if (t.dataset.back != null) { e.preventDefault(); back(t.dataset.back); return; }
    const a = t.dataset.act;
    const fn = (t.closest('.sheet,.scrim') && sheetActs && sheetActs[a]) || (cur && cur.actions[a]) || GLOBAL[a];
    if (fn) fn(t, e);
    if (t.closest('.seg')) requestAnimationFrame(() => syncSegs(t.closest('.seg').parentElement));
  });

  /* ======================================================
     AUTH
     ====================================================== */
  const SLIDES = [
    ['Your AI fitness coach,<br>always listening.', 'Plan workouts, meals and recovery<br>just by talking.'],
    ['Workouts that adapt<br>to your day.', 'Short on time? Aura swaps in a<br>20-minute version.'],
    ['Eat for your goals,<br>not a diet.', 'Meals that fit your macros,<br>planned in seconds.']
  ];
  routes.welcome = {
    html: () => `<div class="dots-bg"></div>
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 24px">
        <div class="orb orb-xl orb-pulse" style="width:150px;height:150px;margin-top:20px"></div>
      </div>
      <div class="center" style="padding:0 24px">
        <span class="tag">${ic('sparkle', 13)} Meet Aura</span>
        <h1 class="h-xl mt16" id="sl-h">${SLIDES[0][0]}</h1>
        <p class="sub mt12" id="sl-p">${SLIDES[0][1]}</p>
        <div class="pager mt24" id="sl-d"><i class="on"></i><i></i><i></i></div>
      </div>
      <div class="footer" style="display:grid;gap:12px;padding-top:32px">
        <button class="btn-dark" data-go="signup">Get started ${ic('arrowR', 18)}</button>
        <button class="btn-light" data-go="signin">I already have an account</button>
      </div>`,
    mount(el) {
      let i = 0;
      const t = setInterval(() => {
        i = (i + 1) % SLIDES.length;
        const h = $('#sl-h', el), p = $('#sl-p', el);
        [h, p].forEach(n => { n.style.transition = 'opacity .25s'; n.style.opacity = 0; });
        setTimeout(() => { h.innerHTML = SLIDES[i][0]; p.innerHTML = SLIDES[i][1]; h.style.opacity = 1; p.style.opacity = 1; }, 260);
        $$('#sl-d i', el).forEach((d, j) => d.classList.toggle('on', j === i));
      }, 3600);
      return () => clearInterval(t);
    }
  };

  function signInOK(email) {
    state.authed = true; state.onboarded = true;
    if (email) state.user.email = email;
    save(); go('home', true); toast(`Welcome back, ${first()}`);
  }
  const eyeAct = (el) => {
    const inp = el.parentElement.querySelector('input');
    const show = inp.type === 'password'; inp.type = show ? 'text' : 'password';
    el.innerHTML = ic(show ? 'eye' : 'eyeOff', 20);
    el.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  };

  let tries = 3;
  routes.signin = {
    html: () => `<div class="scroll" style="padding-top:28px">
      <div class="brand">${orb(30)} Aura</div>
      <h1 class="h-lg center mt24">Welcome back</h1>
      <p class="sub center mt8" style="font-size:14px">Sign in to continue your training and<br>pick up where you left off with Aura.</p>
      <div class="seg mt24"><button class="on" type="button">Sign in</button><button type="button" data-go="signup">Sign up</button></div>
      <form id="f" novalidate>
        <label class="input mt12" id="em">${ic('mail', 20)}<input name="email" type="email" inputmode="email" placeholder="Enter your email" autocomplete="email"></label>
        <label class="input mt12" id="pwl">${ic('lock', 20)}<input name="pw" type="password" placeholder="Enter your password" autocomplete="current-password"><button type="button" class="eye" data-act="eye" aria-label="Show password">${ic('eyeOff', 20)}</button></label>
        <div class="row-between mt12" style="padding:0 6px;min-height:18px"><span class="err-text" id="err"></span><a class="link" data-go="forgot" style="margin-left:auto">Forgot password?</a></div>
        <button class="btn-dark mt20" type="submit">Continue</button>
        <p class="hint">Demo: any email and a password of 6+ characters</p>
      </form>
      <div class="divider">Or continue with</div>
      ${socials}
      <p class="legal">By continuing you agree to our Terms of Use<br>and Privacy Policy.</p>
    </div>`,
    actions: { eye: eyeAct, social: () => signInOK() },
    mount(el) {
      tries = 3;
      const f = $('#f', el), err = $('#err', el);
      $$('input', f).forEach(i => i.addEventListener('input', () => { i.closest('.input').classList.remove('bad'); err.innerHTML = ''; }));
      f.addEventListener('submit', e => {
        e.preventDefault();
        const email = f.email.value.trim(), pw = f.pw.value;
        if (!/^\S+@\S+\.\S+$/.test(email)) { $('#em', el).classList.add('bad'); err.innerHTML = `${ic('alert', 15)} Enter a valid email.`; return; }
        if (pw.length < 6) {
          tries = Math.max(0, tries - 1);
          $('#pwl', el).classList.add('bad');
          err.innerHTML = tries > 0 ? `${ic('alert', 15)} Incorrect password. ${tries} ${tries === 1 ? 'try' : 'tries'} left.` : `${ic('alert', 15)} Too many tries. Reset it.`;
          return;
        }
        signInOK(email);
      });
    }
  };

  function strength(pw) {
    let s = 0; if (pw.length >= 8) s++; if (/\d/.test(pw)) s++; if (/[^A-Za-z0-9]/.test(pw)) s++; if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
    if (pw.length && pw.length < 6) s = Math.min(s, 1);
    return s;
  }
  routes.signup = {
    html: () => `<div style="padding:8px 16px 0">${backBtn('welcome')}</div>
    <div class="scroll" style="padding-top:12px">
      <h1 class="h-lg">Create your account</h1>
      <p class="sub mt8" style="font-size:14px">Start training with Aura in under a minute.</p>
      <div class="seg mt24"><button type="button" data-go="signin">Sign in</button><button class="on" type="button">Sign up</button></div>
      <form id="f" novalidate>
        <label class="input mt12">${ic('user', 20)}<input name="name" placeholder="Full name" autocomplete="name"></label>
        <label class="input mt12">${ic('mail', 20)}<input name="email" type="email" inputmode="email" placeholder="Email address" autocomplete="email"></label>
        <label class="input mt12">${ic('lock', 20)}<input name="pw" type="password" placeholder="Create a password" autocomplete="new-password"><button type="button" class="eye" data-act="eye" aria-label="Show password">${ic('eyeOff', 20)}</button></label>
        <div class="strength" id="st"><i></i><i></i><i></i><i></i><span></span></div>
        <button type="button" class="row mt16" data-act="terms" style="padding:0 6px;text-align:left;font-size:13px;color:var(--t2)"><span class="check" id="tc">${ic('check', 14)}</span><span>I agree to the <b class="strong">Terms of Use</b> and <b class="strong">Privacy Policy</b></span></button>
        <button class="btn-dark mt20" type="submit" id="go" disabled>Create account ${ic('arrowR', 18)}</button>
      </form>
      <div class="divider">Or sign up with</div>
      ${socials}
      <p class="legal" style="font-size:13px">Already have an account? <a class="strong" data-go="signin">Sign in</a></p>
    </div>`,
    actions: {
      eye: eyeAct,
      terms: (el) => { $('#tc').classList.toggle('on'); validateSignup(); },
      social: () => { state.authed = true; state.onboarded = false; save(); go('customize', true); }
    },
    mount(el) {
      const f = $('#f', el);
      $$('input', f).forEach(i => i.addEventListener('input', validateSignup));
      f.addEventListener('submit', e => {
        e.preventDefault(); if ($('#go').disabled) return;
        state.user.name = f.name.value.trim(); state.user.email = f.email.value.trim();
        state.authed = true; state.onboarded = false; save(); go('customize', true);
      });
    }
  };
  function validateSignup() {
    const f = $('#f'); if (!f) return;
    const s = strength(f.pw.value);
    const cols = ['#E5484D', '#F7A21B', '#2E9E62', '#2E9E62'];
    $$('#st i').forEach((b, i) => b.style.background = i < s ? cols[s - 1] : '');
    const lbl = $('#st span'); lbl.textContent = f.pw.value ? ['Too weak', 'Weak password', 'Okay password', 'Strong password', 'Strong password'][s] : '';
    lbl.style.color = s ? cols[s - 1] : '';
    const ok = f.name.value.trim().length > 1 && /^\S+@\S+\.\S+$/.test(f.email.value.trim()) && f.pw.value.length >= 6 && $('#tc').classList.contains('on');
    $('#go').disabled = !ok;
  }

  routes.forgot = {
    html: () => `<div style="padding:8px 16px 0">${backBtn('signin')}</div>
    <div class="scroll" style="padding-top:20px;display:flex;flex-direction:column">
      <div class="ic-tile big">${ic('lock', 26)}</div>
      <h1 class="h-lg mt24">Forgot password?</h1>
      <p class="sub mt8">Enter the email linked to your account and we'll send you a 6-digit code.</p>
      <form id="f" novalidate>
        <label class="input mt24" id="em">${ic('mail', 20)}<input name="email" type="email" inputmode="email" placeholder="Email address" value="${esc(state.user.email)}"></label>
        <p class="err-text mt8" id="err" style="padding:0 8px"></p>
        <button class="btn-dark mt16" type="submit">Send code ${ic('arrowR', 18)}</button>
      </form>
      <p class="small center" style="margin-top:auto;padding-top:40px">Remember it? <a class="strong" data-go="signin">Back to sign in</a></p>
    </div>`,
    mount(el) {
      $('#f', el).addEventListener('submit', e => {
        e.preventDefault();
        const v = e.target.email.value.trim();
        if (!/^\S+@\S+\.\S+$/.test(v)) { $('#em', el).classList.add('bad'); $('#err', el).innerHTML = `${ic('alert', 15)} Enter a valid email.`; return; }
        state.user.email = v; save(); go('verify');
      });
    }
  };

  routes.verify = {
    html: () => `<div style="padding:8px 16px 0">${backBtn('forgot')}</div>
    <div class="scroll" style="padding-top:20px;display:flex;flex-direction:column">
      <div class="ic-tile big">${ic('mail', 26)}</div>
      <h1 class="h-lg mt24">Check your email</h1>
      <p class="sub mt8">We sent a 6-digit code to <b class="strong">${esc(state.user.email)}</b>. Enter it below to continue.</p>
      <div class="otp mt24">${'<input inputmode="numeric" maxlength="1" placeholder=" " aria-label="Digit">'.repeat(6)}</div>
      <p class="small center mt16" id="rs"></p>
      <button class="btn-dark mt20" id="go" data-act="verify" disabled>Verify ${ic('arrowR', 18)}</button>
      <p class="hint">Demo: any 6 digits work</p>
      <p class="small center" style="margin-top:auto;padding-top:40px">Wrong email? <a class="strong" data-back="forgot">Change it</a></p>
    </div>`,
    actions: {
      verify: () => go('newpass'),
      resend: () => { toast('New code sent'); startResend(); }
    },
    mount(el) {
      const ins = $$('.otp input', el);
      const check = () => { $('#go', el).disabled = ins.some(i => !/^\d$/.test(i.value)); };
      ins.forEach((inp, i) => {
        inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(-1); inp.classList.toggle('filled', !!inp.value); if (inp.value && ins[i + 1]) ins[i + 1].focus(); check(); if (!$('#go', el).disabled) setTimeout(() => go('newpass'), 350); });
        inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
        inp.addEventListener('paste', e => { const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!d) return; e.preventDefault(); d.split('').forEach((c, j) => ins[j] && (ins[j].value = c)); (ins[d.length] || ins[5]).focus(); check(); });
      });
      setTimeout(() => ins[0].focus(), 350);
      startResend();
      return () => clearInterval(resendT);
    }
  };
  let resendT;
  function startResend() {
    clearInterval(resendT); let s = 42;
    const paint = () => { const p = $('#rs'); if (!p) return clearInterval(resendT); p.innerHTML = s > 0 ? `Didn't get it? Resend in 0:${String(s).padStart(2, '0')}` : `Didn't get it? <a class="strong" data-act="resend">Resend code</a>`; };
    paint(); resendT = setInterval(() => { s--; paint(); if (s <= 0) clearInterval(resendT); }, 1000);
  }

  routes.newpass = {
    html: () => `<div style="padding:8px 16px 0">${backBtn('verify')}</div>
    <div class="scroll" style="padding-top:20px">
      <div class="ic-tile big">${ic('key', 26)}</div>
      <h1 class="h-lg mt24">Create new password</h1>
      <p class="sub mt8">Your new password must be different from the ones you used before.</p>
      <label class="input mt24">${ic('lock', 20)}<input id="p1" type="password" placeholder="New password" autocomplete="new-password"><button type="button" class="eye" data-act="eye" aria-label="Show password">${ic('eyeOff', 20)}</button></label>
      <label class="input mt12">${ic('lock', 20)}<input id="p2" type="password" placeholder="Confirm password" autocomplete="new-password"><button type="button" class="eye" data-act="eye" aria-label="Show password">${ic('eyeOff', 20)}</button></label>
      <ul class="rules">
        <li data-r="len"><span class="dotc">${ic('check', 14)}</span>At least 8 characters</li>
        <li data-r="num"><span class="dotc">${ic('check', 14)}</span>One number</li>
        <li data-r="sym"><span class="dotc">${ic('check', 14)}</span>One symbol (!@#…)</li>
        <li data-r="match"><span class="dotc">${ic('check', 14)}</span>Passwords match</li>
      </ul>
      <button class="btn-dark mt24" id="go" data-go="success" disabled>Reset password</button>
    </div>`,
    actions: { eye: eyeAct },
    mount(el) {
      const p1 = $('#p1', el), p2 = $('#p2', el);
      $$('.rules .ic', el).forEach(i => i.style.opacity = 0);
      const upd = () => {
        const r = { len: p1.value.length >= 8, num: /\d/.test(p1.value), sym: /[^A-Za-z0-9]/.test(p1.value), match: p1.value.length > 0 && p1.value === p2.value };
        $$('.rules li', el).forEach(li => { const ok = r[li.dataset.r]; li.classList.toggle('ok', ok); $('.ic', li).style.opacity = ok ? 1 : 0; });
        $('#go', el).disabled = !Object.values(r).every(Boolean);
      };
      p1.addEventListener('input', upd); p2.addEventListener('input', upd);
    }
  };

  routes.success = {
    html: () => `<div class="dots-bg" style="top:120px"></div>
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 32px">
      <div class="orb orb-xl orb-pulse" style="width:120px;height:120px;display:grid;place-items:center;color:#fff">${ic('check', 46)}</div>
      <h1 class="h-lg" style="margin-top:56px">You're all set!</h1>
      <p class="sub mt12">Your password has been reset. Sign in with your new password to keep training with Aura.</p>
    </div>
    <div class="footer"><button class="btn-dark" data-go="signin">Back to sign in ${ic('arrowR', 18)}</button></div>`
  };

  /* ---------------- Onboarding ---------------- */
  const GOALS = ['Weight loss', 'Muscle building', 'Cardio', 'Strength training', 'Stress relief', 'Mobility', 'Balanced diet', 'Better sleep'];
  routes.customize = {
    footer: true,
    html: () => {
      const p = state.prefs;
      const chip = (g, on, grp) => `<button class="chip ${on ? 'on' : ''}" data-act="pick" data-grp="${grp}" data-v="${g}">${on ? ic('check', 15) : ''}${g}</button>`;
      return `<div class="row-between" style="padding:8px 16px 0">
        <button class="icon-btn" data-act="out" aria-label="Back">${ic('chevL', 20)}</button>
        <div class="pager"><i class="on"></i><i></i><i></i></div>
        <button class="small" style="font-size:15px;width:44px" data-act="done">Skip</button>
      </div>
      <div class="scroll" style="padding-top:22px">
        <p class="eyebrow">Step 1 of 3</p>
        <h1 class="h-md mt8">Customize your<br>fitness experience</h1>
        <p class="sub mt8" style="font-size:14px">Pick what Aura should focus on. You can change this anytime in settings.</p>
        <div class="row-between mt24"><b style="font-weight:500;font-size:14px">Your goals</b><span class="tiny" id="cnt">${p.goals.length} of 5 selected</span></div>
        <div class="chips mt12" id="g-goals">${GOALS.map(g => chip(g, p.goals.includes(g), 'goals')).join('')}</div>
        <div class="row-between mt24"><b style="font-weight:500;font-size:14px">Experience level</b><span class="tiny">Pick one</span></div>
        <div class="chips mt12">${['Beginner', 'Intermediate', 'Advanced'].map(g => chip(g, p.level === g, 'level')).join('')}</div>
        <div class="row-between mt24"><b style="font-weight:500;font-size:14px">Where do you train?</b></div>
        <div class="chips mt12">${['At home', 'Gym', 'Outdoors'].map(g => chip(g, p.place === g, 'place')).join('')}</div>
      </div>
      <div class="footer"><button class="btn-dark" data-act="done">Continue ${ic('arrowR', 18)}</button></div>`;
    },
    actions: {
      pick(el) {
        const g = el.dataset.grp, v = el.dataset.v, p = state.prefs;
        if (g === 'goals') {
          if (p.goals.includes(v)) p.goals = p.goals.filter(x => x !== v);
          else { if (p.goals.length >= 5) { toast('Pick up to 5 goals'); return; } p.goals.push(v); }
        } else p[g] = v;
        save();
        $$(`[data-grp="${g}"]`).forEach(c => { const on = g === 'goals' ? p.goals.includes(c.dataset.v) : p[g] === c.dataset.v; c.classList.toggle('on', on); c.innerHTML = (on ? ic('check', 15) : '') + c.dataset.v; });
        $('#cnt').textContent = `${p.goals.length} of 5 selected`;
      },
      done() { state.onboarded = true; save(); go('home', true); setTimeout(() => toast('Aura built your plan'), 400); },
      out() { state.authed = false; save(); go('welcome', true); }
    }
  };

  /* ======================================================
     HOME
     ====================================================== */
  function greeting() { const h = new Date().getHours(); return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
  const today = () => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  routes.home = {
    tabs: true,
    html: () => {
      const t = state.today, w = D.workouts[0];
      const unread = D.inbox.some(n => !state.read.includes(n.id));
      return `<div class="home-head">
        ${orb(30)}<span class="name">Aura</span>
        <button class="icon-btn ${unread ? 'badge-dot' : ''}" data-go="inbox" aria-label="Notifications">${ic('bell', 20)}</button>
        <button class="avatar" data-go="profile" aria-label="Profile">${initials()[0]}</button>
      </div>
      <div class="scroll" style="padding-top:18px">
        <p class="small">${today()}</p>
        <h1 class="h-md mt4">${greeting()}, ${esc(first())}</h1>
        <div class="card activity mt20">
          <div class="ring-wrap" style="width:118px;height:118px">${ring(118, 11, t.kcal / t.kcalGoal, '#EE5FAE', 'rgba(238,95,174,.14)')}
            <div class="ring-in"><span style="color:var(--pink)">${ic('flame', 14)}</span><div style="font-size:26px;font-weight:500;letter-spacing:-.03em;line-height:1.1" data-count="${t.kcal}">${t.kcal}</div><div class="tiny" style="color:var(--t2)">of ${t.kcalGoal} kcal</div></div>
          </div>
          <div class="grow" style="display:grid;gap:14px">
            <p class="small" style="font-size:13px">Today's activity</p>
            <div class="metric"><div class="row-between"><span class="lbl">${ic('dumbbell', 16)}Exercise</span><span class="tiny" style="color:var(--t2)">${t.exercise} / ${t.exerciseGoal} min</span></div><div class="bar"><i style="width:${clamp(t.exercise / t.exerciseGoal * 100, 0, 100)}%"></i></div></div>
            <div class="metric"><div class="row-between"><span class="lbl">${ic('steps', 16)}Steps</span><span class="tiny" style="color:var(--t2)">${fmt(t.steps)} / ${t.stepsGoal / 1000}k</span></div><div class="bar"><i style="width:${clamp(t.steps / t.stepsGoal * 100, 0, 100)}%;background:var(--star)"></i></div></div>
          </div>
        </div>
        <div class="row-between mt24"><h2 style="font-weight:500;font-size:18px">Today's plan</h2><a class="small" data-go="workouts">See all</a></div>
        <div class="card-dark plan-card mt12" data-go="workout/${w.id}" role="button" tabindex="0">
          <div class="grow">
            <p class="eyebrow" style="color:rgba(255,255,255,.5)">Up next · 7:00 PM</p>
            <p style="font-size:18px;font-weight:500;margin-top:6px">${w.title}</p>
            <p class="small" style="color:rgba(255,255,255,.55);margin-top:4px">${w.mins} min · ${w.exercises.length} exercises</p>
          </div>
          <button class="pill light" data-go="active/${w.id}">${ic('play', 14)}Start</button>
        </div>
        <div class="mt12" style="position:relative">
          <button class="ask" data-go="chat/new">${orb(36)}<span class="grow">Ask Aura anything…</span></button>
          <button class="icon-btn dark sm" data-go="voice" aria-label="Talk to Aura" style="position:absolute;right:10px;top:10px">${ic('mic', 18)}</button>
        </div>
        <div class="grid2 mt12">
          <button class="card mini" data-go="nutrition"><span class="k">${ic('drop', 16)}Water</span><span class="v" id="wv">${t.water.toFixed(1)} L<small>of ${t.waterGoal} L</small></span>
            <span class="icon-btn sm plus-mini" data-act="water" role="button" aria-label="Log 250 ml">${ic('plus', 16)}</span></button>
          <button class="card mini" data-go="progress"><span class="k">${ic('moon', 16)}Sleep</span><span class="v">7h 20m<small>Good</small></span></button>
        </div>
      </div>
      ${tabbar('home')}`;
    },
    actions: {
      water(el, e) {
        e.stopPropagation(); e.preventDefault();
        state.today.water = Math.round((state.today.water + 0.25) * 100) / 100; save();
        $('#wv').innerHTML = `${state.today.water.toFixed(2).replace(/0$/, '')} L<small>of ${state.today.waterGoal} L</small>`;
        toast(state.today.water >= state.today.waterGoal ? 'Water goal reached!' : '+250 ml logged');
      }
    }
  };
  // the water "+" sits inside a data-go card; stop it navigating
  document.addEventListener('click', e => { if (e.target.closest('[data-act="water"]')) { e.stopImmediatePropagation(); routes.home.actions.water(null, e); } }, true);

  /* ======================================================
     WORKOUTS
     ====================================================== */
  let wFilter = { cat: 'All', q: '' };
  const wRow = w => `<button class="card wrow" data-go="workout/${w.id}">
      <span class="ic-tile haze">${ic(w.icon, 24)}</span>
      <span class="grow"><span style="display:block;font-weight:500;font-size:15px">${w.title}</span><span class="small" style="display:block;margin-top:4px">${w.mins} min · ${w.level}</span></span>
      <span class="play-dot">${ic('play', 14)}</span></button>`;
  // Each day maps to a workout; Sundays are rest days.
  const planFor = off => { if (dayAt(off).getDay() === 0) return null; const n = D.workouts.length; return D.workouts[((off % n) + n) % n]; };
  function openSchedule() {
    let sel = 0, centre;
    const body = () => {
      const w = planFor(sel), d = dayAt(sel);
      const when = sel === 0 ? 'Today' : sel === 1 ? 'Tomorrow' : sel === -1 ? 'Yesterday' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
      if (!w) return `<p class="section-label">${when}</p><div class="card sched-empty"><span class="ic-tile">${ic('moon', 20)}</span><span><b>Rest day</b><span class="small">Recovery is part of the plan. A walk or stretch is plenty.</span></span></div>`;
      return `<p class="section-label">${when}${sel < 0 ? ' · Completed' : sel === 0 ? ' · 7:00 PM' : ''}</p>${wRow(w)}`;
    };
    const sh = openSheet(`<h3 class="sheet-h">Schedule</h3>${dateSlider('sds', 0)}<div id="sbody" class="mt16">${body()}</div>`, {
      day(b) { sel = +b.dataset.o; selectDay(sh, 'sds', sel); centre(sel, true); $('#sbody', sh).innerHTML = body(); },
      today() { sel = 0; selectDay(sh, 'sds', 0); centre(0, true); $('#sbody', sh).innerHTML = body(); }
    });
    centre = wireSlider(sh, 'sds', 0);
    sh.addEventListener('click', e => { if (e.target.closest('[data-go]')) closeSheet(true); });
  }
  routes.workouts = {
    tabs: true,
    html: () => `<div class="page-head"><h1 class="title">Workouts</h1><button class="icon-btn" data-act="schedule" aria-label="Workout schedule">${ic('calendar', 20)}</button></div>
    <div class="scroll" style="padding-top:12px">
      <label class="input search">${ic('search', 20)}<input id="q" type="search" placeholder="Search workouts" value="${esc(wFilter.q)}"></label>
      <div class="chips scrollx mt12" id="cats">${['All', 'Strength', 'Cardio', 'Mobility', 'Yoga'].map(c => `<button class="chip ${wFilter.cat === c ? 'on' : ''}" data-act="cat" data-v="${c}">${wFilter.cat === c ? ic('check', 15) : ''}${c}</button>`).join('')}</div>
      <button class="card-haze ai-pick mt16" data-go="chat/fatburn">
        <span class="tag">${ic('sparkle', 12)} AI pick for you</span>
        <span style="display:block;font-size:24px;letter-spacing:-.02em;margin-top:12px">7-day Fat Burn Plan</span>
        <span class="small" style="display:block;margin-top:6px">Built by Aura from your goals</span>
        <span class="row mt16"><span class="bar grow" style="background:rgba(255,255,255,.6)"><i style="width:42%"></i></span><span class="tiny" style="color:var(--t1)">Day 3 of 7</span></span>
      </button>
      <div class="row-between mt24"><h2 style="font-weight:500;font-size:18px">All workouts</h2><span class="small" id="cnt"></span></div>
      <div class="mt12 stagger" id="list"></div>
    </div>
    ${tabbar('workouts')}`,
    actions: {
      schedule() { openSchedule(); },
      cat(el) {
        wFilter.cat = el.dataset.v;
        $$('#cats .chip').forEach(c => { const on = c.dataset.v === wFilter.cat; c.classList.toggle('on', on); c.innerHTML = (on ? ic('check', 15) : '') + c.dataset.v; });
        paintW();
      }
    },
    mount(el) { $('#q', el).addEventListener('input', e => { wFilter.q = e.target.value; paintW(); }); paintW(); }
  };
  function paintW() {
    const q = wFilter.q.trim().toLowerCase();
    const list = D.workouts.filter(w => (wFilter.cat === 'All' || w.cat === wFilter.cat) && (!q || (w.title + w.cat + w.level).toLowerCase().includes(q)));
    $('#cnt').textContent = list.length;
    $('#list').innerHTML = list.length ? list.map(wRow).join('') : `<p class="empty">No workouts match “${esc(wFilter.q)}”.<br>Try <a class="strong" data-go="chat/new/${encodeURIComponent('Build me a workout for ' + (wFilter.q || 'today'))}">asking Aura</a> to build one.</p>`;
  }

  routes.workout = {
    footer: true,
    html: (id) => {
      const w = D.workouts.find(x => x.id === id) || D.workouts[0];
      const fav = state.favs.includes(w.id);
      return `<div class="hero-w">
        <div class="dots-bg"></div>
        ${nav('', backBtn('workouts'), `<button class="icon-btn fav ${fav ? 'on' : ''}" data-act="fav" aria-label="Save workout">${ic('heart', 20)}</button>`)}
        <div class="hero-tile">${ic(w.icon, 46)}</div>
      </div>
      <div class="scroll" style="padding-top:24px">
        <h1 class="h-lg">${w.title}</h1>
        <div class="meta-chips mt16"><span class="meta-chip">${ic('clock', 16)}${w.mins} min</span><span class="meta-chip">${ic('flame', 16)}${w.kcal} kcal</span><span class="meta-chip">${ic('chart', 16)}${w.level}</span></div>
        <div class="row-between mt24"><h2 style="font-weight:500;font-size:18px">Exercises</h2><span class="small">${w.exercises.length} total</span></div>
        <div class="card list mt12 stagger">${w.exercises.map((e, i) => `<div class="ex"><span class="n">${i + 1}</span><div class="grow"><p style="font-weight:500">${e[0]}</p><p class="small mt4">3 × ${e[1]} ${e[2]}</p></div><span class="small">${e[3]}s</span></div>`).join('')}</div>
      </div>
      <div class="footer"><button class="btn-dark" data-go="active/${w.id}">Start workout ${ic('arrowR', 18)}</button></div>`;
    },
    actions: {
      fav(el) {
        const id = cur.param; const on = !state.favs.includes(id);
        state.favs = on ? [...state.favs, id] : state.favs.filter(x => x !== id); save();
        el.classList.toggle('on', on); toast(on ? 'Saved to your favourites' : 'Removed from favourites');
      }
    }
  };

  /* Active workout */
  routes.active = {
    html: (id) => {
      const w = D.workouts.find(x => x.id === id) || D.workouts[0];
      return `<header class="nav" style="grid-template-columns:56px 1fr 56px">
        <button class="icon-btn" data-act="quit" aria-label="End workout">${ic('x', 20)}</button>
        <div class="center"><p style="font-weight:500;font-size:14px">${w.title}</p><p class="tiny mt4" id="exn" style="color:var(--t2)"></p></div>
        <div class="nav-r"><button class="icon-btn" data-act="soon" data-msg="Music and timer settings coming soon" aria-label="More">${ic('more', 20)}</button></div>
      </header>
      <div class="scroll" style="padding-top:6px;display:flex;flex-direction:column">
        <div class="ring-wrap timer" id="tm"></div>
        <h2 class="center" id="exname" style="font-weight:400;font-size:26px;letter-spacing:-.02em;margin-top:22px"></h2>
        <p class="small center mt8" id="setl"></p>
        <div class="sets" id="sets"><i></i><i></i><i></i></div>
        <div class="card row mt20" style="padding:12px 14px;border-radius:999px">${orb(30)}<span class="small" id="tip" style="color:var(--t1)"></span></div>
        <button class="card row mt12" data-act="skip" style="padding:12px 14px;width:100%;text-align:left;border-radius:20px">
          <span class="ic-tile haze" style="width:42px;height:42px;border-radius:13px">${ic('steps', 20)}</span>
          <span class="grow"><span class="eyebrow">Next up</span><span style="display:block;font-weight:500;margin-top:2px" id="next"></span></span>${ic('chevR', 18)}</button>
        <div class="controls" style="margin-top:auto;padding-top:24px">
          <div class="ctrl"><button class="icon-btn" data-act="prev" aria-label="Previous">${ic('chevL', 22)}</button>Previous</div>
          <div class="ctrl main"><button class="icon-btn" data-act="pause" id="pp" aria-label="Pause">${ic('pause', 26)}</button><span id="ppl">Pause</span></div>
          <div class="ctrl"><button class="icon-btn" data-act="skip" aria-label="Skip">${ic('skip', 20)}</button>Skip</div>
        </div>
      </div>`;
    },
    mount(el, id) {
      const w = D.workouts.find(x => x.id === id) || D.workouts[0];
      const S = { ex: 0, set: 1, left: w.exercises[0][3], paused: false, done: false, started: Date.now() };
      const paint = () => {
        const e = w.exercises[S.ex], total = e[3];
        $('#exn', el).textContent = `Exercise ${S.ex + 1} of ${w.exercises.length}`;
        $('#tm', el).innerHTML = `${ring(260, 12, S.left / total, '#EE5FAE', 'rgba(24,24,27,.07)')}<div class="ring-in"><div class="num">${mmss(S.left)}</div><p class="small">seconds left</p></div>`;
        const fg = $('.ring-fg', el); if (fg) fg.style.animation = 'none';
        $('#exname', el).textContent = e[0];
        $('#setl', el).textContent = `Set ${S.set} of 3 · ${e[1]} ${e[2]}`;
        $$('#sets i', el).forEach((b, i) => { b.className = i + 1 < S.set ? 'done' : i + 1 === S.set ? 'cur' : ''; });
        $('#tip', el).textContent = e[4];
        const n = w.exercises[S.ex + 1];
        $('#next', el).textContent = n ? `${n[0]} · 3 × ${n[1]}` : 'Cooldown & finish';
      };
      const nextSet = () => {
        if (S.set < 3) { S.set++; } else if (S.ex < w.exercises.length - 1) { S.ex++; S.set = 1; } else { finish(); return; }
        S.left = w.exercises[S.ex][3]; paint();
      };
      const finish = () => {
        if (S.done) return; S.done = true; clearInterval(t);
        const mins = Math.max(1, Math.round((Date.now() - S.started) / 60000));
        state.stats.workouts++; state.today.exercise += Math.min(w.mins, Math.max(mins, 5)); state.today.kcal += w.kcal; save();
        openSheet(`<div class="confirm" style="padding-bottom:6px">
          <div class="orb orb-lg" style="margin:6px auto 0;display:grid;place-items:center;color:#fff;width:72px;height:72px">${ic('check', 30)}</div>
          <h2 class="h-md mt20">Workout complete</h2>
          <p class="sub mt8">${w.title} · ${w.kcal} kcal burned.<br>That's workout ${state.stats.workouts}. Nice work, ${esc(first())}.</p>
          <button class="btn-dark mt24" data-act="home">Back to home</button>
          <button class="btn-light mt12" data-act="share">Share with Aura</button></div>`,
          { home: () => go('home', true), share: () => go('chat/new/' + encodeURIComponent(`I just finished ${w.title}. How did I do and what should I do tomorrow?`), true), closeSheet: () => go('home', true) });
      };
      const tick = () => { if (S.paused || S.done) return; S.left--; if (S.left <= 0) nextSet(); else paint(); };
      const t = setInterval(tick, 1000);
      cur.actions = {
        pause() { S.paused = !S.paused; $('#pp', el).innerHTML = ic(S.paused ? 'play' : 'pause', 26); $('#ppl', el).textContent = S.paused ? 'Resume' : 'Pause'; },
        skip() { if (S.ex < w.exercises.length - 1) { S.ex++; S.set = 1; S.left = w.exercises[S.ex][3]; paint(); } else finish(); },
        prev() { if (S.set > 1) S.set--; else if (S.ex > 0) { S.ex--; S.set = 1; } S.left = w.exercises[S.ex][3]; paint(); },
        quit() {
          S.paused = true;
          openSheet(`<div class="confirm"><h2 class="h-md">End this workout?</h2><p class="sub mt8">Your progress so far won't be saved.</p>
            <button class="btn-danger mt24" data-act="end">End workout</button><button class="btn-light mt12" data-act="keep">Keep going</button></div>`,
            { end: () => back('home'), keep: () => { S.paused = false; closeSheet(); } }, () => { S.paused = false; });
        },
        soon: GLOBAL.soon
      };
      paint();
      return () => clearInterval(t);
    }
  };

  /* ======================================================
     CHATS (Aura tab)
     ====================================================== */
  routes.chats = {
    tabs: true,
    html: () => `<div class="page-head"><h1 class="title">Aura</h1><button class="pill" data-go="chat/new">${ic('plus', 16)}New chat</button></div>
    <div class="scroll" style="padding-top:12px">
      <label class="input search">${ic('search', 20)}<input id="q" type="search" placeholder="Search conversations"></label>
      <button class="card-haze talk mt16" data-go="voice">${orb(50)}<span class="grow"><span style="display:block;font-size:18px">Talk to Aura</span><span class="small" style="display:block;margin-top:3px">Hands-free coaching by voice</span></span><span class="icon-btn dark">${ic('mic', 20)}</span></button>
      <div id="list"></div>
    </div>
    ${tabbar('chats')}`,
    mount(el) { const p = () => paintChats($('#q', el).value); $('#q', el).addEventListener('input', p); p(); }
  };
  function paintChats(q = '') {
    q = q.trim().toLowerCase();
    const preview = c => { const m = [...c.messages].reverse().find(x => x.role === 'ai') || c.messages[0]; return (m && m.text || '').replace(/\n+/g, ' '); };
    const list = state.chats.filter(c => !q || (c.title + ' ' + c.messages.map(m => m.text || '').join(' ')).toLowerCase().includes(q));
    const grp = (label, arr) => arr.length ? `<p class="section-label">${label}</p><div class="card list stagger">${arr.map(c => `<button class="crow" data-go="chat/${c.id}"><span class="ic-tile">${ic('chat', 20)}</span><span class="grow"><span class="t ellipsis" style="display:block">${esc(c.title)}</span><span class="p ellipsis" style="display:block">${esc(preview(c))}</span></span><span class="time">${c.time}</span></button>`).join('')}</div>` : '';
    $('#list').innerHTML = list.length ? grp('Today', list.filter(c => c.when === 'today')) + grp('This week', list.filter(c => c.when !== 'today')) : `<p class="empty">No conversations match “${esc(q)}”.</p>`;
  }

  /* ---------------- Chat ---------------- */
  function formatAI(text) {
    const lines = esc(text).split('\n'); let html = '', inList = false;
    for (const raw of lines) {
      const l = raw.trim();
      if (l.startsWith('• ')) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${l.slice(2)}</li>`; continue; }
      if (inList) { html += '</ul>'; inList = false; }
      if (!l) continue;
      html += /^\d+\.\s/.test(l) || (l.length < 48 && !/[.:!?]$/.test(l)) ? `<p class="h">${l}</p>` : `<p>${l}</p>`;
    }
    if (inList) html += '</ul>';
    return html;
  }
  const aiCard = (m, i, live) => `<div class="card-dark ai" data-i="${i}"><div class="ai-head">${orb(18)}AURA ASSISTANT</div><div class="ai-body">${live ? '<div class="typing"><i></i><i></i><i></i></div>' : formatAI(m.text)}</div>${live ? '' : aiActions(i)}</div>`;
  const aiActions = i => `<div class="ai-actions"><button data-act="copy" data-i="${i}">${ic('copy', 15)}Copy</button><button data-act="saveMsg" data-i="${i}">${ic('bookmark', 15)}Save</button><button data-act="retry" data-i="${i}">${ic('refresh', 15)}Retry</button></div>`;
  function msgHTML(m, i) {
    if (m.role === 'voice') return `<button class="voice-note" data-act="share" data-i="${i}">${'<span class="pb">' + ic('play', 14) + '</span>'}${mmss(m.dur || 0)}<span class="wave">${waveBars(26, 9, i + 3)}</span></button>`;
    if (m.role === 'user') return `<div class="bubble">${m.img ? `<img src="${m.img}" alt="Attached photo">` : ''}${esc(m.text || '')}</div>`;
    return aiCard(m, i, false);
  }
  const SUGGEST = [['dumbbell', 'Create a 20-min abs workout'], ['apple', 'Plan a high-protein dinner'], ['chart', 'Review my progress this month'], ['moon', 'Help me sleep better']];

  routes.chat = {
    html: (param) => {
      const isNew = param.startsWith('new');
      const c = isNew ? null : state.chats.find(x => x.id === param);
      return `<header class="nav">
        <button class="icon-btn" data-back="chats" aria-label="Back to chats">${ic(c ? 'menu' : 'chevL', 20)}</button>
        <h1 class="nav-title">${c ? 'Aura' : ''}</h1>
        <div class="nav-r"><button class="icon-btn dark" data-act="tools" aria-label="Add">${ic('plus', 20)}</button></div>
      </header>
      <div class="scroll" id="sc">
        ${c ? '' : `<div class="empty-chat" id="hero">${orb(56, 'orb-pulse')}<h1 class="h-lg mt20">${greeting()},<br>${esc(first())}</h1><p class="q">What's your plan for today's workout? Don't be afraid to ask something personal.</p>
          <div class="suggest">${SUGGEST.map(s => `<button data-act="suggest" data-q="${esc(s[1])}">${ic(s[0], 20)}<span>${s[1]}</span></button>`).join('')}</div></div>`}
        <div class="msgs" id="msgs">${c ? c.messages.map(msgHTML).join('') : ''}</div>
      </div>
      <form class="composer" id="cmp">
        <div class="attach" id="att" hidden></div>
        <textarea id="ta" rows="1" placeholder="Write your goals here" aria-label="Message Aura"></textarea>
        <div class="bar2">
          <button type="button" class="tool" data-act="pick" aria-label="Attach a photo">${ic('image', 21)}</button>
          <button type="button" class="tool" data-act="pick" aria-label="Attach a file">${ic('folder', 21)}</button>
          <button type="button" class="tool" data-go="voice" aria-label="Speak">${ic('mic', 21)}</button>
          <button type="submit" class="send" aria-label="Send">${ic('sparkle', 20)}</button>
        </div>
        <input type="file" id="file" accept="image/*" hidden>
      </form>`;
    },
    mount(el, param) {
      let chat = param.startsWith('new') ? null : state.chats.find(x => x.id === param);
      if (!chat && !param.startsWith('new')) { go('chats', true); return; }
      let img = null, busy = false, streamT = null;
      const sc = $('#sc', el), msgs = $('#msgs', el), ta = $('#ta', el);
      const toBottom = (smooth) => sc.scrollTo({ top: sc.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
      requestAnimationFrame(() => toBottom(false));
      ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 110) + 'px'; });
      ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
      $('#cmp', el).addEventListener('submit', e => { e.preventDefault(); send(); });
      $('#file', el).addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => { img = r.result; const a = $('#att', el); a.hidden = false; a.innerHTML = `<img src="${img}" alt=""><span class="small grow ellipsis">${esc(f.name)}</span><button type="button" class="icon-btn sm" data-act="unpick" aria-label="Remove">${ic('x', 16)}</button>`; ta.focus(); };
        r.readAsDataURL(f); e.target.value = '';
      });

      function ensureChat(firstText) {
        if (chat) return;
        const words = firstText.replace(/[^\w\s'-]/g, '').split(/\s+/).filter(Boolean);
        const title = words.slice(0, 5).join(' ');
        chat = { id: 'c' + Date.now().toString(36), title: title ? title[0].toUpperCase() + title.slice(1) : 'New chat', when: 'today', time: new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }), messages: [] };
        state.chats.unshift(chat);
        history.replaceState(null, '', '#chat/' + chat.id); stack[stack.length - 1] = '#chat/' + chat.id; cur.param = chat.id;
        const hero = $('#hero', el); if (hero) hero.remove();
        $('.nav-title', el).textContent = 'Aura';
      }
      function send(text) {
        text = (text ?? ta.value).trim();
        if ((!text && !img) || busy) return;
        ensureChat(text || 'Photo');
        const m = { role: 'user', text, img }; chat.messages.push(m);
        msgs.insertAdjacentHTML('beforeend', msgHTML(m, chat.messages.length - 1));
        ta.value = ''; ta.style.height = 'auto'; img = null; const a = $('#att', el); a.hidden = true; a.innerHTML = '';
        save(); toBottom(true); respond(text || 'photo of my meal');
      }
      function respond(prompt, replaceIdx) {
        busy = true;
        let text = D.reply(prompt);
        if (/photo/.test(prompt) && !prompt.match(/[a-z]{4,}.*[a-z]{4,}/i)) text = `Nice photo! That plate looks like roughly 550 kcal:\n\n• Protein · about 35 g\n• Carbs · about 60 g\n• Fat · about 18 g\n\nI've logged it to today's meals. Want a lighter swap for tomorrow?`;
        let card;
        if (replaceIdx != null) { card = $(`.ai[data-i="${replaceIdx}"]`, msgs); card.outerHTML = aiCard({}, replaceIdx, true); card = $(`.ai[data-i="${replaceIdx}"]`, msgs); chat.messages[replaceIdx].text = text; }
        else { chat.messages.push({ role: 'ai', text }); const i = chat.messages.length - 1; msgs.insertAdjacentHTML('beforeend', aiCard({}, i, true)); card = $(`.ai[data-i="${i}"]`, msgs); }
        save(); toBottom(true);
        const body = $('.ai-body', card); const idx = Number(card.dataset.i);
        setTimeout(() => {
          let n = 0;
          streamT = setInterval(() => {
            n += 4; body.innerHTML = formatAI(text.slice(0, n));
            if (sc.scrollHeight - sc.scrollTop - sc.clientHeight < 140) toBottom(false);
            if (n >= text.length) { clearInterval(streamT); body.innerHTML = formatAI(text); card.insertAdjacentHTML('beforeend', aiActions(idx)); busy = false; toBottom(true); }
          }, 16);
        }, 700);
      }

      cur.actions = {
        suggest: (b) => send(b.dataset.q),
        pick: () => $('#file', el).click(),
        unpick: () => { img = null; const a = $('#att', el); a.hidden = true; a.innerHTML = ''; },
        copy: (b) => { const m = chat.messages[b.dataset.i]; navigator.clipboard?.writeText(m.text).then(() => toast('Copied'), () => toast('Copied')); },
        saveMsg: () => toast('Saved to your plans'),
        retry: (b) => { if (busy) return; const i = Number(b.dataset.i); const q = [...chat.messages.slice(0, i)].reverse().find(m => m.role !== 'ai'); respond((q && q.text) || chat.title, i); },
        share: (b) => openShare(chat, chat.messages[b.dataset.i]),
        tools: () => openTools(send, () => $('#file', el).click())
      };

      // Auto-send a prompt passed as chat/new/<text>, or answer a pending user/voice message
      if (param.startsWith('new/')) setTimeout(() => send(decodeURIComponent(param.slice(4))), 450);
      else if (chat && chat.messages.length && chat.messages[chat.messages.length - 1].role !== 'ai') {
        const last = chat.messages[chat.messages.length - 1]; setTimeout(() => respond(last.text || ''), 300);
      }
      return () => { clearInterval(streamT); if (chat) save(); };
    }
  };

  function openTools(send, pick) {
    const rows = [['dumbbell', 'Workout plan', 'Build a plan around your goals', 'Build me a workout plan around my goals'], ['apple', 'Meal plan', 'Recipes that match your macros', 'Give me high-protein recipes that match my macros'], ['chart', 'Progress tracking', 'See trends in weight and reps', 'Review my progress this month'], ['heart', 'Health tips', 'Sleep, recovery and stress advice', 'Give me health tips for this week']];
    openSheet(`<div class="tools3"><button data-act="pick">${ic('camera', 22)}Camera</button><button data-act="pick">${ic('image', 22)}Photo</button><button data-act="pick">${ic('file', 22)}File</button></div>
      <p class="section-label" style="margin-top:20px">Ask Aura to…</p>
      ${rows.map(r => `<button class="ask-row" data-act="ask" data-q="${esc(r[3])}"><span class="ic-tile">${ic(r[0], 20)}</span><span class="grow"><span style="display:block;font-weight:500">${r[1]}</span><span class="small" style="display:block;margin-top:2px">${r[2]}</span></span></button>`).join('')}`,
      { pick: () => { closeSheet(); setTimeout(pick, 250); }, ask: (b) => { closeSheet(); setTimeout(() => send(b.dataset.q), 250); } });
  }

  function openShare(chat, m) {
    const dur = m.dur || 30; let playing = false, t = null, pos = 0;
    const sh = openSheet(`<div class="row-between"><span style="width:36px"></span><b style="font-weight:500">Share voice note</b><button class="icon-btn sm" data-act="closeSheet" aria-label="Close">${ic('x', 16)}</button></div>
      <h2 class="h-md center mt20">${esc(chat.title)}</h2>
      <p class="small center mt8">Recorded today · ${mmss(dur)}</p>
      <div class="player mt24"><div class="track"><div class="wave" id="pw">${waveBars(34, 0, 5)}</div><span class="head" id="hd"></span></div><button class="icon-btn dark" style="width:52px;height:52px" data-act="play" id="pb" aria-label="Play">${ic('play', 18)}</button></div>
      <button class="btn-dark mt20" data-act="share">Share ${ic('share', 18)}</button>
      <button class="btn-light mt12" data-act="copyT">Copy transcript</button>`, {
      play() {
        playing = !playing; $('#pb', sh).innerHTML = ic(playing ? 'pause' : 'play', 18);
        if (playing) {
          if ('speechSynthesis' in window && m.text) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(m.text); u.rate = 1.02; speechSynthesis.speak(u); }
          t = setInterval(() => { pos = Math.min(1, pos + 0.01); paint(); if (pos >= 1) { pos = 0; playing = false; clearInterval(t); $('#pb', sh).innerHTML = ic('play', 18); } }, dur * 10);
        } else { clearInterval(t); window.speechSynthesis && speechSynthesis.cancel(); }
      },
      share() { const text = m.text || chat.title; if (navigator.share) navigator.share({ title: chat.title, text }).catch(() => { }); else navigator.clipboard?.writeText(text).then(() => toast('Link copied'), () => toast('Link copied')); },
      copyT() { navigator.clipboard?.writeText(m.text || '').then(() => toast('Transcript copied'), () => toast('Transcript copied')); }
    }, () => { clearInterval(t); window.speechSynthesis && speechSynthesis.cancel(); });
    const paint = () => { const bars = $$('#pw i', sh); const hot = Math.round(bars.length * pos); bars.forEach((b, i) => b.classList.toggle('hot', i < hot)); const tr = $('.track', sh); $('#hd', sh).style.left = (18 + (tr.clientWidth - 36) * pos) + 'px'; };
  }

  /* ---------------- Voice ---------------- */
  const DEMO_PHRASE = 'hey Aura, I need a quick favour. Please give me 3 high-protein recipes for after leg day';
  routes.voice = {
    html: () => `<div id="vroot" style="flex:1;display:flex;flex-direction:column;position:relative"></div>`,
    mount(el) {
      const root = $('#vroot', el);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      let mode = 'idle', secs = 0, timer = null, waveT = null, rec = null, simT = null;
      let finalT = '', interim = '';
      const idle = () => {
        root.innerHTML = `<header class="nav"><button class="icon-btn" data-back="chats" aria-label="Close">${ic('x', 20)}</button><h1 class="nav-title">Aura</h1><div class="nav-r"><button class="icon-btn dark" data-go="chat/new" aria-label="Type instead">${ic('plus', 20)}</button></div></header>
        <div class="voice-idle"><div class="dots-bg" style="inset:0 0 auto;height:360px"></div>
          <div class="orb orb-xl orb-pulse" style="width:120px;height:120px"></div>
          <h1 class="h-md" style="margin-top:70px">Say anything to<br>Aura trainer</h1>
          <p class="small mt12">Ask about workouts, meals or recovery</p>
          <div style="margin-top:auto;display:grid;justify-items:center;gap:16px;padding-bottom:calc(var(--sab) + 26px)">
            <span class="rec-hint">Tap the button to start recording</span>
            <span class="small" style="font-variant-numeric:tabular-nums">00:00</span>
            <button class="mic-big" data-act="start" aria-label="Start recording">${ic('mic', 30)}</button>
          </div></div>`;
      };
      const live = () => {
        root.innerHTML = `<div class="row" style="padding:8px 16px 0"><button class="icon-btn" data-act="cancel" aria-label="Cancel">${ic('x', 20)}</button><span class="vr-pill" style="margin:0 auto 0 12px"><i></i>Voice recognition</span></div>
        <div class="transcript" id="tr"></div>
        <div class="live-wave" id="lw">${'<i></i>'.repeat(48)}</div>
        <p class="small center" id="tt" style="font-variant-numeric:tabular-nums">00:00</p>
        <div class="controls" style="padding:18px 0 calc(var(--sab) + 18px);gap:40px">
          <div class="ctrl"><button class="icon-btn" data-act="cancel" aria-label="Cancel">${ic('x', 20)}</button>Cancel</div>
          <div class="ctrl main"><button class="icon-btn" data-act="stop" id="sb" aria-label="Stop">${ic('stop', 24)}</button><span id="sl">Stop</span></div>
          <div class="ctrl"><button class="icon-btn" data-act="send" aria-label="Send">${ic('check', 20)}</button>Send</div>
        </div>`;
        paintT();
      };
      const paintT = () => {
        const tr = $('#tr', root); if (!tr) return;
        const text = (finalT + ' ' + interim).trim();
        if (!text) { tr.innerHTML = `<span class="ph">${mode === 'listening' ? 'Listening…' : 'Tap the mic to speak again'}</span><span class="caret"></span>`; return; }
        const words = text.split(/\s+/); const cut = Math.max(0, words.length - 9);
        tr.innerHTML = `<span class="old">${esc(words.slice(0, cut).join(' '))}</span> ${esc(words.slice(cut).join(' '))}${mode === 'listening' ? '<span class="caret"></span>' : ''}`;
        tr.scrollTop = tr.scrollHeight;
      };
      const animWave = () => {
        clearInterval(waveT);
        waveT = setInterval(() => {
          const bars = $$('#lw i', root); const n = bars.length;
          bars.forEach((b, i) => { const env = Math.sin((i / n) * Math.PI); const on = mode === 'listening'; const h = on ? 6 + Math.random() * 46 * env : 6; b.style.height = h + 'px'; b.classList.toggle('hot', on && h > 18); });
        }, 110);
      };
      const simulate = () => {
        const words = DEMO_PHRASE.split(' '); let i = finalT ? words.length : 0;
        clearInterval(simT);
        simT = setInterval(() => { if (mode !== 'listening') return; if (i >= words.length) { clearInterval(simT); return; } finalT = words.slice(0, ++i).join(' '); paintT(); }, 260);
      };
      const startRec = () => {
        if (SR) {
          try {
            rec = new SR(); rec.lang = 'en-GB'; rec.continuous = true; rec.interimResults = true;
            rec.onresult = (e) => { let f = '', it = ''; for (let i = 0; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) f += r[0].transcript + ' '; else it += r[0].transcript; } finalT = f.trim(); interim = it; paintT(); };
            rec.onerror = (e) => { rec = null; if (mode === 'listening' && !finalT) { toast(e.error === 'not-allowed' ? 'Mic blocked. Showing a demo instead.' : 'Showing a demo transcript'); simulate(); } };
            rec.onend = () => { if (mode === 'listening' && rec) { try { rec.start(); } catch (err) { } } };
            rec.start(); return;
          } catch (err) { rec = null; }
        }
        simulate();
      };
      const stopRec = () => { if (rec) { const r = rec; rec = null; try { r.stop(); } catch (e) { } } clearInterval(simT); };
      const begin = () => {
        mode = 'listening'; live(); animWave(); startRec();
        clearInterval(timer); timer = setInterval(() => { secs++; const tt = $('#tt', root); if (tt) tt.textContent = mmss(secs); if (secs >= 90) cur.actions.stop(); }, 1000);
      };
      cur.actions = {
        start: begin,
        stop() {
          if (mode === 'listening') { mode = 'paused'; stopRec(); clearInterval(timer); interim = ''; $('#sb', root).innerHTML = ic('mic', 24); $('#sl', root).textContent = 'Resume'; paintT(); }
          else { mode = 'listening'; $('#sb', root).innerHTML = ic('stop', 24); $('#sl', root).textContent = 'Stop'; startRec(); timer = setInterval(() => { secs++; const tt = $('#tt', root); if (tt) tt.textContent = mmss(secs); }, 1000); paintT(); }
        },
        cancel() { stopRec(); back('chats'); },
        send() {
          const text = (finalT + ' ' + interim).trim();
          if (!text) { toast('Say something first'); return; }
          stopRec(); mode = 'done';
          const words = text.replace(/^(hey|hi|ok)\s+aura[,.]?\s*/i, '').split(/\s+/);
          const title = words.slice(0, 5).join(' ').replace(/[^\w\s'-]/g, '');
          const chat = { id: 'v' + Date.now().toString(36), title: title ? title[0].toUpperCase() + title.slice(1) : 'Voice note', when: 'today', time: new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }), messages: [{ role: 'voice', dur: Math.max(secs, 3), text }] };
          state.chats.unshift(chat); save();
          go('chat/' + chat.id, true);
        }
      };
      idle();
      return () => { mode = 'done'; stopRec(); clearInterval(timer); clearInterval(waveT); clearInterval(simT); };
    }
  };

  /* ======================================================
     PROGRESS & NUTRITION
     ====================================================== */
  let pRange = 'Week';
  routes.progress = {
    tabs: true,
    html: () => `<div class="page-head"><h1 class="title">Progress</h1><button class="icon-btn" data-go="nutrition" aria-label="Nutrition">${ic('apple', 20)}</button></div>
    <div class="scroll" style="padding-top:12px">
      <div class="seg" id="rg">${['Week', 'Month', 'Year'].map(r => `<button class="${pRange === r ? 'on' : ''}" data-act="range" data-v="${r}">${r}</button>`).join('')}</div>
      <div id="pbody"></div>
    </div>
    ${tabbar('progress')}`,
    actions: {
      range(b) { pRange = b.dataset.v; $$('#rg button').forEach(x => x.classList.toggle('on', x.dataset.v === pRange)); paintP(); },
      bar(b) { $$('.chart .col').forEach(c => { c.classList.remove('sel'); const t = $('.tip', c); t && t.remove(); }); b.classList.add('sel'); b.insertAdjacentHTML('afterbegin', `<span class="tip">${b.dataset.v} min</span>`); }
    },
    mount() { paintP(); }
  };
  function paintP() {
    const d = D.progress[pRange], max = Math.max(...d.vals), total = d.vals.reduce((a, b) => a + b, 0);
    const hi = d.vals.indexOf(max), s = d.stats;
    const pb = $('#pbody'); pb.classList.add('stagger'); pb.innerHTML = `<div class="card pad20 mt12">
        <div class="row-between"><p class="small">Active minutes</p><span class="delta">${d.delta}</span></div>
        <p style="font-size:26px;letter-spacing:-.02em;margin-top:4px" data-count="${total}" data-suffix=" min">${fmt(total)} min</p>
        <div class="chart">${d.vals.map((v, i) => `<button class="col" data-act="bar" data-v="${v}" aria-label="${d.labels[i]}: ${v} minutes"><span class="b ${v ? '' : 'zero'} ${i === hi ? 'hi' : ''}" style="height:${v ? Math.max(12, v / max * 100) : 12}%;animation-delay:${i * 40}ms"></span><span class="l">${d.labels[i]}</span></button>`).join('')}</div>
      </div>
      <div class="grid2 mt12">
        <div class="card stat"><span class="k">${ic('chart', 15)}Weight</span><span class="v">${s.weight[0]}</span><span class="d good">${s.weight[1]}</span></div>
        <div class="card stat"><span class="k">${ic('flame', 15)}Streak</span><span class="v">${s.streak[0]}</span><span class="d">${s.streak[1]}</span></div>
        <div class="card stat"><span class="k">${ic('moon', 15)}Avg. sleep</span><span class="v">${s.sleep[0]}</span><span class="d good">${s.sleep[1]}</span></div>
        <div class="card stat"><span class="k">${ic('dumbbell', 15)}Workouts</span><span class="v">${s.workouts[0]}</span><span class="d">${s.workouts[1]}</span></div>
      </div>
      <button class="card-dark insight mt12" data-go="chat/new/${encodeURIComponent('Review my progress this month')}" style="width:100%;text-align:left">${orb(34)}<span>You're lifting 20% more on squats than last month. Add a rest day on Saturday.</span></button>
      <button class="card row mt12" data-go="nutrition" style="width:100%;padding:14px 16px;text-align:left"><span class="ic-tile haze" style="width:40px;height:40px;border-radius:13px">${ic('apple', 20)}</span><span class="grow"><span style="display:block;font-weight:500">Nutrition</span><span class="small" style="display:block;margin-top:2px">1,240 kcal left today</span></span>${ic('chevR', 18)}</button>`;

  }

  let nDay = 0, nCentre = null;
  routes.nutrition = {
    footer: true,
    html: () => `${nav('Nutrition', backBtn('progress'), `<button class="icon-btn" data-act="today" aria-label="Jump to today">${ic('calendar', 20)}</button>`)}
    <div class="scroll" style="padding-top:4px">
      ${dateSlider('days', 0)}
      <div id="nbody"></div>
    </div>
    <div class="footer" style="padding-top:8px"><form id="ask" class="ask" style="padding-right:6px">${orb(34)}<input class="grow" id="nq" placeholder="Suggest a 600 kcal dinner…" style="height:100%;font-size:15px"><button class="icon-btn dark sm" aria-label="Ask Aura">${ic('sparkle', 16)}</button></form></div>`,
    actions: {
      day(b) { nDay = Number(b.dataset.o); selectDay(document, 'days', nDay); nCentre(nDay, true); paintN(); },
      today() { nDay = 0; selectDay(document, 'days', 0); nCentre(0, true); paintN(); }
    },
    mount(el) {
      nDay = 0; nCentre = wireSlider(el, 'days', 0); paintN();
      $('#ask', el).addEventListener('submit', e => { e.preventDefault(); const q = $('#nq', el).value.trim() || 'Suggest a 600 kcal dinner'; go('chat/new/' + encodeURIComponent(q)); });
    }
  };
  function paintN() {
    // Past days get a stable pseudo-random intake; today is part-way; future days are empty.
    const future = nDay > 0, past = nDay < 0;
    const r = past ? ((Math.sin(nDay * 12.9898) * 43758.5453) % 1 + 1) % 1 : 0;
    const f = future ? 0 : past ? 1.25 + r * 0.35 : 1;
    const eaten = Math.round(1160 * f);
    const left = 2400 - eaten;
    const mac = [['Protein', Math.round(98 * f), 140, '#EE5FAE'], ['Carbs', Math.round(160 * f), 220, '#1C1C1F'], ['Fat', Math.round(42 * f), 70, '#F7A21B']];
    const meals = future ? [] : D.meals;
    $('#nbody').innerHTML = `<div class="card activity mt16">
        <div class="ring-wrap" style="width:118px;height:118px">${ring(118, 11, eaten / 2400, '#EE5FAE', 'rgba(24,24,27,.07)')}<div class="ring-in"><div style="font-size:22px;font-weight:500;letter-spacing:-.02em" data-count="${Math.max(0, left)}">${fmt(Math.max(0, left))}</div><div class="tiny">kcal left</div></div></div>
        <div class="grow" style="display:grid;gap:12px">${mac.map(m => `<div class="metric"><div class="row-between"><span style="font-weight:500;font-size:13px">${m[0]}</span><span class="tiny">${Math.min(m[1], m[2])} / ${m[2]} g</span></div><div class="bar"><i style="width:${clamp(m[1] / m[2] * 100, 0, 100)}%;background:${m[3]}"></i></div></div>`).join('')}</div>
      </div>
      <div class="row-between mt24"><h2 style="font-weight:500;font-size:18px">Meals</h2><span class="small">${fmt(future ? 0 : eaten)} kcal</span></div>
      <div class="card list mt12 stagger">
        ${meals.map(m => `<div class="meal"><span class="ic-tile">${ic(m.slot === 'Snack' ? 'drop' : 'apple', 20)}</span><span class="grow"><span class="tiny" style="display:block">${m.slot}</span><span style="display:block;font-weight:500;margin-top:2px">${m.name}</span></span><span class="small">${m.kcal} kcal</span></div>`).join('')}
        <button class="meal" data-go="chat/new/${encodeURIComponent('Suggest a 600 kcal dinner that fits my macros')}"><span class="ic-tile add">${ic('plus', 20)}</span><span class="grow"><span class="tiny" style="display:block">${future ? 'Plan ahead' : past ? 'Add a meal' : 'Dinner'}</span><span style="display:block;font-weight:500;margin-top:2px;color:var(--t2)">Add or ask Aura for an idea</span></span></button>
      </div>`;
  }

  /* ======================================================
     PROFILE & SETTINGS
     ====================================================== */
  const GOAL_LABEL = { lose: 'Weight loss', muscle: 'Build muscle', endure: 'Endurance' };
  routes.profile = {
    tabs: true,
    html: () => {
      const anyOn = ['remind', 'streak', 'checkin', 'insights', 'meals', 'water'].some(k => state.toggles[k]);
      const row = (icon, label, val, go, cls = '') => `<button class="lrow ${cls}" ${go}><span class="ic-tile">${ic(icon, 19)}</span><span class="grow" style="font-weight:500">${label}</span>${val ? `<span class="val">${val}</span>` : ''}<span class="chev">${ic('chevR', 18)}</span></button>`;
      return `<div class="page-head"><h1 class="title">Profile</h1><button class="icon-btn" data-go="units" aria-label="Settings">${ic('settings', 20)}</button></div>
      <div class="scroll" style="padding-top:8px">
        <button data-go="edit-profile" style="display:block;width:100%" aria-label="Edit profile"><span class="big-avatar">${initials()}</span>
          <span style="display:block;font-size:20px;margin-top:14px;letter-spacing:-.01em">${esc(state.user.name)}</span>
          <span class="small" style="display:block;margin-top:2px">${esc(state.user.email)}</span></button>
        <div class="card stats3 mt20"><div><b data-count="${state.stats.workouts}">${state.stats.workouts}</b><small>Workouts</small></div><div><b data-count="${state.stats.streak}">${state.stats.streak}</b><small>Day streak</small></div><div><b data-count="${state.stats.hours}" data-suffix="h">${state.stats.hours}h</b><small>Active</small></div></div>
        ${state.pro ? `<div class="card-dark pro-card mt12"><span class="star">${ic('star', 16)}</span><span class="grow"><span style="display:block;font-weight:500">You're on Aura PRO</span><span class="small" style="display:block;color:rgba(255,255,255,.55);margin-top:2px">Free trial · 7 days left</span></span></div>`
          : `<button class="card-dark pro-card mt12" data-go="pro"><span class="star">${ic('star', 16)}</span><span class="grow"><span style="display:block;font-weight:500">Upgrade to Aura PRO</span><span class="small" style="display:block;color:rgba(255,255,255,.55);margin-top:2px">Unlimited voice coaching</span></span><span class="pill light sm">Upgrade</span></button>`}
        <div class="card list mt12">
          ${row('heart', 'Goals', GOAL_LABEL[state.goalMain], 'data-go="goals"')}
          ${row('bell', 'Notifications', anyOn ? 'On' : 'Off', 'data-go="notif-settings"')}
          ${row('chart', 'Units', state.units.system, 'data-go="units"')}
          ${row('shield', 'Privacy & data', '', 'data-go="privacy"')}
          ${row('logout', 'Sign out', '', 'data-act="signout"', 'danger')}
        </div>
      </div>
      ${tabbar('profile')}`;
    },
    actions: {
      signout() {
        openSheet(`<div class="confirm"><div class="ic-tile">${ic('logout', 26)}</div><h2 class="h-md mt20">Sign out of Aura?</h2>
          <p class="sub mt8">Your workouts and chats are saved. You'll need to sign in again to keep syncing.</p>
          <button class="btn-danger mt24" data-act="out">Sign out</button><button class="btn-light mt12" data-act="closeSheet" style="background:#fff">Cancel</button></div>`,
          { out: () => { state.authed = false; save(); closeSheet(true); stack = []; go('welcome', true); } });
      }
    }
  };

  routes.goals = {
    footer: true,
    html: () => {
      const opt = (k, icon, label) => `<button class="goal-opt ${state.goalMain === k ? 'on' : ''}" data-act="main" data-v="${k}"><span class="ic-tile">${ic(icon, 18)}</span><span class="grow">${label}</span><span class="radio ${state.goalMain === k ? 'on' : ''}"></span></button>`;
      const step = (k, label, by) => `<div class="trow"><span class="grow" style="font-weight:500">${label}</span><div class="stepper"><button class="minus" data-act="step" data-k="${k}" data-by="${-by}" aria-label="Decrease">${ic('minus', 16)}</button><b id="v-${k}">${fmt(state.targets[k])}</b><button class="plus" data-act="step" data-k="${k}" data-by="${by}" aria-label="Increase">${ic('plus', 16)}</button></div></div>`;
      const u = state.user, pct = clamp((u.start - u.weight) / (u.start - u.goal), 0, 1);
      return `${nav('Goals', backBtn('profile'))}
      <div class="scroll">
        <p class="section-label" style="margin-top:6px">Main goal</p>
        <div class="card" style="padding:6px" id="mg">${opt('lose', 'flame', 'Lose weight')}${opt('muscle', 'dumbbell', 'Build muscle')}${opt('endure', 'heart', 'Improve endurance')}</div>
        <p class="section-label">Weekly targets</p>
        <div class="card list">${step('workouts', 'Workouts per week', 1)}${step('minutes', 'Active minutes', 10)}${step('steps', 'Daily steps', 500)}</div>
        <div class="card pad mt12">
          <div class="row-between"><div><p class="small">Target weight</p><p style="font-size:20px;font-weight:500;margin-top:4px" id="tw">${u.goal} kg</p></div>
          <div class="stepper"><button class="minus" data-act="tw" data-by="-0.5" aria-label="Lower target">${ic('minus', 16)}</button><button class="plus" data-act="tw" data-by="0.5" aria-label="Raise target">${ic('plus', 16)}</button></div></div>
          <div class="bar mt12" style="height:7px"><i id="twb" style="width:${pct * 100}%;background:var(--pink)"></i></div>
          <div class="row-between mt8"><span class="tiny">Start ${u.start} kg</span><span class="tiny" id="twl">Now ${u.weight} kg · ${(u.weight - u.goal).toFixed(1)} kg to go</span></div>
        </div>
      </div>
      <div class="footer"><button class="btn-dark" data-act="saveGoals">Save goals</button></div>`;
    },
    actions: {
      main(b) { state.goalMain = b.dataset.v; $$('#mg .goal-opt').forEach(o => { const on = o.dataset.v === state.goalMain; o.classList.toggle('on', on); $('.radio', o).classList.toggle('on', on); }); },
      step(b) { const k = b.dataset.k, lim = { workouts: [1, 7], minutes: [30, 600], steps: [2000, 20000] }[k]; state.targets[k] = clamp(state.targets[k] + Number(b.dataset.by), lim[0], lim[1]); $('#v-' + k).textContent = fmt(state.targets[k]); },
      tw(b) { const u = state.user; u.goal = clamp(Math.round((u.goal + Number(b.dataset.by)) * 10) / 10, 45, u.start - 0.5); $('#tw').textContent = u.goal + ' kg'; $('#twl').textContent = `Now ${u.weight} kg · ${Math.max(0, u.weight - u.goal).toFixed(1)} kg to go`; $('#twb').style.width = clamp((u.start - u.weight) / (u.start - u.goal), 0, 1) * 100 + '%'; },
      saveGoals() { state.today.stepsGoal = state.targets.steps; save(); toast('Goals saved'); back('profile'); }
    }
  };

  routes['notif-settings'] = {
    html: () => {
      const r = (k, t, s) => `<div class="trow"><div class="grow"><p class="t">${t}</p>${s ? `<p class="s">${s}</p>` : ''}</div>${toggle(k, t)}</div>`;
      return `${nav('Notifications', backBtn('profile'))}
      <div class="scroll">
        <p class="section-label" style="margin-top:6px">Workouts</p>
        <div class="card list">${r('remind', 'Workout reminders', 'Daily at 7:00 PM')}${r('streak', 'Streak alerts', `Don't lose your ${state.stats.streak}-day streak`)}</div>
        <p class="section-label">Aura coach</p>
        <div class="card list">${r('checkin', 'Daily check-in', 'A quick morning question from Aura')}${r('insights', 'Weekly insights', 'Your progress summary every Sunday')}</div>
        <p class="section-label">Nutrition</p>
        <div class="card list">${r('meals', 'Meal logging', '')}${r('water', 'Water reminders', 'Every 2 hours, 9 AM – 8 PM')}</div>
        <p class="section-label">Schedule</p>
        <button class="card lrow" data-act="quiet" style="padding:10px 16px"><span class="ic-tile">${ic('moon', 19)}</span><span class="grow" style="font-weight:500">Quiet hours</span><span class="val" id="qh">${state.quiet || '22:00 – 07:00'}</span><span class="chev">${ic('chevR', 18)}</span></button>
      </div>`;
    },
    actions: {
      quiet() { const opts = ['22:00 – 07:00', '23:00 – 07:00', '21:00 – 06:00', 'Off']; state.quiet = opts[(opts.indexOf(state.quiet || opts[0]) + 1) % opts.length]; save(); $('#qh').textContent = state.quiet; }
    }
  };

  const UNIT_OPTS = { weight: ['kg', 'lb'], height: ['cm', 'ft'], distance: ['km', 'mi'], energy: ['kcal', 'kJ'], week: ['Monday', 'Sunday'] };
  routes.units = {
    html: () => {
      const u = state.units;
      const row = (k, icon, label) => `<button class="lrow" data-act="cycle" data-k="${k}"><span class="ic-tile">${ic(icon, 19)}</span><span class="grow" style="font-weight:500">${label}</span><span class="val" id="u-${k}">${u[k]}</span><span class="chev">${ic('chevR', 18)}</span></button>`;
      return `${nav('Units & preferences', backBtn('profile'))}
      <div class="scroll">
        <p class="section-label" style="margin-top:6px">Measurement system</p>
        <div class="seg" id="sys">${['Metric', 'Imperial'].map(s => `<button class="${u.system === s ? 'on' : ''}" data-act="sys" data-v="${s}">${s}</button>`).join('')}</div>
        <p class="section-label">Units</p>
        <div class="card list">${row('weight', 'chart', 'Weight')}${row('height', 'ruler', 'Height')}${row('distance', 'steps', 'Distance')}${row('energy', 'flame', 'Energy')}</div>
        <p class="section-label">General</p>
        <div class="card list">${row('week', 'calendar', 'Week starts on')}<button class="lrow" data-act="soon" data-msg="More languages coming soon"><span class="ic-tile">${ic('globe', 19)}</span><span class="grow" style="font-weight:500">Language</span><span class="val">English</span><span class="chev">${ic('chevR', 18)}</span></button></div>
        <p class="section-label">Appearance</p>
        <div class="seg" id="apr">${['Light', 'Dark', 'Auto'].map(s => `<button class="${u.appearance === s ? 'on' : ''}" data-act="appear" data-v="${s}">${s}</button>`).join('')}</div>
      </div>`;
    },
    actions: {
      sys(b) {
        const s = b.dataset.v, m = s === 'Metric'; Object.assign(state.units, { system: s, weight: m ? 'kg' : 'lb', height: m ? 'cm' : 'ft', distance: m ? 'km' : 'mi' }); save();
        $$('#sys button').forEach(x => x.classList.toggle('on', x.dataset.v === s)); ['weight', 'height', 'distance'].forEach(k => $('#u-' + k).textContent = state.units[k]);
      },
      cycle(b) { const k = b.dataset.k, o = UNIT_OPTS[k]; state.units[k] = o[(o.indexOf(state.units[k]) + 1) % o.length]; save(); $('#u-' + k).textContent = state.units[k]; },
      appear(b) { state.units.appearance = b.dataset.v; save(); $$('#apr button').forEach(x => x.classList.toggle('on', x.dataset.v === b.dataset.v)); if (b.dataset.v !== 'Light') toast('Dark theme is coming soon. Saved your choice.'); }
    }
  };

  routes.privacy = {
    html: () => {
      const r = (k, t, s) => `<div class="trow"><div class="grow"><p class="t">${t}</p>${s ? `<p class="s">${s}</p>` : ''}</div>${toggle(k, t)}</div>`;
      const a = (act, icon, label, cls = '') => `<button class="lrow ${cls}" data-act="${act}"><span class="ic-tile">${ic(icon, 19)}</span><span class="grow" style="font-weight:500">${label}</span><span class="chev">${ic('chevR', 18)}</span></button>`;
      return `${nav('Privacy & data', backBtn('profile'))}
      <div class="scroll">
        <div class="card-haze privacy-hero mt4"><span class="ic-tile" style="background:#fff">${ic('shield', 22)}</span><div><p style="font-weight:500">Your data stays yours</p><p class="small mt4" style="color:var(--t1);opacity:.65">Aura never sells your data. Choose what you share below.</p></div></div>
        <p class="section-label">Sharing</p>
        <div class="card list">${r('health', 'Sync with Apple Health', 'Workouts, steps and sleep')}${r('coach', 'Personalised coaching', 'Let Aura learn from your history')}${r('voice', 'Save voice recordings', 'Deleted after 30 days if off')}${r('analytics', 'Usage analytics', '')}</div>
        <p class="section-label">Your data</p>
        <div class="card list">${a('download', 'download', 'Download my data')}${a('clearChats', 'trash', 'Delete chat history', 'danger')}${a('deleteAcc', 'trash', 'Delete account', 'danger')}</div>
      </div>`;
    },
    actions: {
      download() {
        const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), profile: state.user, goals: state.targets, chats: state.chats }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'aura-my-data.json'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Your data is downloading');
      },
      clearChats() {
        openSheet(`<div class="confirm"><div class="ic-tile">${ic('trash', 26)}</div><h2 class="h-md mt20">Delete chat history?</h2><p class="sub mt8">All ${state.chats.length} conversations with Aura will be removed. This can't be undone.</p>
          <button class="btn-danger mt24" data-act="yes">Delete history</button><button class="btn-light mt12" data-act="closeSheet" style="background:#fff">Cancel</button></div>`,
          { yes: () => { state.chats = []; save(); closeSheet(); toast('Chat history deleted'); } });
      },
      deleteAcc() {
        openSheet(`<div class="confirm"><div class="ic-tile">${ic('trash', 26)}</div><h2 class="h-md mt20">Delete your account?</h2><p class="sub mt8">This removes your profile, plans and chats from this device and resets the demo.</p>
          <button class="btn-danger mt24" data-act="yes">Delete account</button><button class="btn-light mt12" data-act="closeSheet" style="background:#fff">Cancel</button></div>`,
          { yes: () => { localStorage.removeItem(KEY); state = load(); closeSheet(true); stack = []; go('welcome', true); toast('Account deleted'); } });
      }
    }
  };

  let inboxCat = 'All';
  routes.inbox = {
    html: () => `${nav('Notifications', backBtn('home'), `<button class="icon-btn" data-act="readAll" aria-label="Mark all as read">${ic('check', 20)}</button>`)}
    <div class="scroll">
      <div class="chips scrollx" id="ic">${['All', 'Aura', 'Workouts', 'Nutrition'].map(c => `<button class="chip ${inboxCat === c ? 'on' : ''}" data-act="cat" data-v="${c}">${inboxCat === c ? ic('check', 15) : ''}${c}</button>`).join('')}</div>
      <div id="nl"></div>
    </div>`,
    actions: {
      cat(b) { inboxCat = b.dataset.v; $$('#ic .chip').forEach(c => { const on = c.dataset.v === inboxCat; c.classList.toggle('on', on); c.innerHTML = (on ? ic('check', 15) : '') + c.dataset.v; }); paintInbox(); },
      readAll() { state.read = D.inbox.map(n => n.id); save(); paintInbox(); toast('All caught up'); },
      open(b) { const n = D.inbox.find(x => x.id === Number(b.dataset.id)); if (!state.read.includes(n.id)) { state.read.push(n.id); save(); } go(n.go); }
    },
    mount() { paintInbox(); }
  };
  function paintInbox() {
    const list = D.inbox.filter(n => inboxCat === 'All' || n.cat === inboxCat);
    const row = n => { const un = !state.read.includes(n.id); return `<button class="nrow ${un ? 'unread' : ''}" data-act="open" data-id="${n.id}"><span class="ic-tile ${n.pink ? 'pinkbg' : ''}">${n.icon === 'orb' ? orb(30) : ic(n.icon, 20)}</span><span class="grow"><span class="row-between"><span class="t">${n.title}</span><span class="time">${n.time}${un ? '<i class="unread-dot"></i>' : ''}</span></span><span class="p" style="display:block">${n.text}</span></span></button>`; };
    const grp = (l, a) => a.length ? `<p class="section-label">${l}</p><div class="card stagger" style="padding:6px">${a.map(row).join('')}</div>` : '';
    $('#nl').innerHTML = (grp('Today', list.filter(n => n.day === 'today')) + grp('Yesterday', list.filter(n => n.day !== 'today'))) || '<p class="empty">Nothing here yet.</p>';
  }

  let plan = 'year';
  routes.pro = {
    footer: true,
    html: () => `<div class="row" style="justify-content:flex-end;padding:8px 16px 0"><button class="icon-btn" data-back="profile" aria-label="Close">${ic('x', 20)}</button></div>
    <div class="scroll center" style="padding-top:0">
      <div style="position:relative;display:inline-block"><div class="orb orb-lg orb-pulse" style="width:96px;height:96px"></div><span class="pro-star">${ic('star', 16)}</span></div>
      <h1 class="h-lg mt16">Aura PRO</h1>
      <p class="sub mt8">Your personal coach, without limits.</p>
      <ul class="feat" style="text-align:left;padding:0 8px">${['Unlimited voice coaching with Aura', 'Custom AI workout & meal plans', 'Advanced progress insights', 'Sync with Apple Health & wearables'].map(f => `<li><span>${ic('check', 12)}</span>${f}</li>`).join('')}</ul>
      <div style="display:grid;gap:10px;margin-top:24px;text-align:left" id="plans">
        <button class="plan ${plan === 'year' ? 'on' : ''}" data-act="plan" data-v="year"><span class="radio ${plan === 'year' ? 'on' : ''}"></span><span class="grow"><span style="font-weight:500">Yearly</span><span class="save">Save 50%</span><span class="small" style="display:block;margin-top:3px">$5.00 / month, billed yearly</span></span><b style="font-weight:500">$59.99</b></button>
        <button class="plan ${plan === 'month' ? 'on' : ''}" data-act="plan" data-v="month"><span class="radio ${plan === 'month' ? 'on' : ''}"></span><span class="grow"><span style="font-weight:500">Monthly</span><span class="small" style="display:block;margin-top:3px">Billed every month</span></span><b style="font-weight:500">$9.99</b></button>
      </div>
    </div>
    <div class="footer"><button class="btn-dark" data-act="trial">Start 7-day free trial</button>
      <p class="tiny center mt12" id="fine">Free for 7 days, then ${plan === 'year' ? '$59.99/year' : '$9.99/month'}. Cancel anytime. Demo only, no payment.</p>
      <p class="tiny center mt8"><a class="strong" data-act="soon" data-msg="No purchases to restore">Restore purchase</a> &nbsp; <a class="strong" data-act="soon" data-msg="Terms open on the live app">Terms</a> &nbsp; <a class="strong" data-act="soon" data-msg="Privacy policy opens on the live app">Privacy</a></p></div>`,
    actions: {
      plan(b) { plan = b.dataset.v; $$('#plans .plan').forEach(p => { const on = p.dataset.v === plan; p.classList.toggle('on', on); $('.radio', p).classList.toggle('on', on); }); $('#fine').textContent = `Free for 7 days, then ${plan === 'year' ? '$59.99/year' : '$9.99/month'}. Cancel anytime. Demo only, no payment.`; },
      trial() { state.pro = true; save(); back('profile'); setTimeout(() => toast('Welcome to Aura PRO'), 350); }
    }
  };

  routes['edit-profile'] = {
    html: () => {
      const u = state.user;
      const tile = (k, icon, label, unit) => `<label class="btile"><span class="top">${ic(icon, 15)}${ic('edit', 14)}</span><span class="row" style="gap:4px;align-items:baseline"><input id="e-${k}" inputmode="decimal" value="${u[k]}" aria-label="${label}"><span class="u">${unit}</span></span><span class="tiny">${label}</span></label>`;
      const det = (k, label, type = 'text') => `<label class="drow"><span class="k">${label}</span><input id="e-${k}" type="${type}" value="${esc(u[k])}"><span style="color:var(--t3)">${ic('chevR', 16)}</span></label>`;
      return `<div class="screen-top" style="background:linear-gradient(180deg,rgba(246,190,219,.7),transparent);margin-top:calc(var(--sat)*-1);padding-top:var(--sat)">
        ${nav('Edit profile', backBtn('profile'), `<button class="pill sm" data-act="save">Save</button>`)}</div>
      <div class="scroll" style="padding-top:4px">
        <div class="center"><label class="big-avatar" style="width:110px;height:110px;font-size:36px;cursor:pointer" aria-label="Change photo"><span id="av">${u.photo ? `<img src="${u.photo}" alt="" style="width:104px;height:104px;border-radius:50%;object-fit:cover">` : initials()}</span><span class="cam">${ic('camera', 16)}</span><input type="file" id="ph" accept="image/*" hidden></label>
          <p style="font-size:22px;margin-top:14px;letter-spacing:-.01em" id="nm">${esc(u.name)}</p>
          <p class="row" style="justify-content:center;gap:8px;margin-top:6px">${state.pro ? `<span class="pro-badge">${ic('star', 11)}PRO</span>` : ''}<span class="small">Member since Mar 2025</span></p></div>
        <p class="section-label">Body</p>
        <div class="tiles3">${tile('height', 'ruler', 'Height', state.units.height)}${tile('weight', 'chart', 'Weight', state.units.weight)}${tile('goal', 'target', 'Goal', state.units.weight)}</div>
        <p class="section-label">Personal details</p>
        <div class="card list">${det('name', 'Full name')}${det('email', 'Email', 'email')}${det('birthday', 'Birthday')}${det('location', 'Location')}</div>
        <p class="section-label">Gender</p>
        <div class="seg" id="gd">${['Female', 'Male', 'Other'].map(g => `<button class="${u.gender === g ? 'on' : ''}" data-act="gender" data-v="${g}">${g}</button>`).join('')}</div>
      </div>`;
    },
    actions: {
      gender(b) { $$('#gd button').forEach(x => x.classList.toggle('on', x === b)); },
      save() {
        const u = state.user, v = id => $('#e-' + id).value.trim();
        const num = (id, min, max) => { const n = parseFloat(v(id)); return isFinite(n) ? clamp(n, min, max) : u[id]; };
        if (!/^\S+@\S+\.\S+$/.test(v('email'))) { toast('Enter a valid email'); return; }
        Object.assign(u, { name: v('name') || u.name, email: v('email'), birthday: v('birthday'), location: v('location'), height: num('height', 100, 250), weight: num('weight', 30, 300), goal: num('goal', 30, 300), gender: ($('#gd .on') || {}).dataset?.v || u.gender });
        save(); toast('Profile saved'); back('profile');
      }
    },
    mount(el) {
      $('#e-name', el).addEventListener('input', e => { $('#nm', el).textContent = e.target.value || ' '; });
      $('#ph', el).addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return; const r = new FileReader();
        r.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 220; const s = Math.min(img.width, img.height); c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 220, 220); state.user.photo = c.toDataURL('image/jpeg', .85); save(); $('#av', el).innerHTML = `<img src="${state.user.photo}" alt="" style="width:104px;height:104px;border-radius:50%;object-fit:cover">`; toast('Photo updated'); }; img.src = r.result; };
        r.readAsDataURL(f);
      });
    }
  };

  /* ---------------- Shell: scale, clock, reset ---------------- */
  function fit() {
    const dev = $('#device'), phone = $('#phone');
    if (window.innerWidth <= 560) { dev.style.width = dev.style.height = ''; phone.style.removeProperty('--scale'); return; }
    const s = Math.min(1, (window.innerHeight - 48) / 844, (window.innerWidth - 48) / 390);
    phone.style.setProperty('--scale', s); dev.style.width = 390 * s + 'px'; dev.style.height = 844 * s + 'px';
  }
  window.addEventListener('resize', fit); fit();
  const clock = () => { const d = new Date(); $('#clock').textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };
  clock(); setInterval(clock, 15000);
  $('#reset') && $('#reset').addEventListener('click', () => { localStorage.removeItem(KEY); state = load(); stack = []; go('welcome', true); toast('Demo restarted'); });

  render();
})();
