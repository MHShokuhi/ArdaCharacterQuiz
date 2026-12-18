/** ArdaCharacterQuiz */
import './styles.css';

const footerLogo = new URL('./img/footer-logo.png', import.meta.url).href;
import { AXES, AXIS_IDS } from './data/axes';
import { CHARACTERS, MATCHABLE_CHARACTERS } from './data/characters';
import { QUESTIONS, LIKERT } from './data/questions';
import { FAMILIARITY_MATCH_MARGIN, findIconicCompanion, match } from './core/matching';
import type { Answer, AnswerValue, MatchOutput } from './core/types';
import { explainMatch, explainShadow, sharedReasons, topUserTraits, poleFor, axisName } from './core/explain';
import { t, interpolate, type Lang } from './i18n';
import { toFaDigits } from './i18n/numbers';
import { buildShareUrl, readAnswersFromHash } from './core/share';
import { isPlaceholderHost } from './core/site';
import { renderCardPng, downloadBlob, drawCard, ensureCardFonts, type CardLang, type CardSize } from './canvas/card';
import { html } from './security/html';

// ---------------------------------------------------------------------------
// state
// ---------------------------------------------------------------------------

type Screen = 'intro' | 'quiz' | 'review' | 'result';

const state = {
  lang: initialLang(),
  screen: 'intro' as Screen,
  step: 0,
  answers: new Map<string, AnswerValue>(),
  output: null as MatchOutput | null,
  cardLang: 'fa' as CardLang,
  incompleteWarning: false,
};
state.cardLang = state.lang;

function initialLang(): Lang {
  const fromUrl = urlLang();
  if (fromUrl) return fromUrl;
  const saved = safeGet('acq-lang');
  if (saved === 'fa' || saved === 'en') return saved;
  return 'fa';
}

function urlLang(): Lang | null {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const h = /(?:^|[#&])lang=(fa|en)/.exec(location.hash)?.[1];
    const v = (q || h || '').toLowerCase();
    if (v === 'en') return 'en';
    if (v === 'fa') return 'fa';
  } catch {
    /* ignore */
  }
  return null;
}

function safeGet(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string): void {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
}

const app = document.getElementById('content')!;
const headerHost = document.getElementById('site-header')!;
const footerHost = document.getElementById('site-footer')!;

// ---------------------------------------------------------------------------
// i18n + render
// ---------------------------------------------------------------------------

function S(): ReturnType<typeof t> {
  return t(state.lang);
}

function applyChrome(): void {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
  document.title = `${S().appTitle} - ${S().appSubtitle}`;
}

function render(): void {
  applyChrome();
  headerHost.replaceChildren(renderHeader());
  app.replaceChildren();
  if (state.screen === 'intro') app.appendChild(renderIntro());
  else if (state.screen === 'quiz') app.appendChild(renderQuiz());
  else if (state.screen === 'review') app.appendChild(renderReview());
  else app.appendChild(renderResult());
  footerHost.replaceChildren(renderFooter());
}

function renderHeader(): HTMLElement {
  const header = el('header', 'site-header');
  const brand = el('div', 'brand');
  brand.innerHTML = html`<span class="brand-mark" aria-hidden="true">✦</span
    ><span class="brand-name">${S().appTitle}</span>`;
  header.appendChild(brand);
  const langBtn = el('button', 'lang-toggle');
  langBtn.type = 'button';
  langBtn.setAttribute('aria-label', state.lang === 'fa' ? S().switchToEnglish : S().switchToFarsi);
  langBtn.textContent = state.lang === 'fa' ? S().english : S().farsi;
  langBtn.addEventListener('click', () => {
    state.lang = state.lang === 'fa' ? 'en' : 'fa';
    safeSet('acq-lang', state.lang);
    state.cardLang = state.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang', state.lang);
    history.replaceState(null, '', url.toString());
    render();
    document.querySelector<HTMLButtonElement>('.lang-toggle')?.focus();
  });
  header.appendChild(langBtn);
  return header;
}

function renderFooter(): HTMLElement {
  const footer = el('footer', 'site-footer');
  const fa = state.lang === 'fa';
  footer.innerHTML = html` <p class="footer-note">${S().matchNote}</p>
    <p class="footer-meta">
      ${S().appTitle} · ${numText(MATCHABLE_CHARACTERS.length)} ${fa ? 'شخصیت قابل تطبیق' : 'matchable characters'} ·
      ${numText(AXES.length)} ${fa ? 'محور' : 'axes'} · MIT
    </p>
    <div class="footer-center">
      <a class="arda-logo" href="https://arda.ir/" target="_blank" rel="noopener noreferrer"
        ><img src="${footerLogo}" width="44" height="44" alt="${fa ? 'وب‌گاه آردا' : 'Arda.ir'}" loading="lazy"
      /></a>
    </div>`;
  return footer;
}

/** Render digits in the active language. */
function numText(n: number | string): string {
  return state.lang === 'fa' ? toFaDigits(String(n)) : String(n);
}

// ---------------------------------------------------------------------------
// screens
// ---------------------------------------------------------------------------

function renderIntro(): HTMLElement {
  const sec = el('section', 'intro card');
  sec.innerHTML = html` <h1>${S().appTitle}</h1>
    <p class="subtitle">${S().appSubtitle}</p>
    <p class="lead">${interpolate(S().intro, { count: numText(MATCHABLE_CHARACTERS.length) })}</p>
    <p class="privacy">${S().introPrivacy}</p>`;
  const start = el('button', 'btn btn-primary');
  start.type = 'button';
  start.textContent = S().start;
  start.addEventListener('click', () => {
    state.screen = 'quiz';
    state.step = 0;
    render();
    focusQuestion();
  });
  sec.appendChild(start);
  return sec;
}

function renderQuiz(): HTMLElement {
  const sec = el('section', 'quiz card');
  const total = QUESTIONS.length;
  const q = QUESTIONS[state.step]!;
  const selected = state.answers.get(q.id);

  const progressWrap = el('div', 'progress-wrap');
  const pct = Math.round(((state.step + 1) / total) * 100);
  progressWrap.innerHTML = html` <div class="progress-label" id="quiz-progress-label">
      ${numText(interpolate(S().progress, { n: state.step + 1, total }))}
    </div>
    <div
      class="progress"
      role="progressbar"
      aria-labelledby="quiz-progress-label"
      aria-valuemin="0"
      aria-valuemax="${total}"
      aria-valuenow="${state.step + 1}"
    >
      <div class="progress-bar"></div>
    </div>`;
  progressWrap.querySelector<HTMLElement>('.progress-bar')?.style.setProperty('width', `${pct}%`);
  sec.appendChild(progressWrap);

  const qEl = el('fieldset', 'question');
  const legend = el('legend', 'question-text');
  legend.textContent = state.lang === 'fa' ? q.text.fa : q.text.en;
  qEl.appendChild(legend);

  const scale = el('div', 'likert');
  for (const opt of LIKERT) {
    const id = `${q.id}-${opt.value}`;
    const label = el('label', 'likert-option' + (selected === opt.value ? ' selected' : ''));
    label.setAttribute('for', id);
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = q.id;
    input.id = id;
    input.value = String(opt.value);
    input.checked = selected === opt.value;
    input.addEventListener('change', () => {
      state.answers.set(q.id, opt.value);
      scale.querySelectorAll('.likert-option').forEach((optEl) => optEl.classList.remove('selected'));
      label.classList.add('selected');
      if (allAnswered()) {
        state.incompleteWarning = false;
        document.querySelector('.quiz-warning')?.remove();
        const nextBtn = document.getElementById('quiz-next');
        if (nextBtn) nextBtn.textContent = S().finish;
      }
    });
    const span = el('span', 'likert-label');
    span.textContent = state.lang === 'fa' ? opt.labelFa : opt.labelEn;
    label.appendChild(input);
    label.appendChild(span);
    scale.appendChild(label);
  }
  qEl.appendChild(scale);
  sec.appendChild(qEl);

  const nav = el('div', 'quiz-nav');
  const back = el('button', 'btn');
  back.type = 'button';
  back.id = 'quiz-back';
  back.textContent = S().back;
  back.disabled = state.step === 0;
  back.addEventListener('click', () => {
    if (state.step > 0) {
      state.step--;
      render();
      const backBtn = document.getElementById('quiz-back') as HTMLButtonElement | null;
      if (backBtn && !backBtn.disabled) backBtn.focus();
      else focusQuestion();
    }
  });
  nav.appendChild(back);

  const review = el('button', 'btn');
  review.type = 'button';
  review.id = 'quiz-review';
  review.textContent = S().review;
  review.addEventListener('click', openReview);
  nav.appendChild(review);

  const isLast = state.step === total - 1;
  const complete = allAnswered();
  const next = el('button', 'btn btn-primary');
  next.type = 'button';
  next.id = 'quiz-next';
  next.textContent = isLast || complete ? S().finish : S().next;
  next.addEventListener('click', () => {
    if (isLast || allAnswered()) {
      if (allAnswered()) openReview();
      else tryFinish();
      return;
    }
    if (!state.answers.has(q.id)) {
      toast(S().answerThisQuestion);
      return;
    }
    state.step++;
    render();
    focusQuestion();
    window.scrollTo({ top: 0 });
  });
  nav.appendChild(next);
  sec.appendChild(nav);

  if (state.incompleteWarning) {
    const warn = el('p', 'quiz-warning');
    warn.setAttribute('role', 'alert');
    const warnText = el('span');
    warnText.textContent = S().mustAnswerAll;
    warn.appendChild(warnText);
    const dismiss = el('button', 'quiz-warning-dismiss');
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', S().dismissWarning);
    dismiss.textContent = '×';
    dismiss.addEventListener('click', () => {
      state.incompleteWarning = false;
      warn.remove();
    });
    warn.appendChild(dismiss);
    sec.appendChild(warn);
  }
  return sec;
}

function openReview(): void {
  state.screen = 'review';
  render();
  document.querySelector<HTMLElement>('.review-title')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}

function renderReview(): HTMLElement {
  const s = S();
  const sec = el('section', 'review card');
  const heading = el('h1', 'review-title');
  heading.tabIndex = -1;
  heading.textContent = s.reviewTitle;
  sec.appendChild(heading);

  const answered = QUESTIONS.filter((q) => state.answers.has(q.id)).length;
  const hint = el('p', 'review-hint');
  hint.textContent = interpolate(s.reviewHint, {
    answered: numText(answered),
    total: numText(QUESTIONS.length),
  });
  sec.appendChild(hint);

  const list = el('div', 'review-list');
  QUESTIONS.forEach((q, i) => {
    const value = state.answers.get(q.id);
    const item = el('button', 'review-item' + (value === undefined ? ' unanswered' : ''));
    item.type = 'button';
    item.dataset.index = String(i);

    const num = el('span', 'review-num');
    num.textContent = numText(i + 1);
    const text = el('span', 'review-q');
    text.textContent = state.lang === 'fa' ? q.text.fa : q.text.en;
    const answer = el('span', 'review-a');
    const opt = value === undefined ? undefined : LIKERT.find((o) => o.value === value);
    answer.textContent =
      value === undefined ? s.reviewUnanswered : opt ? (state.lang === 'fa' ? opt.labelFa : opt.labelEn) : '';
    const edit = el('span', 'review-edit');
    edit.textContent = s.reviewEdit;

    item.append(num, text, answer, edit);
    item.addEventListener('click', () => {
      state.step = i;
      state.screen = 'quiz';
      render();
      focusQuestion();
      window.scrollTo({ top: 0 });
    });
    list.appendChild(item);
  });
  sec.appendChild(list);

  const nav = el('div', 'quiz-nav');
  const back = el('button', 'btn');
  back.type = 'button';
  back.textContent = s.reviewBack;
  back.addEventListener('click', () => {
    state.screen = 'quiz';
    render();
    focusQuestion();
  });
  const finish = el('button', 'btn btn-primary');
  finish.type = 'button';
  finish.textContent = s.finish;
  finish.addEventListener('click', tryFinish);
  nav.append(back, finish);
  sec.appendChild(nav);
  return sec;
}

function allAnswered(): boolean {
  return QUESTIONS.every((q) => state.answers.has(q.id));
}

/** Focus the selected radio, else the first radio, on the current question. */
function focusQuestion(): void {
  (
    document.querySelector<HTMLInputElement>('.likert input:checked') ??
    document.querySelector<HTMLInputElement>('.likert input')
  )?.focus();
}

function tryFinish(): void {
  const firstUnanswered = QUESTIONS.findIndex((q) => !state.answers.has(q.id));
  if (firstUnanswered !== -1) {
    state.incompleteWarning = true;
    toast(S().mustAnswerAll);
    state.step = firstUnanswered;
    render();
    window.scrollTo({ top: 0 });
    focusQuestion();
    return;
  }
  state.incompleteWarning = false;
  const hadAnswerHash = /(?:^|[#&])a=/.test(location.hash);
  computeResult();
  state.screen = 'result';
  render();
  // Keep the address bar in sync when the quiz was opened from a share link;
  // otherwise a refresh restores the old partial answers.
  if (hadAnswerHash) history.replaceState(null, '', currentShareUrl());
  window.scrollTo({ top: 0 });
  document.querySelector<HTMLElement>('.result-title')?.focus({ preventScroll: true });
}

function computeResult(): void {
  const answers: Answer[] = [...state.answers.entries()].map(([questionId, value]) => ({ questionId, value }));
  state.output = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
}

function renderResult(): HTMLElement {
  const sec = el('section', 'result');
  const out = state.output;
  if (!out) {
    sec.textContent = '';
    return sec;
  }
  const s = S();

  const heading = el('h1', 'result-title');
  heading.tabIndex = -1;
  heading.textContent = s.resultsTitle;
  sec.appendChild(heading);

  // primary
  sec.appendChild(matchCard(out.primary, s.primaryMatch, true));
  const rawTop = out.ranked.reduce((best, result) =>
    result.similarity > best.similarity ||
    (result.similarity === best.similarity && result.character.slug < best.character.slug)
      ? result
      : best,
  );
  // The all-neutral everyman pool can sit further than the margin below the
  // raw top; the familiarity note would then be false. Only show it inside the cap.
  const familiarityGap = rawTop.similarity - out.primary.similarity;
  if (rawTop.character.slug !== out.primary.character.slug && familiarityGap <= FAMILIARITY_MATCH_MARGIN + 1e-9) {
    const note = el('p', 'match-selection-note');
    note.textContent = s.familiarityNote;
    sec.appendChild(note);
  }

  // iconic companion + shadow twin share a row on desktop.
  // The iconic companion is display only: it never changes the primary.
  const shadowSlug = out.shadowTwin?.character.slug;
  const iconic = findIconicCompanion(out.ranked, [out.primary.character.slug, shadowSlug ?? '']);
  const companionGrid = el('div', 'result-grid');
  if (iconic) {
    const iconicCard = matchCard(iconic, s.iconicCompanion, false);
    const note = el('p', 'iconic-note');
    note.textContent = s.iconicNote;
    iconicCard.appendChild(note);
    companionGrid.appendChild(iconicCard);
  }
  if (out.shadowTwin) {
    const shadow = matchCard(out.shadowTwin, s.shadowTwin, false);
    const note = el('p', 'shadow-note');
    const ex = explainShadow(out.primary, out.shadowTwin);
    note.textContent = state.lang === 'fa' ? ex.fa : ex.en;
    shadow.appendChild(note);
    const help = el('p', 'shadow-help');
    help.textContent = s.shadowTwinHelp;
    shadow.appendChild(help);
    companionGrid.appendChild(shadow);
  }
  if (companionGrid.childElementCount > 0) sec.appendChild(companionGrid);

  // also close + strongest traits share a row on desktop
  const infoGrid = el('div', 'result-grid');
  // runner-ups: the closest few characters after the primary, so a near-tie
  // never hides a character the person might have expected
  const close = out.ranked
    .filter((r) => r !== out.primary && r.character.slug !== shadowSlug && r.character.slug !== iconic?.character.slug)
    .slice(0, 3);
  if (close.length > 0) {
    const closeCard = el('section', 'card also-close');
    const closeH = el('h2');
    closeH.textContent = s.alsoClose;
    closeCard.appendChild(closeH);
    const closeChips = el('div', 'chips');
    for (const r of close) {
      const chip = el('span', 'chip');
      const nm = state.lang === 'fa' ? r.character.name.fa : r.character.name.en;
      chip.textContent = `${nm} · ${fmtSimPct(Math.round(r.similarity * 100), state.lang === 'fa')}`;
      closeChips.appendChild(chip);
    }
    closeCard.appendChild(closeChips);
    infoGrid.appendChild(closeCard);
  }

  // top traits
  const top = topUserTraits(out.userVector, 3);
  const traitsCard = el('section', 'card breakdown');
  const traitsH = el('h2');
  traitsH.textContent = s.topTraits;
  traitsCard.appendChild(traitsH);
  const chips = el('div', 'chips');
  for (const tr of top) {
    const chip = el('span', 'chip');
    const pole = poleFor(tr.value, tr.axisId, state.lang);
    chip.textContent = `${axisName(tr.axisId, state.lang)}: ${pole}`;
    chips.appendChild(chip);
  }
  traitsCard.appendChild(chips);
  infoGrid.appendChild(traitsCard);
  sec.appendChild(infoGrid);

  // breakdown table
  sec.appendChild(renderBreakdown(out));

  // share
  sec.appendChild(renderShare(out));

  // restart
  const restartWrap = el('div', 'restart');
  const restart = el('button', 'btn');
  restart.type = 'button';
  restart.textContent = s.restart;
  restart.addEventListener('click', () => {
    state.answers.clear();
    state.step = 0;
    state.screen = 'intro';
    state.output = null;
    state.incompleteWarning = false;
    const url = new URL(location.href.split('#')[0]!);
    url.searchParams.set('lang', state.lang);
    history.replaceState(null, '', url.toString());
    render();
    document.querySelector<HTMLButtonElement>('.intro .btn-primary')?.focus();
  });
  restartWrap.appendChild(restart);
  sec.appendChild(restartWrap);

  return sec;
}

function matchCard(m: NonNullable<MatchOutput['primary']>, label: string, primary: boolean): HTMLElement {
  const s = S();
  const card = el('article', 'card match' + (primary ? ' match-primary' : ''));
  const c = m.character;
  const name = state.lang === 'fa' ? c.name.fa : c.name.en;
  const title = state.lang === 'fa' ? c.title.fa : c.title.en;
  const era = s.eraLabels[c.era] ?? c.era;
  const kind = s.kindLabels[c.kind] ?? c.kind;

  const head = el('div', 'match-head');
  head.innerHTML = html` <span class="match-badge">${label}</span>
    <span class="match-sim">${s.similarity}: ${fmtSimPct(Math.round(m.similarity * 100), state.lang === 'fa')}</span>`;
  card.appendChild(head);

  const shield = el('div', 'shield');
  shield.style.setProperty('--c1', c.houseColors[0]);
  shield.style.setProperty('--c2', c.houseColors[1]);
  shield.setAttribute('aria-hidden', 'true');
  card.appendChild(shield);

  const h = el('h2', 'match-name');
  h.textContent = name;
  card.appendChild(h);
  const p = el('p', 'match-title');
  p.textContent = title;
  card.appendChild(p);
  const meta = el('p', 'match-meta');
  meta.innerHTML = html`<span>${s.era}: ${era}</span> · <span>${s.kind}: ${kind}</span>`;
  card.appendChild(meta);

  // why matched (only on primary)
  if (primary) {
    const ex = explainMatch(m, 3);
    const why = el('div', 'why');
    const wh = el('h3');
    wh.textContent = s.whyMatched;
    why.appendChild(wh);
    const wp = el('p');
    wp.textContent = state.lang === 'fa' ? ex.fa : ex.en;
    why.appendChild(wp);
    card.appendChild(why);
  }

  // link to this character's Arda.ir page
  const links = el('div', 'match-links');
  const arda = el('a', 'link');
  arda.href = c.ardaUrl;
  arda.target = '_blank';
  arda.rel = 'noopener noreferrer';
  arda.textContent = s.ardaLink;
  links.appendChild(arda);
  card.appendChild(links);

  return card;
}

function renderBreakdown(out: MatchOutput): HTMLElement {
  const s = S();
  const wrap = el('section', 'card breakdown');
  const h = el('h2');
  h.textContent = s.breakdown;
  wrap.appendChild(h);
  const list = el('div', 'axis-list');
  const primary = out.primary.character.vector;
  out.userVector.forEach((u, i) => {
    const axis = AXES[i]!;
    const c = primary[i] ?? 0;
    const row = el('div', 'axis-row');
    const name = el('div', 'axis-name');
    name.textContent = state.lang === 'fa' ? axis.nameFa : axis.nameEn;
    const bars = el('div', 'axis-bars');
    const youLabel = state.lang === 'fa' ? 'شما' : 'You';
    const characterLabel = state.lang === 'fa' ? 'شخصیت' : 'Character';
    const userBar = makeBar(u, 'user', u >= 0);
    userBar.setAttribute('aria-label', `${name.textContent}: ${youLabel}`);
    const characterBar = makeBar(c, 'char', c >= 0);
    characterBar.setAttribute('aria-label', `${name.textContent}: ${characterLabel}`);
    bars.appendChild(userBar);
    bars.appendChild(characterBar);
    const poles = el('div', 'axis-poles');
    const neg = state.lang === 'fa' ? axis.negativeFa : axis.negativeEn;
    const pos = state.lang === 'fa' ? axis.positiveFa : axis.positiveEn;
    poles.innerHTML = html`<span>${neg}</span><span>${pos}</span>`;
    const numbers = el('div', 'axis-numbers');
    numbers.textContent = `${youLabel} ${numText(u)} · ${characterLabel} ${numText(c)}`;
    row.appendChild(name);
    row.appendChild(bars);
    row.appendChild(poles);
    row.appendChild(numbers);
    list.appendChild(row);
  });
  wrap.appendChild(list);
  const legend = el('p', 'axis-legend');
  legend.innerHTML = html`<span class="dot user"></span> ${state.lang === 'fa' ? 'شما' : 'You'} ·
    <span class="dot char"></span> ${state.lang === 'fa' ? 'شخصیت' : 'Character'}`;
  wrap.appendChild(legend);
  return wrap;
}

function makeBar(value: number, kind: string, positive: boolean): HTMLElement {
  const bar = el('div', `bar ${kind} ${positive ? 'pos' : 'neg'}`);
  const pct = Math.min(50, (Math.abs(value) / 2) * 50);
  bar.style.setProperty('--w', `${pct}%`);
  bar.setAttribute('role', 'meter');
  bar.setAttribute('aria-valuemin', '-2');
  bar.setAttribute('aria-valuemax', '2');
  bar.setAttribute('aria-valuenow', String(value));
  bar.setAttribute('aria-valuetext', String(value));
  return bar;
}

/** Share URL for the current result: answers in the hash, UI language in the query. */
function currentShareUrl(): string {
  const base = new URL(location.href.split('#')[0]!);
  base.searchParams.set('lang', state.lang);
  const answers: Answer[] = [...state.answers.entries()].map(([questionId, value]) => ({ questionId, value }));
  return buildShareUrl(base.toString(), answers);
}

function renderShare(out: MatchOutput): HTMLElement {
  const s = S();
  const wrap = el('section', 'card share');
  const h = el('h2');
  h.textContent = s.share;
  wrap.appendChild(h);

  // shareable link
  const linkRow = el('div', 'share-row');
  const copyBtn = el('button', 'btn');
  copyBtn.type = 'button';
  copyBtn.textContent = s.shareLink;
  const linkInput = document.createElement('input');
  linkInput.type = 'text';
  linkInput.readOnly = true;
  linkInput.className = 'share-link-input';
  linkInput.setAttribute('aria-label', s.shareLink);
  linkInput.hidden = true;
  copyBtn.addEventListener('click', async () => {
    const url = currentShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      toast(s.shareLinkCopied);
    } catch {
      linkInput.value = url;
      linkInput.hidden = false;
      linkInput.focus();
      linkInput.select();
    }
  });
  linkRow.appendChild(copyBtn);
  linkRow.appendChild(linkInput);
  const note = el('p', 'share-note');
  note.textContent = s.shareableLinkNote;
  linkRow.appendChild(note);
  wrap.appendChild(linkRow);

  // canvas preview
  const preview = document.createElement('canvas');
  preview.className = 'card-preview';
  preview.width = 1200;
  preview.height = 630;
  preview.setAttribute('role', 'img');
  preview.setAttribute('aria-label', s.downloadCard);

  // card language toggle
  const langRow = el('div', 'share-row');
  const langLabel = el('label', 'share-label');
  langLabel.textContent = s.cardLanguage + ': ';
  const sel = document.createElement('select');
  for (const [val, label] of [
    ['fa', s.cardFarsi],
    ['en', s.cardEnglish],
  ] as const) {
    const o = document.createElement('option');
    o.value = val;
    o.textContent = label;
    if (state.cardLang === val) o.selected = true;
    sel.appendChild(o);
  }
  sel.addEventListener('change', () => {
    state.cardLang = sel.value as CardLang;
    void paintPreview(preview, out); // re-paint in the chosen card language
  });
  langLabel.appendChild(sel);
  langRow.appendChild(langLabel);
  wrap.appendChild(langRow);

  // download buttons
  const dl = el('div', 'share-row');
  const dlBtn = el('button', 'btn btn-primary');
  dlBtn.type = 'button';
  dlBtn.textContent = s.downloadCard;
  dlBtn.addEventListener('click', () => void downloadCard(out, 'og'));
  const storyBtn = el('button', 'btn');
  storyBtn.type = 'button';
  storyBtn.textContent = s.downloadCardStory;
  storyBtn.addEventListener('click', () => void downloadCard(out, 'story'));
  dl.appendChild(dlBtn);
  dl.appendChild(storyBtn);
  wrap.appendChild(dl);

  // Social share: generated PNG + link through native sharing when supported; platform URL otherwise.
  const social = el('div', 'share-row');
  const shareText = shareLine(out);
  const shareUrl = shareHomeUrl();
  const tg = el('a', 'btn');
  tg.textContent = s.shareTelegram;
  tg.href = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  tg.target = '_blank';
  tg.rel = 'noopener noreferrer';
  tg.addEventListener('click', (event) => {
    event.preventDefault();
    void shareSocial(out, tg.href);
  });
  const x = el('a', 'btn');
  x.textContent = s.shareX;
  x.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
  x.target = '_blank';
  x.rel = 'noopener noreferrer';
  x.addEventListener('click', (event) => {
    event.preventDefault();
    void shareSocial(out, x.href);
  });
  social.appendChild(tg);
  social.appendChild(x);
  wrap.appendChild(social);

  // canvas preview
  wrap.appendChild(preview);
  void paintPreview(preview, out);

  return wrap;
}

function shareHomeUrl(): string {
  const configured = (import.meta.env.VITE_SITE_URL ?? '').trim();
  try {
    const url = new URL(configured);
    if (url.hostname && !isPlaceholderHost(url.hostname)) return url.toString().replace(/\/+$/, '');
  } catch {
    // Unset or invalid env: use the directory the app is served from.
  }
  return new URL('.', location.href).toString().replace(/\/+$/, '');
}

function shareLine(out: MatchOutput): string {
  const c = out.primary.character;
  const name = state.lang === 'fa' ? c.name.fa : c.name.en;
  return state.lang === 'fa'
    ? `من ${name} هستم! شما کدام شخصیت رشته‌افسانه‌ی تالکین هستید؟`
    : `I am ${name}! Which Tolkien Legendarium character are you?`;
}

async function shareSocial(out: MatchOutput, fallbackUrl: string): Promise<void> {
  const text = `${shareLine(out)}\n${shareHomeUrl()}`;
  const title = S().appTitle;

  if (navigator.share && navigator.canShare) {
    try {
      const c = out.primary.character;
      const blob = await renderCardPng(cardData(out), state.cardLang, 'og', document.fonts);
      const file = new File([blob], `arda-${c.slug}-og.png`, { type: 'image/png' });
      const payload: ShareData = { title, text, files: [file] };
      if (navigator.canShare(payload)) {
        await navigator.share(payload);
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.error(err);
    }
  }

  window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
}

function cardStrings(): {
  whichCharacter: string;
  cardTopTraits: string;
  cardSite: string;
  cardCta: string;
  similarityLabel: string;
} {
  const s = t(state.cardLang);
  return {
    whichCharacter: s.cardWhichCharacter,
    cardTopTraits: s.cardTopTraits,
    cardSite: s.cardSite,
    cardCta: s.cardCta,
    similarityLabel: s.similarity,
  };
}

function cardData(out: MatchOutput): Parameters<typeof renderCardPng>[0] {
  const c = out.primary.character;
  const top = sharedReasons(out.primary, 3).map((r) => r.axisId);
  return {
    character: c,
    topTraits: top,
    similarity: out.primary.similarity,
    strings: cardStrings(),
    fontFamily: '"Vazirmatn", "Tahoma", sans-serif',
  };
}

let paintPreviewVersion = 0;

async function paintPreview(canvas: HTMLCanvasElement, out: MatchOutput): Promise<void> {
  const request = ++paintPreviewVersion;
  const renderLang = state.cardLang;
  const data = cardData(out);

  canvas.parentElement?.querySelector('.card-fallback')?.remove();
  canvas.style.display = '';
  try {
    await ensureCardFonts(document.fonts, data.fontFamily ?? '"Vazirmatn"');
    if (request !== paintPreviewVersion || !canvas.isConnected) return;
    drawCard(canvas, data, renderLang, 'og');
  } catch {
    if (request !== paintPreviewVersion) return;
    canvas.style.display = 'none';
    const fallback = el('p', 'card-fallback');
    fallback.textContent = S().canvasFallback;
    canvas.after(fallback);
  }
}

async function downloadCard(out: MatchOutput, size: CardSize): Promise<void> {
  try {
    const blob = await renderCardPng(cardData(out), state.cardLang, size, document.fonts);
    const c = out.primary.character;
    downloadBlob(blob, `arda-${c.slug}-${size}.png`);
  } catch (err) {
    console.error(err);
    toast(S().canvasFallback);
  }
}

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** Similarity percent; wrap in LTR isolate so % sits right of the number in Farsi (RTL). */
function fmtSimPct(pct: number, fa: boolean): string {
  const digits = fa ? toFaDigits(String(pct)) : String(pct);
  return '\u2066' + digits + '%' + '\u2069';
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}

let toastTimer: number | undefined;
function toast(msg: string): void {
  let toastEl = document.getElementById('toast');
  if (!toastEl) {
    toastEl = el('div', 'toast');
    toastEl.id = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2200);
}

// ---------------------------------------------------------------------------
// init
// ---------------------------------------------------------------------------

function init(): void {
  // shareable link: #a=...
  const known = new Set(QUESTIONS.map((q) => q.id));
  const hashAnswers = readAnswersFromHash(location.hash).filter((a) => known.has(a.questionId));
  let incompleteLink = false;
  if (hashAnswers.length > 0) {
    const byId = new Map<string, AnswerValue>(hashAnswers.map((a) => [a.questionId, a.value]));
    state.answers = new Map(byId);
    if (byId.size === QUESTIONS.length) {
      // Complete link: every question answered, so the result is meaningful.
      const answers: Answer[] = [...byId.entries()].map(([questionId, value]) => ({ questionId, value }));
      state.output = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
      state.screen = 'result';
    } else {
      incompleteLink = true;
      state.screen = 'quiz';
      state.step = QUESTIONS.findIndex((q) => !byId.has(q.id));
    }
  }
  render();
  if (incompleteLink) toast(S().incompleteShareLink);
}

init();
