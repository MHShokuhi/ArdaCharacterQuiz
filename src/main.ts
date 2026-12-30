/** ArdaCharacterQuiz */
import './styles.css';

const footerLogo = new URL('./img/footer-logo.png', import.meta.url).href;
import { AXES, AXIS_IDS } from './data/axes';
import { CHARACTERS, MATCHABLE_CHARACTERS } from './data/characters';
import { QUESTIONS, LIKERT } from './data/questions';
import { FAMILIARITY_MATCH_MARGIN, findIconicCompanion, isNeutralProfile, match, rawTopMatch } from './core/matching';
import type { Answer, MatchOutput } from './core/types';
import {
  explainMatch,
  explainShadow,
  sharedReasons,
  topUserTraits,
  poleFor,
  axisName,
  characterPoleLabel,
} from './core/explain';
import { t, interpolate, type Lang } from './i18n';
import { toFaDigits } from './i18n/numbers';
import { buildShareUrl, readAnswersFromHash } from './core/share';
import {
  allAnswered as isComplete,
  answerQuestion,
  backToQuiz,
  createSession,
  editQuestion,
  nextStep,
  openFromHash,
  openReview as reviewScreen,
  previousStep,
  restart as restartSession,
  startQuiz,
  tryFinish as finishSession,
  type SessionState,
} from './core/session';
import { isPlaceholderHost } from './core/site';
import { renderCardPng, downloadBlob, drawCard, ensureCardFonts, type CardLang, type CardSize } from './canvas/card';
import { html } from './security/html';

// ---------------------------------------------------------------------------
// state
// ---------------------------------------------------------------------------

const initialLanguage = initialLang();
const state = {
  lang: initialLanguage,
  ...createSession(),
  output: null as MatchOutput | null,
  cardLang: initialLanguage as CardLang,
};

const questionIds = QUESTIONS.map((q) => q.id);

/** Session slice of the app state, for the pure state machine. */
function sessionSnapshot(): SessionState {
  return {
    screen: state.screen,
    step: state.step,
    answers: state.answers,
    incompleteWarning: state.incompleteWarning,
  };
}

/** Write a transition result back into the app state. */
function applySession(next: SessionState): void {
  state.screen = next.screen;
  state.step = next.step;
  state.answers = next.answers;
  state.incompleteWarning = next.incompleteWarning;
}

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
  brand.innerHTML = html`<span class="brand-mark" aria-hidden="true"
      ><svg
        viewBox="0 0 24 24"
        width="1.25em"
        height="1.25em"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linejoin="round"
      >
        <circle cx="12" cy="14" r="6.5" />
        <path d="M9.5 8.5 12 4l2.5 4.5-2.5 2-2.5-2Z" />
        <text x="12" y="17.4" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" stroke="none">
          ?
        </text>
      </svg></span
    ><span class="brand-name">${S().appTitle}</span>`;
  header.appendChild(brand);
  const langBtn = el('button', 'lang-toggle');
  langBtn.type = 'button';
  const langTarget = state.lang === 'fa' ? S().english : S().farsi;
  const langAction = state.lang === 'fa' ? S().switchToEnglish : S().switchToFarsi;
  langBtn.textContent = langTarget;
  // WCAG 2.5.3: the accessible name must contain the visible label.
  langBtn.setAttribute('aria-label', `${langTarget} (${langAction})`);
  langBtn.addEventListener('click', () => {
    state.lang = state.lang === 'fa' ? 'en' : 'fa';
    safeSet('acq-lang', state.lang);
    clearToast();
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
  const s = S();
  footer.innerHTML = html` <p class="footer-note">${s.matchNote}</p>
    <p class="footer-meta">
      ${s.appTitle} · ${numText(MATCHABLE_CHARACTERS.length)} ${s.matchableCharacters} · ${numText(AXES.length)}
      ${s.axes} · MITNC-1.0
    </p>
    <div class="footer-center">
      <a class="arda-logo" href="https://arda.ir/" target="_blank" rel="noopener noreferrer"
        ><img src="${footerLogo}" width="44" height="44" alt="${s.ardaSite}" loading="lazy"
      /></a>
    </div>`;
  return footer;
}

/** Render digits in the active language. */
function numText(n: number | string): string {
  return state.lang === 'fa' ? toFaDigits(String(n)) : String(n);
}

/** Wrap in a bidi isolate so signed numbers keep their direction inside RTL text. */
function isolate(text: string): string {
  return `\u2068${text}\u2069`;
}

// ---------------------------------------------------------------------------
// screens
// ---------------------------------------------------------------------------

function renderIntro(): HTMLElement {
  const sec = el('section', 'intro card');
  sec.innerHTML = html` <h1>${S().appTitle}</h1>
    <p class="subtitle">${S().appSubtitle}</p>
    <p class="lead">
      ${interpolate(S().intro, { count: numText(MATCHABLE_CHARACTERS.length), axes: numText(AXES.length) })}
    </p>
    <p class="privacy">${S().introPrivacy}</p>`;
  const start = el('button', 'btn btn-primary');
  start.type = 'button';
  start.textContent = S().start;
  start.addEventListener('click', () => {
    applySession(startQuiz(sessionSnapshot()));
    render();
    focusQuestion();
  });
  sec.appendChild(start);
  return sec;
}

function renderQuiz(): HTMLElement {
  const sec = el('section', 'quiz card');
  const h1 = el('h1', 'visually-hidden');
  h1.textContent = S().appTitle;
  sec.appendChild(h1);

  const q = QUESTIONS[state.step]!;
  sec.appendChild(renderQuizProgress());
  sec.appendChild(renderQuestion(q));
  sec.appendChild(renderQuizNav());
  if (state.incompleteWarning) sec.appendChild(renderQuizWarning());
  return sec;
}

function renderQuizProgress(): HTMLElement {
  const total = QUESTIONS.length;
  const progressWrap = el('div', 'progress-wrap');
  const pct = Math.round(((state.step + 1) / total) * 100);
  const progressText = numText(interpolate(S().progress, { n: state.step + 1, total }));
  progressWrap.innerHTML = html` <div class="progress-label" id="quiz-progress-label">${progressText}</div>
    <div
      class="progress"
      role="progressbar"
      aria-labelledby="quiz-progress-label"
      aria-valuemin="1"
      aria-valuemax="${total}"
      aria-valuenow="${state.step + 1}"
      aria-valuetext="${progressText}"
    >
      <div class="progress-bar"></div>
    </div>`;
  progressWrap.querySelector<HTMLElement>('.progress-bar')?.style.setProperty('width', `${pct}%`);
  return progressWrap;
}

function renderQuestion(q: (typeof QUESTIONS)[number]): HTMLElement {
  const selected = state.answers.get(q.id);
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
      applySession(answerQuestion(sessionSnapshot(), q.id, opt.value, questionIds));
      scale.querySelectorAll('.likert-option').forEach((optEl) => optEl.classList.remove('selected'));
      label.classList.add('selected');
      if (isComplete(sessionSnapshot(), questionIds)) {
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
  return qEl;
}

function renderQuizNav(): HTMLElement {
  const nav = el('div', 'quiz-nav');
  const back = el('button', 'btn');
  back.type = 'button';
  back.id = 'quiz-back';
  back.textContent = S().back;
  back.disabled = state.step === 0;
  back.addEventListener('click', () => {
    if (state.step > 0) {
      applySession(previousStep(sessionSnapshot()));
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

  const isLast = state.step === QUESTIONS.length - 1;
  const complete = isComplete(sessionSnapshot(), questionIds);
  const next = el('button', 'btn btn-primary');
  next.type = 'button';
  next.id = 'quiz-next';
  next.textContent = isLast || complete ? S().finish : S().next;
  next.addEventListener('click', () => {
    const outcome = nextStep(sessionSnapshot(), questionIds);
    applySession(outcome.state);
    if (outcome.kind === 'blocked') {
      toast(S().answerThisQuestion);
      return;
    }
    if (outcome.kind === 'finish') {
      tryFinish();
      return;
    }
    if (outcome.kind === 'warn') {
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      focusQuestion();
      return;
    }
    render();
    focusQuestion();
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  nav.appendChild(next);
  return nav;
}

function renderQuizWarning(): HTMLElement {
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
  return warn;
}

function openReview(): void {
  applySession(reviewScreen(sessionSnapshot()));
  render();
  document.querySelector<HTMLElement>('.review-title')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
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
      applySession(editQuestion(sessionSnapshot(), i));
      render();
      focusQuestion();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    list.appendChild(item);
  });
  sec.appendChild(list);

  const nav = el('div', 'quiz-nav');
  const back = el('button', 'btn');
  back.type = 'button';
  back.textContent = s.reviewBack;
  back.addEventListener('click', () => {
    applySession(backToQuiz(sessionSnapshot()));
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

/** Focus the selected radio, else the first radio, on the current question. */
function focusQuestion(): void {
  (
    document.querySelector<HTMLInputElement>('.likert input:checked') ??
    document.querySelector<HTMLInputElement>('.likert input')
  )?.focus();
}

function tryFinish(): void {
  const outcome = finishSession(sessionSnapshot(), questionIds);
  applySession(outcome.state);
  if (outcome.kind === 'warn') {
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    focusQuestion();
    return;
  }
  const hadAnswerHash = /(?:^|[#&])a=/.test(location.hash);
  computeResult();
  render();
  // Keep the address bar in sync when the quiz was opened from a share link;
  // otherwise a refresh restores the old partial answers.
  if (hadAnswerHash) history.replaceState(null, '', currentShareUrl());
  window.scrollTo({ top: 0, behavior: 'instant' });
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
  // Prefetch the OG card PNG so a later share click can attach/copy it immediately.
  void ogBlobEntry(out).promise;

  const heading = el('h1', 'result-title');
  heading.tabIndex = -1;
  heading.textContent = s.resultsTitle;
  sec.appendChild(heading);

  // primary
  sec.appendChild(matchCard(out.primary, s.primaryMatch, true));
  const note = renderFamiliarityNote(out);
  if (note) sec.appendChild(note);

  // iconic companion + shadow twin share a row on desktop.
  // The iconic companion is display only: it never changes the primary.
  const shadowSlug = out.shadowTwin?.character.slug;
  const iconic = findIconicCompanion(out.ranked, [out.primary.character.slug, shadowSlug ?? '']);
  const companionGrid = renderCompanions(out, s, iconic);
  if (companionGrid) sec.appendChild(companionGrid);

  sec.appendChild(renderInfoGrid(out, shadowSlug, iconic));
  sec.appendChild(renderBreakdown(out));
  sec.appendChild(renderShare(out));
  sec.appendChild(renderRestart());

  return sec;
}

/** Familiarity note when a well-known near-tie displaced the raw top match. */
function renderFamiliarityNote(out: MatchOutput): HTMLElement | null {
  const rawTop = rawTopMatch(out.ranked);
  // The all-neutral everyman pool can sit further than the margin below the
  // raw top; the familiarity note would then be false. Only show it inside the cap.
  const familiarityGap = rawTop.similarity - out.primary.similarity;
  if (
    isNeutralProfile(out.userVector) ||
    rawTop.character.slug === out.primary.character.slug ||
    familiarityGap > FAMILIARITY_MATCH_MARGIN + 1e-9
  ) {
    return null;
  }
  const note = el('p', 'match-selection-note');
  note.textContent = S().familiarityNote;
  return note;
}

/** Iconic companion and shadow twin cards, sharing a row on desktop. */
function renderCompanions(
  out: MatchOutput,
  s: ReturnType<typeof t>,
  iconic: ReturnType<typeof findIconicCompanion>,
): HTMLElement | null {
  const grid = el('div', 'result-grid');
  if (iconic) {
    const iconicCard = matchCard(iconic, s.iconicCompanion, false);
    const note = el('p', 'iconic-note');
    note.textContent = s.iconicNote;
    iconicCard.appendChild(note);
    grid.appendChild(iconicCard);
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
    grid.appendChild(shadow);
  }
  return grid.childElementCount > 0 ? grid : null;
}

/** Runner-ups and strongest traits share a row on desktop. */
function renderInfoGrid(
  out: MatchOutput,
  shadowSlug: string | undefined,
  iconic: ReturnType<typeof findIconicCompanion>,
): HTMLElement {
  const s = S();
  const grid = el('div', 'result-grid');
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
    grid.appendChild(closeCard);
  }
  // top traits (omitted entirely for a neutral profile with no qualifying axis)
  const top = topUserTraits(out.userVector, 3);
  if (top.length > 0) {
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
    grid.appendChild(traitsCard);
  }
  return grid;
}

function renderRestart(): HTMLElement {
  const wrap = el('div', 'restart');
  const restart = el('button', 'btn');
  restart.type = 'button';
  restart.textContent = S().restart;
  restart.addEventListener('click', () => {
    applySession(restartSession());
    state.output = null;
    const url = new URL(location.href.split('#')[0]!);
    url.searchParams.set('lang', state.lang);
    history.replaceState(null, '', url.toString());
    render();
    document.querySelector<HTMLButtonElement>('.intro .btn-primary')?.focus();
  });
  wrap.appendChild(restart);
  return wrap;
}

function matchCard(m: MatchOutput['primary'], label: string, primary: boolean): HTMLElement {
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
  const youLabel = s.you;
  const characterLabel = s.character;
  out.userVector.forEach((u, i) => {
    const axis = AXES[i]!;
    const c = primary[i] ?? 0;
    const row = el('div', 'axis-row');
    const name = el('div', 'axis-name');
    name.textContent = state.lang === 'fa' ? axis.nameFa : axis.nameEn;
    const bars = el('div', 'axis-bars');
    const userBar = makeBar(u, 'user', u >= 0);
    const characterBar = makeBar(c, 'char', c >= 0);
    bars.appendChild(userBar);
    bars.appendChild(characterBar);
    const poles = el('div', 'axis-poles');
    const neg = state.lang === 'fa' ? axis.negativeFa : axis.negativeEn;
    const pos = state.lang === 'fa' ? axis.positiveFa : axis.positiveEn;
    poles.innerHTML = html`<span>${neg}</span><span>${pos}</span>`;
    const numbers = el('div', 'axis-numbers');
    numbers.textContent = `${youLabel} ${isolate(numText(u))} · ${characterLabel} ${isolate(numText(c))}`;
    row.appendChild(name);
    row.appendChild(bars);
    row.appendChild(poles);
    row.appendChild(numbers);
    list.appendChild(row);
  });
  wrap.appendChild(list);
  const legend = el('p', 'axis-legend');
  legend.innerHTML = html`<span class="dot user"></span> ${youLabel} ·
    <span class="dot char"></span> ${characterLabel}`;
  wrap.appendChild(legend);
  return wrap;
}

function makeBar(value: number, kind: string, positive: boolean): HTMLElement {
  const bar = el('div', `bar ${kind} ${positive ? 'pos' : 'neg'}`);
  const pct = Math.min(50, (Math.abs(value) / 2) * 50);
  bar.style.setProperty('--w', `${pct}%`);
  // Decorative: the numeric line below each row conveys the same values.
  bar.setAttribute('aria-hidden', 'true');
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
    if (copyBtn.disabled) return;
    copyBtn.disabled = true;
    try {
      const url = currentShareUrl();
      try {
        await navigator.clipboard.writeText(url);
        toast(s.shareLinkCopied);
      } catch {
        linkInput.value = url;
        linkInput.hidden = false;
        linkInput.focus();
        linkInput.select();
        toast(s.copyManually);
      }
    } finally {
      copyBtn.disabled = false;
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
  preview.setAttribute('aria-label', s.cardPreview);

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
    void ogBlobEntry(out).promise; // prefetch the card in the new language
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
  dlBtn.addEventListener('click', async () => {
    if (dlBtn.disabled) return;
    dlBtn.disabled = true;
    try {
      await downloadCard(out, 'og');
    } finally {
      dlBtn.disabled = false;
    }
  });
  const storyBtn = el('button', 'btn');
  storyBtn.type = 'button';
  storyBtn.textContent = s.downloadCardStory;
  storyBtn.addEventListener('click', async () => {
    if (storyBtn.disabled) return;
    storyBtn.disabled = true;
    try {
      await downloadCard(out, 'story');
    } finally {
      storyBtn.disabled = false;
    }
  });
  dl.appendChild(dlBtn);
  dl.appendChild(storyBtn);
  wrap.appendChild(dl);

  // Social share: generated PNG + link through native sharing when supported; platform URL otherwise.
  const social = el('div', 'share-row');
  const shareText = shareLine(out);
  const shareUrl = shareHomeUrl();
  let sharing = false;
  const shareBusy = (): boolean => {
    if (sharing) return true;
    sharing = true;
    return false;
  };
  const socialLink = (label: string, href: string): HTMLAnchorElement => {
    const a = el('a', 'btn');
    a.textContent = label;
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.addEventListener('click', (event) => {
      // Keep modifier-clicks and middle-clicks as plain link opens.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (shareBusy()) return;
      void shareSocial(out, a.href).finally(() => {
        sharing = false;
      });
    });
    return a;
  };
  // Telegram renders a separate `url` parameter above the text; one text param keeps text first, link after.
  const tg = socialLink(
    s.shareTelegram,
    `https://t.me/share/url?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`,
  );
  const x = socialLink(
    s.shareX,
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
  );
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
  return interpolate(S().shareLine, { name });
}

interface OgBlobEntry {
  out: MatchOutput;
  lang: CardLang;
  promise: Promise<Blob | null>;
  blob: Blob | null;
  ready: boolean;
}

let ogCache: OgBlobEntry | null = null;

/** Prefetched OG PNG for one result + card language; failures resolve to null (never reject) and are not cached. */
function ogBlobEntry(out: MatchOutput): OgBlobEntry {
  if (ogCache && ogCache.out === out && ogCache.lang === state.cardLang) return ogCache;
  const lang = state.cardLang;
  const data = cardData(out);
  const entry: OgBlobEntry = { out, lang, blob: null, ready: false, promise: Promise.resolve(null) };
  entry.promise = (async (): Promise<Blob | null> => {
    try {
      const blob = await renderCardPng(data, lang, 'og', document.fonts);
      entry.blob = blob;
      entry.ready = true;
      return blob;
    } catch (err) {
      console.error(err);
      entry.ready = true;
      if (ogCache === entry) ogCache = null; // let a later click retry
      return null;
    }
  })();
  ogCache = entry;
  return entry;
}

function openShareIntent(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer');
}

interface SharePayload {
  title: string;
  text: string;
  fileName: string;
}

/**
 * Synchronous capability probe (still inside the click's user activation):
 * file sharing via the OS sheet when the prefetched blob is already here,
 * otherwise a dummy file of the same type decides the route before any await.
 */
function probeFileShare(entry: OgBlobEntry, fileName: string): boolean {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
  try {
    const probe = entry.ready && entry.blob ? entry.blob : new File([], fileName, { type: 'image/png' });
    const probeFile = probe instanceof File ? probe : new File([probe], fileName, { type: 'image/png' });
    return navigator.canShare({ files: [probeFile] });
  } catch {
    return false;
  }
}

async function tryNativeShare(blob: Blob, payload: SharePayload): Promise<'shared' | 'aborted' | 'unavailable'> {
  try {
    const file = new File([blob], payload.fileName, { type: 'image/png' });
    const data: ShareData = { title: payload.title, text: payload.text, files: [file] };
    if (!navigator.canShare(data)) return 'unavailable';
    await navigator.share(data);
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'aborted';
    console.error(err);
    return 'unavailable';
  }
}

/**
 * Put the card on the clipboard so it can be pasted into the post. Initiate
 * clipboard.write FIRST, while this document still has focus (the call is
 * synchronous even though its promise settles later), then open the intent
 * synchronously in the same task, then await the copy.
 */
async function shareCardToClipboard(blob: Blob, openIntent: () => void): Promise<void> {
  let copyPromise: Promise<void>;
  try {
    copyPromise = navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  } catch (err) {
    console.error(err);
    openIntent();
    return;
  }
  openIntent();
  try {
    await copyPromise;
    toast(S().cardImageCopied);
  } catch (err) {
    console.error(err);
  }
}

async function shareSocial(out: MatchOutput, fallbackUrl: string): Promise<void> {
  const entry = ogBlobEntry(out);
  const payload: SharePayload = {
    title: S().appTitle,
    text: `${shareLine(out)}\n${shareHomeUrl()}`,
    fileName: `arda-${out.primary.character.slug}-og.png`,
  };
  const canCopyImage = typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard?.write === 'function';
  const canNativeShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
  const fileShareAvailable = probeFileShare(entry, payload.fileName);
  const openIntent = (): void => openShareIntent(fallbackUrl);
  const tryShare = async (blob: Blob): Promise<boolean> => {
    const outcome = await tryNativeShare(blob, payload);
    return outcome === 'shared' || outcome === 'aborted';
  };

  // No way to bring the image along: open the intent right away.
  if (!canNativeShare && !canCopyImage) {
    openIntent();
    return;
  }

  // Ready blob + file sharing: share the image directly, in the click path.
  let blob: Blob | null = entry.ready ? entry.blob : null;
  if (blob && fileShareAvailable && (await tryShare(blob))) return;

  if (!blob) {
    // Pending prefetch: do NOT open the intent yet. Opening a tab can steal
    // focus and make clipboard.write reject with NotAllowedError
    // ("Document is not focused"). Await the blob while this document stays
    // focused, then initiate the copy and open the intent together below.
    // (The prefetch starts at result render, so this is normally already ready.)
    blob = await entry.promise;
    if (blob && fileShareAvailable && (await tryShare(blob))) return;
  }

  if (!blob) {
    openIntent();
    return;
  }

  if (canCopyImage) {
    await shareCardToClipboard(blob, openIntent);
    return;
  }

  openIntent();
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
  const top = sharedReasons(out.primary, 3).map((r) => characterPoleLabel(c, r.axisId, state.cardLang));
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
    toast(S().downloadFailed);
  }
}

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** Similarity percent; wrap in LTR isolate so % sits right of the number in Farsi (RTL). */
function fmtSimPct(pct: number, fa: boolean): string {
  const digits = fa ? toFaDigits(String(pct)) : String(pct);
  return isolate(digits + '%');
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}

let toastTimer: number | undefined;

function clearToast(): void {
  const toastEl = document.getElementById('toast');
  if (toastEl) toastEl.classList.remove('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = undefined;
}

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
  // Long messages (especially Farsi) need longer than a fixed 2.2s.
  const ms = Math.min(8000, Math.max(2200, msg.length * 50));
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), ms);
}

// ---------------------------------------------------------------------------
// init
// ---------------------------------------------------------------------------

function init(): void {
  // shareable link: #a=...
  const known = new Set(QUESTIONS.map((q) => q.id));
  const hashAnswers = readAnswersFromHash(location.hash).filter((a) => known.has(a.questionId));
  const outcome = openFromHash(sessionSnapshot(), hashAnswers, questionIds);
  applySession(outcome.state);
  if (outcome.kind === 'result') computeResult();
  render();
  if (outcome.kind === 'resume') toast(S().incompleteShareLink);
}

init();
