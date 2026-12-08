// הנגן של הפרקים: מריץ שלב אחרי שלב על הבמה, כמו סרטון (▶) או ידנית.
// קפיצה לשלב בונה את הבמה מחדש ומריץ את כל השלבים שלפניו בלי אנימציה, כך שהמצב תמיד נכון.
import { el, esc, icon, motion, sleep, Cancelled, readTime, rich } from './ui.js';
import { createStage } from './stage.js';

export function createPlayer(host, { glossary, onDone, onStep, onNextChapter, progress, onMenu, onSearch }) {
  const view = el('div', 'player');
  const stageHost = el('div', 'stage-host');
  const side = el('aside', 'narr');
  view.append(side, stageHost);
  host.append(view);
  const stage = createStage(stageHost);

  // ראש עמודת ההסבר: כל הפרקים, חיפוש ומסך מלא. כך הבמה מקבלת את כל הגובה
  const canFull = !!(document.fullscreenEnabled && view.requestFullscreen);
  const head = el('div', 'narr-head', `
    <button type="button" class="nh-btn nh-menu" aria-expanded="false">${icon.menu(15)}<span>כל הפרקים</span></button>
    <span class="nh-tools">
      <button type="button" class="nh-btn nh-icon nh-search" aria-label="חיפוש" title="חיפוש (/)">${icon.search(15)}</button>
      <button type="button" class="nh-btn nh-full"></button>
    </span>`);
  const dyn = el('div', 'narr-dyn');
  dyn.setAttribute('aria-live', 'polite');
  side.append(head, dyn);
  const fullBtn = head.querySelector('.nh-full');
  head.querySelector('.nh-menu').onclick = () => onMenu?.();
  head.querySelector('.nh-search').onclick = () => onSearch?.();
  function toggleFull() {
    if (!canFull) {
      const u = new URL(location.href);
      u.search = `?demo&theme=${document.body.dataset.theme || 'light'}`;
      window.open(u.toString(), '_blank', 'noopener');
      return;
    }
    if (document.fullscreenElement) document.exitFullscreen?.(); else view.requestFullscreen?.().catch(() => {});
  }
  fullBtn.onclick = toggleFull;
  // כשהמסך קטן והתוכן יוצא קטן מדי לקריאה, כפתור המסך המלא מציע את עצמו
  function paintFull() {
    const on = document.fullscreenElement === view;
    const small = !on && stage.scale && stage.scale < 0.74;
    const label = on ? 'יציאה ממסך מלא' : canFull ? 'מסך מלא' : 'חלון נפרד';
    fullBtn.innerHTML = `${on ? icon.shrink(15) : canFull ? icon.expand(15) : icon.newtab(15)}<span>${label}</span>`;
    fullBtn.title = `${label}${canFull ? ' (F)' : ''}`;
    fullBtn.setAttribute('aria-label', label);
    fullBtn.classList.toggle('suggest', !!small);
    view.classList.toggle('is-full', on);
  }
  const onFull = () => paintFull();
  document.addEventListener('fullscreenchange', onFull);
  stage.onScale(paintFull);
  paintFull();

  let chapter = null, scene = null, idx = 0, playing = false, tourMode = false;
  let running = false, timer = null, timerStart = 0, timerLen = 0, raf = 0, inviteResolve = null;

  // ---------- כלים שהשלבים מקבלים ----------
  const fx = {
    stage,
    wait: (ms) => sleep(ms),
    point: (n, o) => stage.point(n, o),
    click: (n, o) => stage.click(n, o),
    toast: (t, o) => stage.toast(t, o),
    playing: () => playing,
    // "נסו בעצמכם": במצב ידני מחכים ללחיצה של המשתמש. בסרטון הסמן לוחץ לבד.
    async invite(node, label = 'לחצו על המקום המסומן') {
      if (!node) return;
      if (motion.instant) return;
      if (playing || motion.reduce() && false) { await stage.click(node); return; }
      stage.hideCursor();
      stage.invite(node);
      showHint(label);
      const t = motion.token;
      await new Promise((res, rej) => {
        const done = () => { cleanup(); res(); };
        const cleanup = () => { node.removeEventListener('click', done); inviteResolve = null; stage.uninvite(); hideHint(); };
        node.addEventListener('click', done, { once: true });
        inviteResolve = done;
        const watch = setInterval(() => { if (t !== motion.token) { clearInterval(watch); cleanup(); rej(new Cancelled()); } if (!inviteResolve) clearInterval(watch); }, 120);
      });
    },
  };

  // ---------- צד ההסבר ----------
  function facts(st) {
    const rows = [['when', 'מתי', st.when], ['where', 'איפה רואים', st.where], ['todo', 'מה עושים', st.todo]].filter((r) => r[2]);
    if (!rows.length) return '';
    return `<dl class="facts">${rows.map(([k, l, v]) => `<div class="fact f-${k}"><dt>${icon[k](13)}${l}</dt><dd>${rich(v, glossary)}</dd></div>`).join('')}</dl>`;
  }
  function renderSide() {
    const st = chapter.steps[idx];
    const n = chapter.steps.length;
    dyn.innerHTML = `
      <div class="narr-top">
        <span class="narr-kicker">${esc(chapter.partTitle || '')}</span>
        <span class="narr-count" aria-label="שלב ${idx + 1} מתוך ${n}"><b>${idx + 1}</b> / ${n}</span>
      </div>
      <div class="narr-ch">${esc(chapter.title)}</div>
      <div class="narr-body" tabindex="-1">
        <h3>${rich(st.title, glossary)}</h3>
        <div class="narr-text">${rich(st.text, glossary)}</div>
        ${facts(st)}
        ${st.note ? `<div class="narr-note ${st.noteTone || ''}">${icon[st.noteTone === 'warn' ? 'warn' : 'spark'](13)}<span>${rich(st.note, glossary)}</span></div>` : ''}
        <div class="narr-hint" hidden><span class="hint-hand">${icon.hand(15)}</span><span class="hint-text"></span><button type="button" class="hint-skip">המשך בלי ללחוץ</button></div>
      </div>
      <div class="narr-ctrl">
        <div class="autobar"><i></i></div>
        <div class="ctrl-row">
          <button type="button" class="c-btn c-prev" aria-label="השלב הקודם" ${idx === 0 ? 'disabled' : ''}>${icon.prev(16)}</button>
          <button type="button" class="c-play" aria-label="${playing ? 'עצירה' : 'הפעלה'}">${playing ? icon.pause(15) : icon.play(15)}<span>${playing ? 'עצירה' : 'הפעלה'}</span></button>
          <button type="button" class="c-btn c-next" aria-label="השלב הבא">${icon.next(16)}</button>
          <button type="button" class="c-speed" aria-label="מהירות">${motion.speed === 1 ? '1×' : '1.5×'}</button>
        </div>
        <div class="dots">${chapter.steps.map((s, i) => `<button type="button" class="dot${i === idx ? ' on' : ''}${i < idx ? ' past' : ''}" aria-label="שלב ${i + 1}: ${esc(s.title.replace(/\[\[|\]\]/g, ''))}" data-i="${i}"></button>`).join('')}</div>
        <div class="demo-note">${icon.spark(11)}<span>מסך הדגמה · כל הנתונים בדויים</span></div>
      </div>`;
    side.querySelector('.c-prev').onclick = () => go(idx - 1);
    side.querySelector('.c-next').onclick = () => next(true);
    side.querySelector('.c-play').onclick = () => toggle();
    side.querySelector('.c-speed').onclick = () => { motion.speed = motion.speed === 1 ? 1.5 : 1; renderSide(); restartTimer(); };
    side.querySelectorAll('.dot').forEach((d) => (d.onclick = () => go(Number(d.dataset.i))));
    side.querySelector('.hint-skip').onclick = () => inviteResolve?.();
    side.querySelectorAll('.term').forEach((t) => t.addEventListener('click', (e) => e.stopPropagation()));
  }
  function showHint(text) {
    const h = side.querySelector('.narr-hint');
    if (!h) return;
    h.hidden = false;
    h.querySelector('.hint-text').textContent = text;
  }
  function hideHint() { const h = side.querySelector('.narr-hint'); if (h) h.hidden = true; }

  // ---------- התקדמות אוטומטית ----------
  function clearTimer() { clearTimeout(timer); cancelAnimationFrame(raf); timer = null; const b = side.querySelector('.autobar i'); if (b) b.style.width = '0'; }
  function startTimer() {
    clearTimer();
    if (!playing || running) return;
    const st = chapter.steps[idx];
    timerLen = (st.hold || readTime(st.title + ' ' + st.text + ' ' + (st.when || '') + ' ' + (st.where || '') + ' ' + (st.todo || '') + ' ' + (st.note || ''))) / motion.speed;
    timerStart = performance.now();
    const bar = side.querySelector('.autobar i');
    const tick = () => {
      const p = Math.min(1, (performance.now() - timerStart) / timerLen);
      if (bar) bar.style.width = p * 100 + '%';
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timer = setTimeout(() => next(false), timerLen);
  }
  function restartTimer() { if (playing && !running) startTimer(); }

  // ---------- הרצת שלב ----------
  async function runStep(i, { animate = true } = {}) {
    const st = chapter.steps[i];
    if (!st.run) return;
    motion.instant = !animate;
    try { await st.run(scene, fx); } catch (e) { if (!(e instanceof Cancelled)) console.error(e); else throw e; } finally { motion.instant = false; }
  }

  async function build(upto) {
    motion.token++;
    clearTimer();
    stage.clear();
    stage.canvas.classList.add('instant');
    scene = chapter.scene(stage, fx) || {};
    // השלבים הקודמים: בלי אנימציה, עד השלב שלפני
    for (let i = 0; i < upto; i++) {
      await runStep(i, { animate: false });
    }
    stage.refit();
    stage.canvas.offsetWidth;
    stage.canvas.classList.remove('instant');
  }

  async function play(i) {
    idx = i;
    renderSide();
    onStep?.(chapter, idx);
    running = true;
    const t = motion.token;
    // כל שלב מתחיל מהמצב הרגיל של הלוחות (למשל, אחרי שלב שגלל לעמודות אחרות)
    stage.layer.querySelectorAll('.mb, .og, .ogc').forEach((m) => m.__stepStart?.());
    try {
      await runStep(i, { animate: true });
    } catch (e) {
      if (e instanceof Cancelled) return;
    }
    if (t !== motion.token) return;
    running = false;
    stage.hideCursor();
    const st = chapter.steps[i];
    if (st.focus) stage.focus(st.focus(scene));
    if (i === chapter.steps.length - 1) finish();
    else startTimer();
  }

  async function go(i) {
    if (!chapter) return;
    i = Math.max(0, Math.min(chapter.steps.length - 1, i));
    running = true;
    try { await build(i); } catch (e) { if (e instanceof Cancelled) return; throw e; }
    await play(i);
  }

  function next(user) {
    if (!chapter) return;
    if (idx >= chapter.steps.length - 1) {
      if (user || tourMode) return onNextChapter?.(chapter, { auto: !user });
      return;
    }
    if (running) return go(idx + 1); // באמצע אנימציה: בונים מחדש עד השלב הבא
    clearTimer();
    motion.token++;
    stage.unfocus();
    play(idx + 1);
  }

  function finish() {
    progress?.done(chapter.id);
    onDone?.(chapter);
    const last = side.querySelector('.narr-ctrl');
    if (!last) return;
    const end = el('div', 'narr-end', `<div class="end-mark">${icon.check(16)}</div><div><b>סיימתם את הפרק</b><span>אפשר לחזור על כל שלב מהנקודות, או להמשיך.</span></div>`);
    const nextBtn = el('button', 'end-next', `<span>לפרק הבא</span>${icon.arrowLeft(14)}`);
    nextBtn.type = 'button';
    nextBtn.onclick = () => onNextChapter?.(chapter, { auto: false });
    const again = el('button', 'end-again', `${icon.replay(14)}<span>מההתחלה</span>`);
    again.type = 'button';
    again.onclick = () => go(0);
    end.append(nextBtn, again);
    last.before(end);
    if (playing && tourMode) { timer = setTimeout(() => onNextChapter?.(chapter, { auto: true }), 2600 / motion.speed); }
  }

  function toggle(v = !playing) {
    playing = v;
    view.classList.toggle('is-playing', playing);
    const b = side.querySelector('.c-play');
    if (b) { b.innerHTML = `${playing ? icon.pause(15) : icon.play(15)}<span>${playing ? 'עצירה' : 'הפעלה'}</span>`; b.setAttribute('aria-label', playing ? 'עצירה' : 'הפעלה'); }
    if (playing) {
      if (inviteResolve) inviteResolve();
      if (!running) {
        if (idx === chapter.steps.length - 1 && side.querySelector('.narr-end')) { if (tourMode) onNextChapter?.(chapter, { auto: true }); else go(0); }
        else startTimer();
      }
    } else clearTimer();
  }

  // ---------- מקלדת ----------
  function onKey(e) {
    if (!chapter || !view.isConnected) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); next(true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(idx - 1); }
    else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFull(); }
  }
  document.addEventListener('keydown', onKey);

  return {
    view,
    async open(ch, { step = 0, autoplay = false, tour = false } = {}) {
      chapter = ch;
      tourMode = tour;
      playing = autoplay;
      view.classList.toggle('is-playing', playing);
      view.dataset.chapter = ch.id;
      await go(step);
    },
    stop() { motion.token++; clearTimer(); playing = false; chapter = null; stage.clear(); },
    destroy() { this.stop(); document.removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFull); if (document.fullscreenElement === view) document.exitFullscreen?.(); view.remove(); },
    setMenuState(v) { head.querySelector('.nh-menu').setAttribute('aria-expanded', String(v)); },
    focusMenu() { head.querySelector('.nh-menu').focus(); },
    get stage() { return stage; },
    get index() { return idx; },
    get busy() { return running; },
    get playing() { return playing; },
  };
}
