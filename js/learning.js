/* SCM Academy — learning and DS interface. No external runtime dependencies. */
(() => {
  'use strict';
  const STORE_KEY = 'scm-academy-learning-v1';
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const fresh = () => ({ version: 1, app: 'SCM Academy', progress: {}, examHistory: [], activeExam: null, practice: { topic: 'all', level: 'all', filter: 'all', id: null }, updatedAt: new Date().toISOString() });
  let state = fresh(), timer = null, current = null, storageOK = true, memoryLoaded = false;
  let practiceFeedback = null, importMessage = null, pendingAbandon = false, pendingReset = false;
  const pair = (fr, en) => ({ fr, en });
  const tr = v => v && typeof v === 'object' ? (v[current?.context?.lang || 'fr'] ?? v.fr ?? v.en ?? '') : String(v ?? '');
  const tx = (fr, en) => tr(pair(fr, en));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const node = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; if (text !== '') e.textContent = text; return e; };
  const append = (parent, ...kids) => { kids.filter(Boolean).forEach(k => parent.appendChild(k)); return parent; };
  const div = (cls = '', ...kids) => append(node('div', cls), ...kids);
  const p = (text, cls = '') => node('p', cls, text);
  const heading = (text, n = 2) => node(`h${n}`, 'section-title', text);
  const action = (label, fn, cls = 'btn btn-primary') => { const b = node('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const note = (text, kind = '') => { const e = node('div', `alert ${kind}`, text); e.setAttribute('role', kind === 'error' ? 'alert' : 'status'); return e; };
  const pretty = (x, digits = 2) => Number.isFinite(Number(x)) ? new Intl.NumberFormat(current?.context?.lang === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: digits }).format(Number(x)) : '—';
  function notify(message) { current?.context?.notify?.(message); }
  function save() {
    state.updatedAt = new Date().toISOString();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); storageOK = true; }
    catch (_) { storageOK = false; }
  }
  function validAnswer(v) { return typeof v === 'string' && v.length <= 240; }
  function validateImport(value, bank, strict = true) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1 || value.app !== 'SCM Academy') throw new Error(tx('Format de sauvegarde non reconnu.', 'Unrecognised backup format.'));
    const out = fresh(), ids = new Set(bank.exercises.map(e => e.id));
    if (!value.progress || typeof value.progress !== 'object' || Array.isArray(value.progress) || Object.keys(value.progress).length > 2000) throw new Error(tx('Historique de réponses invalide.', 'Invalid answer history.'));
    for (const [id, r] of Object.entries(value.progress)) {
      if (!ids.has(id)) { if (strict) throw new Error(tx('Cette sauvegarde contient des exercices inconnus.', 'This backup contains unknown exercises.')); else continue; }
      if (!r || typeof r !== 'object' || !Number.isInteger(r.hints) || r.hints < 0 || r.hints > 30 || typeof r.solutionSeen !== 'boolean' || !Array.isArray(r.attempts) || r.attempts.length > 50) throw new Error(tx('Données de progression invalides.', 'Invalid progress data.'));
      const attempts = r.attempts.map(a => {
        if (!a || typeof a.correct !== 'boolean' || typeof a.assisted !== 'boolean' || !validAnswer(a.answer) || typeof a.at !== 'string' || !Number.isFinite(Date.parse(a.at))) throw new Error(tx('Un essai est invalide.', 'An attempt is invalid.'));
        const checked = grade(bank.exercises.find(e => e.id === id), a.answer);
        return { correct: checked.valid && checked.correct, assisted: a.assisted, answer: a.answer, at: a.at };
      });
      out.progress[id] = { hints: r.hints, solutionSeen: r.solutionSeen, attempts };
    }
    const examIds = new Set(bank.exams.map(e => e.id));
    const cleanExam = (e, history = false) => {
      if (!e || !examIds.has(e.id) || !['timed', 'practice'].includes(e.mode) || !['active', 'submitted'].includes(e.status) || (history && e.status !== 'submitted')) throw new Error(tx('Session DS invalide.', 'Invalid DS session.'));
      if (!Number.isFinite(e.startedAt) || e.startedAt < 0 || e.startedAt > Date.now() + 60000 || typeof e.answers !== 'object' || !e.answers || Array.isArray(e.answers)) throw new Error(tx('Dates ou réponses DS invalides.', 'Invalid DS dates or answers.'));
      const form = bank.exams.find(x => x.id === e.id), itemIds = new Set(form.items.map(i => i.exerciseId)), answers = {};
      for (const [id, a] of Object.entries(e.answers)) { if (!itemIds.has(id) || !validAnswer(a)) throw new Error(tx('Réponse DS invalide.', 'Invalid DS answer.')); answers[id] = a; }
      const duration = form.duration * 60000;
      if (e.mode === 'timed' && (!Number.isFinite(e.deadline) || Math.abs(e.deadline - e.startedAt - duration) > 1000)) throw new Error(tx('Durée DS invalide.', 'Invalid DS duration.'));
      if (e.status === 'submitted' && (!Number.isFinite(e.submittedAt) || e.submittedAt < e.startedAt || e.submittedAt > Date.now() + 60000)) throw new Error(tx('Date de remise invalide.', 'Invalid submission date.'));
      const end = e.status === 'submitted' ? e.submittedAt : Date.now() + 60000;
      if (e.pausedAt !== null && e.pausedAt !== undefined && (e.mode !== 'practice' || !Number.isFinite(e.pausedAt) || e.pausedAt < e.startedAt || e.pausedAt > end)) throw new Error(tx('Date de pause invalide.', 'Invalid pause date.'));
      if (!Number.isFinite(e.pausedMs) || e.pausedMs < 0 || e.pausedMs > (e.pausedAt || end) - e.startedAt) throw new Error(tx('Durée de pause invalide.', 'Invalid paused duration.'));
      return { id: e.id, mode: e.mode, status: e.status, startedAt: e.startedAt, deadline: e.mode === 'timed' ? e.deadline : null, answers, pausedAt: e.mode === 'practice' && Number.isFinite(e.pausedAt) ? e.pausedAt : null, pausedMs: Number.isFinite(e.pausedMs) && e.pausedMs >= 0 ? e.pausedMs : 0, submittedAt: e.status === 'submitted' ? e.submittedAt : null, expired: !!e.expired };
    };
    if (!Array.isArray(value.examHistory) || value.examHistory.length > 50) throw new Error(tx('Historique DS invalide.', 'Invalid DS history.'));
    out.examHistory = value.examHistory.map(e => cleanExam(e, true));
    out.activeExam = value.activeExam ? cleanExam(value.activeExam) : null;
    const q = value.practice || {};
    const topics = new Set(['all', ...bank.topics.map(t => t.id)]);
    out.practice = { topic: topics.has(q.topic) ? q.topic : 'all', level: ['all', '1', '2', '3'].includes(String(q.level)) ? String(q.level) : 'all', filter: ['all', 'new', 'mistakes', 'unaided'].includes(q.filter) ? q.filter : 'all', id: ids.has(q.id) ? q.id : null };
    return out;
  }
  function load(bank) {
    if (memoryLoaded) return;
    memoryLoaded = true;
    try { const raw = localStorage.getItem(STORE_KEY); if (raw && raw.length <= MAX_IMPORT_BYTES) state = validateImport(JSON.parse(raw), bank, false); }
    catch (_) { storageOK = false; }
  }
  const record = id => state.progress[id] || { hints: 0, solutionSeen: false, attempts: [] };
  const first = id => record(id).attempts[0];
  const independent = id => !!first(id)?.correct && !first(id)?.assisted;
  const needsReview = id => !!first(id) && !independent(id);
  const getExercise = id => current.context.bank.exercises.find(e => e.id === id);
  const topicTitle = id => tr(current.context.bank.topics.find(t => t.id === id)?.title || id);
  function touch(id) { if (!state.progress[id]) state.progress[id] = { hints: 0, solutionSeen: false, attempts: [] }; return state.progress[id]; }
  function parseNumber(raw) {
    if (typeof raw !== 'string' || raw.length > 240) return NaN;
    const s = raw.trim().replace(/[\u00a0\u202f ]/g, '').replace(',', '.');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)) return NaN;
    return Number(s);
  }
  function grade(ex, answer) {
    if (ex.kind === 'choice') return { valid: /^\d+$/.test(String(answer)) && Number(answer) < ex.choices.length, correct: String(answer) !== '' && Number(answer) === ex.answer };
    const value = parseNumber(String(answer));
    return { valid: Number.isFinite(value), correct: Number.isFinite(value) && Math.abs(value - ex.answer) <= Math.max(0, ex.tolerance || 0) + 1e-9 };
  }
  function answerText(ex) { return ex.kind === 'choice' ? tr(ex.choices[ex.answer]) : `${pretty(ex.answer, 6)}${tr(ex.unit) ? ' ' + tr(ex.unit) : ''}`; }
  function stats(exercises = current.context.bank.exercises) {
    const attempted = exercises.filter(e => first(e.id)).length;
    const unaided = exercises.filter(e => independent(e.id)).length;
    const reviewed = exercises.filter(e => needsReview(e.id)).length;
    const studied = exercises.filter(e => record(e.id).solutionSeen || record(e.id).hints).length;
    return { total: exercises.length, attempted, unaided, reviewed, studied };
  }
  function metric(label, value, help = '') { return div('metric', p(value, 'metric-value'), p(label), help ? p(help, 'small muted') : null); }
  function progressBar(value, total, label) {
    const outer = div('progressbar'); outer.setAttribute('role', 'progressbar'); outer.setAttribute('aria-label', label); outer.setAttribute('aria-valuemin', '0'); outer.setAttribute('aria-valuemax', String(total || 1)); outer.setAttribute('aria-valuenow', String(value));
    const inner = div('progressbar-fill'); inner.style.width = `${total ? 100 * value / total : 0}%`; inner.style.height = '100%'; inner.style.background = 'var(--teal, #087f8c)'; outer.style.height = '12px'; outer.style.background = '#e2e8f0'; outer.style.borderRadius = '99px'; outer.style.overflow = 'hidden'; outer.append(inner); return outer;
  }
  function selectField(label, options, value, onChange) {
    const field = node('label', 'field'), s = node('select'); s.setAttribute('aria-label', label);
    options.forEach(([v, title]) => { const o = node('option', '', title); o.value = v; s.append(o); });
    s.value = value; s.addEventListener('change', () => onChange(s.value)); return append(field, node('span', '', label), s);
  }
  function topicStats() { return current.context.bank.topics.map(topic => ({ ...topic, ...stats(current.context.bank.exercises.filter(e => e.topic === topic.id)) })); }
  function rerender() { if (current) render(current.page, current.container, current.context); }
  function go(page) { current.context.navigate(page); }
  function openPractice(topic = 'all', filter = 'all') { state.practice = { topic, filter, level: 'all', id: null }; practiceFeedback = null; save(); go('practice'); }
  function home(root) {
    const bank = current.context.bank, s = stats();
    append(root, heading(tx('Votre atelier SCM', 'Your SCM learning studio'), 1), p(tx('Manipuler, expliquer, calculer, puis refaire sans aide. Un parcours progressif pour préparer le DS.', 'Explore, explain, calculate, then solve again without help. A progressive route towards the DS.'), 'muted'));
    append(root, div('metrics', metric(tx('Exercices disponibles', 'Available exercises'), String(s.total)), metric(tx('Premiers essais réussis sans aide', 'First attempts correct without help'), `${s.unaided}/${s.total}`), metric(tx('À retravailler', 'To revisit'), String(s.reviewed)), metric(tx('DS blancs', 'Mock DS papers'), String(bank.exams.length))));
    const start = div('card stack', heading(tx('Commencer la séance', 'Start your session'), 3), p(tx('Choisissez un petit objectif : comprendre une idée, réussir trois calculs, puis expliquer le résultat avec son unité.', 'Choose a small goal: understand an idea, solve three calculations, then explain the result with its unit.')));
    append(start, div('toolbar', action(tx('Reprendre les exercices', 'Resume practice'), () => go('practice')), action(tx('Revoir mes erreurs', 'Review my mistakes'), () => openPractice('all', 'mistakes'), 'btn btn-outline'), action(tx('Faire un DS blanc', 'Take a mock DS'), () => go('exam'), 'btn btn-outline'))); root.append(start);
    append(root, heading(tx('Parcours de révision', 'Revision path')));
    const cards = div('grid-two');
    topicStats().forEach((topic, i) => {
      const box = div('card stack', p(`${String(i + 1).padStart(2, '0')} · ${tr(topic.title)}`, 'chip'), heading(tr(topic.title), 3), p(tx(`${topic.unaided} réussite(s) indépendante(s) sur ${topic.total} exercices · ${topic.attempted} tenté(s)`, `${topic.unaided} independent first-attempt success(es) out of ${topic.total} exercises · ${topic.attempted} attempted`), 'small'), progressBar(topic.unaided, topic.total, tr(topic.title)));
      append(box, action(tx('Travailler ce thème', 'Study this topic'), () => openPractice(topic.id), 'btn btn-outline')); cards.append(box);
    }); root.append(cards);
    append(root, div('card', heading(tx('Une préparation en trois temps', 'A three-stage preparation'), 3), p(tx('1. Niveau 1 : identifier les données, les symboles et les unités. 2. Niveau 2 : appliquer la méthode et contrôler le calcul. 3. Niveau 3 : comparer, justifier et repérer les hypothèses.', '1. Level 1: identify data, symbols and units. 2. Level 2: apply the method and check the calculation. 3. Level 3: compare, justify and identify assumptions.')), p(tx('Les résultats montrent vos acquis dans cette banque. Ils ne prédisent pas la note d’un autre examen. Le DS conserve sa propre grille et ses consignes.', 'Results show achievement on this bank. They do not predict the mark on another examination. The DS retains its own rubric and instructions.'), 'small muted')));
  }
  function filteredExercises() {
    const q = state.practice;
    return current.context.bank.exercises.filter(e => (q.topic === 'all' || e.topic === q.topic) && (q.level === 'all' || String(e.level) === q.level) && ((practiceFeedback?.id === e.id && q.id === e.id) || ((q.filter !== 'new' || !first(e.id)) && (q.filter !== 'mistakes' || needsReview(e.id)) && (q.filter !== 'unaided' || independent(e.id)))));
  }
  function answerControl(ex, value = '', onChange = () => {}, name = 'practice-answer') {
    const wrap = div('stack'); let read;
    if (ex.kind === 'choice') {
      const fieldset = node('fieldset', 'exercise-options'); const legend = node('legend', '', tx('Choisissez une réponse', 'Choose one answer')); fieldset.append(legend);
      const options = [];
      ex.choices.forEach((choice, i) => {
        const label = node('label', 'exercise-option'), input = node('input'); input.type = 'radio'; input.name = name; input.value = String(i); input.checked = String(value) === String(i); input.addEventListener('change', () => onChange(input.value)); options.push(input);
        append(label, input, node('span', '', tr(choice))); fieldset.append(label);
      }); wrap.append(fieldset); read = () => options.find(i => i.checked)?.value ?? '';
    } else {
      const label = node('label', 'field'), input = node('input'); input.type = 'text'; input.inputMode = 'decimal'; input.autocomplete = 'off'; input.maxLength = 240; input.value = value;
      input.setAttribute('aria-label', `${tx('Votre réponse', 'Your answer')} ${tr(ex.unit)}`); input.placeholder = tx('Ex. 28,84', 'E.g. 28.84'); input.addEventListener('input', () => onChange(input.value));
      append(label, node('span', '', `${tx('Votre réponse', 'Your answer')}${tr(ex.unit) ? ` (${tr(ex.unit)})` : ''}`), input); wrap.append(label);
      wrap.append(p(ex.tolerance > 0 ? tx(`Tolérance numérique : ± ${pretty(ex.tolerance, 6)}. Une virgule ou un point décimal sont acceptés.`, `Numerical tolerance: ± ${pretty(ex.tolerance, 6)}. A decimal comma or decimal point is accepted.`) : tx('Réponse exacte attendue. Vérifiez l’unité et la règle d’arrondi.', 'An exact answer is expected. Check the unit and the rounding rule.'), 'small muted'));
      read = () => input.value;
    }
    return { element: wrap, read };
  }
  function solution(ex) {
    const box = div('card stack'); box.append(heading(tx('Correction expliquée', 'Worked solution'), 3));
    const steps = node('ol', 'solution-steps'); (ex.steps || []).forEach(s => steps.append(node('li', '', tr(s)))); box.append(steps);
    box.append(p(`${tx('Résultat', 'Result')} : ${answerText(ex)}`, 'answer-result'));
    if (ex.misconception) box.append(note(`${tx('Point de vigilance', 'Watch out')} : ${tr(ex.misconception)}`));
    return box;
  }
  function practice(root) {
    append(root, heading(tx('Exercices guidés', 'Guided practice'), 1), p(tx('Essayez avant de demander un indice. Les indices et les corrigés restent disponibles ; les réussites avec aide sont suivies séparément.', 'Try before asking for a hint. Hints and solutions remain available; assisted successes are tracked separately.'), 'muted'));
    const update = (key, value) => { state.practice[key] = value; state.practice.id = null; practiceFeedback = null; save(); rerender(); };
    const q = state.practice;
    root.append(div('toolbar', selectField(tx('Thème', 'Topic'), [['all', tx('Tous les thèmes', 'All topics')], ...current.context.bank.topics.map(t => [t.id, tr(t.title)])], q.topic, v => update('topic', v)), selectField(tx('Niveau', 'Level'), [['all', tx('Tous les niveaux', 'All levels')], ['1', tx('1 · Fondations', '1 · Foundations')], ['2', tx('2 · Application', '2 · Application')], ['3', tx('3 · Raisonnement', '3 · Reasoning')]], q.level, v => update('level', v)), selectField(tx('Afficher', 'Show'), [['all', tx('Tous', 'All')], ['new', tx('Non tentés', 'Not attempted')], ['mistakes', tx('À retravailler', 'To revisit')], ['unaided', tx('Réussis sans aide', 'Correct without help')]], q.filter, v => update('filter', v))));
    const list = filteredExercises();
    if (!list.length) { root.append(note(tx('Aucun exercice pour ces filtres. Changez le niveau ou affichez tous les exercices.', 'No exercises match these filters. Change the level or show all exercises.'))); return; }
    let index = list.findIndex(e => e.id === q.id); if (index < 0) index = 0;
    const ex = list[index]; q.id = ex.id; save();
    const r = record(ex.id), form = node('form', 'card stack'); form.noValidate = true;
    const status = first(ex.id) ? independent(ex.id) ? tx('Premier essai réussi sans aide', 'First attempt correct without help') : tx('À consolider sur une nouvelle variante', 'Consolidate with a fresh variant') : r.hints || r.solutionSeen ? tx('Étudié avec aide', 'Studied with help') : tx('Nouveau', 'New');
    append(form, p(`${topicTitle(ex.topic)} · ${tx('Niveau', 'Level')} ${ex.level} · ${index + 1}/${list.length} · ${status}`, 'chip'), heading(tr(ex.title), 3), p(tr(ex.prompt), 'exercise-prompt'));
    const draft = practiceFeedback?.id === ex.id ? practiceFeedback.answer : '';
    const controls = answerControl(ex, draft); form.append(controls.element);
    const check = node('button', 'btn btn-primary', tx('Vérifier ma réponse', 'Check my answer')); check.type = 'submit';
    form.addEventListener('submit', event => {
      event.preventDefault(); const answer = controls.read(), result = grade(ex, answer);
      if (!result.valid) { practiceFeedback = { id: ex.id, answer, invalid: true }; rerender(); return; }
      const currentRecord = touch(ex.id); const attempt = { answer, correct: result.correct, assisted: currentRecord.hints > 0 || currentRecord.solutionSeen, at: new Date().toISOString() };
      if (currentRecord.attempts.length < 50) currentRecord.attempts.push(attempt);
      practiceFeedback = { id: ex.id, answer, correct: result.correct, assisted: attempt.assisted, first: currentRecord.attempts.length === 1 }; save(); rerender();
    });
    const solutionShown = r.solutionSeen && !(practiceFeedback?.id === ex.id && practiceFeedback.hideSolution);
    form.append(div('toolbar', check, action(tx(`Indice ${Math.min(r.hints + 1, ex.hints.length)}/${ex.hints.length}`, `Hint ${Math.min(r.hints + 1, ex.hints.length)}/${ex.hints.length}`), () => { const rec = touch(ex.id); rec.hints = Math.min(rec.hints + 1, ex.hints.length); practiceFeedback = { id: ex.id, answer: controls.read() }; save(); rerender(); }, 'btn btn-outline'), action(tx(solutionShown ? 'Masquer le corrigé' : 'Voir le corrigé', solutionShown ? 'Hide the solution' : 'Show worked solution'), () => { const rec = touch(ex.id); rec.solutionSeen = true; practiceFeedback = { id: ex.id, answer: controls.read(), hideSolution: solutionShown }; save(); rerender(); }, 'btn btn-outline')));
    if (practiceFeedback?.id === ex.id) {
      const f = practiceFeedback;
      if (f.invalid) form.append(note(tx('Saisissez un nombre valide ou choisissez une réponse. N’ajoutez pas l’unité dans le champ numérique.', 'Enter a valid number or choose an answer. Do not include the unit in the number field.'), 'error'));
      if (typeof f.correct === 'boolean') {
        const msg = f.correct ? (f.assisted ? tx('Calcul correct avec aide. Pour vérifier votre autonomie, essayez une autre variante sans indice.', 'Correct with help. To check your independence, try another variant without hints.') : f.first ? tx('Correct dès le premier essai, sans aide. Expliquez maintenant l’unité et le sens du résultat.', 'Correct on the first attempt without help. Now explain the unit and the meaning of the result.') : tx('Correction réussie. Le premier essai reste dans le bilan ; essayez une nouvelle variante pour confirmer.', 'Successful correction. The first attempt remains in the summary; try a new variant to confirm.')) : tx('Pas encore. Relisez la question, vérifiez la fenêtre de données, les unités et l’arrondi. Un indice peut vous aider.', 'Not yet. Read the question again and check the data window, units and rounding. A hint can help.');
        form.append(note(msg, f.correct ? 'success' : 'error'));
      }
    }
    for (let i = 0; i < Math.min(r.hints, ex.hints.length); i++) form.append(note(`${tx('Indice', 'Hint')} ${i + 1} : ${tr(ex.hints[i])}`));
    root.append(form);
    if (r.solutionSeen && !(practiceFeedback?.id === ex.id && practiceFeedback.hideSolution)) root.append(solution(ex));
    const move = step => { const next = (index + step + list.length) % list.length; q.id = list[next].id; practiceFeedback = null; save(); rerender(); current.container.querySelector('form h3')?.focus?.(); };
    const variant = current.context.bank.exercises.filter(e => e.templateId === ex.templateId && e.id !== ex.id && !first(e.id));
    root.append(div('toolbar', action(tx('← Précédent', '← Previous'), () => move(-1), 'btn btn-outline'), action(tx('Au hasard', 'Random exercise'), () => { const options = list.filter(e => e.id !== ex.id); q.id = (options[Math.floor(Math.random() * options.length)] || ex).id; practiceFeedback = null; save(); rerender(); }, 'btn btn-outline'), variant.length ? action(tx('Nouvelle variante', 'Fresh variant'), () => { q.topic = ex.topic; q.filter = 'all'; q.level = 'all'; q.id = variant[0].id; practiceFeedback = null; save(); rerender(); }, 'btn btn-outline') : null, action(tx('Suivant →', 'Next →'), () => move(1))));
    root.append(p(tx('Une réponse donnée après un indice, après le corrigé ou après un premier essai erroné ne remplace jamais la réussite indépendante du premier essai.', 'An answer after a hint, a worked solution or an incorrect first attempt never replaces the independent first-attempt result.'), 'small muted'));
  }
  function examGrade(session) {
    const form = current.context.bank.exams.find(e => e.id === session.id);
    const rows = form.items.map(item => {
      const ex = getExercise(item.exerciseId), raw = session.answers[item.exerciseId] ?? '', result = grade(ex, raw);
      return { exercise: ex, answer: raw, correct: result.valid && result.correct, earned: result.valid && result.correct ? item.points : 0, points: item.points };
    });
    return { rows, score: rows.reduce((a, r) => a + r.earned, 0), total: rows.reduce((a, r) => a + r.points, 0) };
  }
  function finishExam(expired = false) {
    const s = state.activeExam;
    if (!s || s.status !== 'active') return;
    expired = expired || (s.mode === 'timed' && Date.now() >= s.deadline);
    s.status = 'submitted'; s.submittedAt = expired && s.mode === 'timed' ? s.deadline : Date.now(); s.expired = expired;
    state.examHistory.push(JSON.parse(JSON.stringify(s))); state.examHistory = state.examHistory.slice(-50); save();
    notify(expired ? tx('Temps écoulé : le DS a été remis automatiquement.', 'Time is up: the DS was submitted automatically.') : tx('DS remis. Le corrigé et le bilan sont disponibles.', 'DS submitted. Solutions and the summary are available.'));
    if (current.page === 'exam') rerender();
  }
  const clockText = seconds => { const s = Math.max(0, Math.floor(seconds)); return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`; };
  function elapsed(session) { return ((session.pausedAt || (session.status === 'submitted' ? session.submittedAt : Date.now())) - session.startedAt - session.pausedMs) / 1000; }
  function updateTimer() {
    const s = state.activeExam; if (!s || s.status !== 'active') return;
    const remaining = s.mode === 'timed' ? (s.deadline - Date.now()) / 1000 : elapsed(s);
    const el = current?.container?.querySelector('[data-exam-clock]');
    if (el) { el.textContent = clockText(remaining); el.classList.toggle('error', s.mode === 'timed' && remaining < 300); }
    if (s.mode === 'timed' && remaining <= 0) finishExam(true);
  }
  function exam(root) {
    const bank = current.context.bank;
    append(root, heading(tx('DS blancs', 'Mock DS examinations'), 1), p(tx('Quatre sujets pour s’entraîner au raisonnement, aux calculs et à l’interprétation. Chaque sujet affiche son barème.', 'Four papers to practise reasoning, calculation and interpretation. Each paper displays its marking scheme.'), 'muted'));
    root.append(note(tx('Outil d’autoévaluation pédagogique : les réponses sont incluses dans l’application. Ce n’est pas une plateforme d’examen surveillé. La note automatique attribue les points à la réponse finale ; elle ne note pas votre démarche écrite.', 'Learning self-assessment tool: answers are included in the application. This is not an invigilated assessment platform. Automatic marking awards points for the final answer; it does not assess your written reasoning.')));
    const session = state.activeExam;
    if (!session || session.status === 'submitted') {
      if (session?.status === 'submitted') renderExamResult(root, session);
      const forms = div('grid-two');
      bank.exams.forEach(form => {
        const card = div('card stack', heading(tr(form.title), 3), p(`${form.duration} min · ${form.totalPoints} ${tx('points', 'points')} · ${form.items.length} ${tx('questions', 'questions')}`, 'chip'), p(tr(form.caseContext)));
        const start = mode => {
          const now = Date.now(); state.activeExam = { id: form.id, mode, status: 'active', startedAt: now, deadline: mode === 'timed' ? now + form.duration * 60000 : null, answers: {}, pausedAt: null, pausedMs: 0, submittedAt: null, expired: false }; pendingAbandon = false; save(); rerender();
        };
        card.append(div('toolbar', action(tx('Démarrer · chronométré', 'Start · timed'), () => start('timed')), action(tx('Entraînement sans limite', 'Practice · no time limit'), () => start('practice'), 'btn btn-outline'))); forms.append(card);
      }); root.append(forms);
      root.append(p(tx('Mode chronométré : 60 minutes, sans pause ; changer de page ou recharger ne remet pas le compteur à zéro. Mode entraînement : temps libre et pause possible. Les indices sont masqués dans les deux modes jusqu’à la remise.', 'Timed mode: 60 minutes, no pause; changing pages or reloading does not reset the timer. Practice mode: no time limit and pausing is available. Hints are hidden in both modes until submission.'), 'small muted')); return;
    }
    const form = bank.exams.find(f => f.id === session.id), tally = Object.values(session.answers).filter(a => String(a).trim() !== '').length;
    const clock = p('', 'metric-value'); clock.dataset.examClock = 'true'; clock.setAttribute('aria-label', session.mode === 'timed' ? tx('Temps restant', 'Time remaining') : tx('Temps de travail', 'Working time'));
    const banner = div('card stack exam-banner', heading(tr(form.title), 3), div('metrics', metric(tx('Réponses enregistrées', 'Answers saved'), `${tally}/${form.items.length}`), div('metric', clock, p(session.mode === 'timed' ? tx('Temps restant', 'Time remaining') : tx('Temps de travail', 'Working time')))), p(tr(form.caseContext)));
    const tools = div('toolbar');
    if (session.mode === 'practice') tools.append(action(session.pausedAt ? tx('Reprendre', 'Resume') : tx('Mettre en pause', 'Pause'), () => { if (session.pausedAt) { session.pausedMs += Date.now() - session.pausedAt; session.pausedAt = null; } else session.pausedAt = Date.now(); save(); rerender(); }, 'btn btn-outline'));
    tools.append(action(tx('Remettre le DS', 'Submit DS'), () => finishExam()));
    tools.append(action(tx('Abandonner', 'Abandon'), () => { pendingAbandon = !pendingAbandon; rerender(); }, 'btn btn-outline')); banner.append(tools);
    if (pendingAbandon) {
      banner.append(note(tx('Abandonner efface cette session en cours. Les autres résultats sont conservés.', 'Abandoning deletes this unfinished session. Other results are retained.')));
      banner.append(div('toolbar', action(tx('Confirmer l’abandon', 'Confirm abandonment'), () => { state.activeExam = null; pendingAbandon = false; save(); rerender(); }, 'btn btn-outline'), action(tx('Continuer le DS', 'Continue DS'), () => { pendingAbandon = false; rerender(); })));
    }
    root.append(banner);
    if (session.pausedAt) { root.append(note(tx('Séance en pause. Reprenez pour afficher les questions et répondre.', 'Session paused. Resume to view and answer the questions.'))); return; }
    form.items.forEach((item, index) => {
      const ex = getExercise(item.exerciseId), card = div('card stack', p(`${tx('Question', 'Question')} ${index + 1} · ${pretty(item.points)} ${tx('points', 'points')}`, 'chip'), heading(tr(ex.title), 3), p(tr(ex.prompt), 'exercise-prompt'));
      const c = answerControl(ex, session.answers[ex.id] || '', value => { if (session.status !== 'active') return; if (session.mode === 'timed' && Date.now() >= session.deadline) { finishExam(true); return; } session.answers[ex.id] = value; save(); const count = Object.values(session.answers).filter(a => String(a).trim() !== '').length; const countEl = banner.querySelector('.metric-value'); if (countEl) countEl.textContent = `${count}/${form.items.length}`; }, `ds-${ex.id}`);
      card.append(c.element); root.append(card);
    });
    root.append(div('toolbar', action(tx('Remettre et voir le corrigé', 'Submit and view solutions'), () => finishExam())));
  }
  function renderExamResult(root, session) {
    const result = examGrade(session), title = current.context.bank.exams.find(e => e.id === session.id).title;
    const summary = div('card stack', heading(`${tr(title)} · ${tx('Bilan', 'Results')}`, 3), div('metrics', metric(tx('Score automatique', 'Automatic score'), `${pretty(result.score)}/${pretty(result.total)}`), metric(tx('Questions réussies', 'Correct answers'), `${result.rows.filter(r => r.correct).length}/${result.rows.length}`), metric(tx('Temps de travail', 'Working time'), clockText(elapsed(session)))), p(session.expired ? tx('Remise automatique à la fin du temps autorisé.', 'Automatically submitted at the end of the allowed time.') : tx('Les points ci-dessous concernent les réponses finales. Comparez aussi votre raisonnement au corrigé.', 'The points below concern final answers. Also compare your reasoning with the worked solution.')));
    const topicRows = current.context.bank.topics.map(t => { const rows = result.rows.filter(r => r.exercise.topic === t.id); return { topic: t, points: rows.reduce((a, r) => a + r.points, 0), earned: rows.reduce((a, r) => a + r.earned, 0) }; }).filter(x => x.points);
    const list = node('ul'); topicRows.forEach(r => { const item = node('li', '', `${tr(r.topic.title)} : ${pretty(r.earned)}/${pretty(r.points)}. `); if (r.earned < r.points) item.append(action(tx('Revoir ce thème', 'Review this topic'), () => openPractice(r.topic.id), 'btn btn-outline')); list.append(item); }); summary.append(list); root.append(summary);
    const details = node('details', 'card'); details.append(node('summary', '', tx('Afficher toutes les corrections détaillées', 'View all detailed solutions')));
    details.addEventListener('toggle', () => { if (details.open) { result.rows.forEach(r => { touch(r.exercise.id).solutionSeen = true; }); save(); } });
    result.rows.forEach((r, i) => {
      const box = div('stack', heading(`${i + 1}. ${tr(r.exercise.title)} · ${pretty(r.earned)}/${pretty(r.points)}`, 3), p(tr(r.exercise.prompt)), note(`${tx('Votre réponse', 'Your answer')} : ${r.answer === '' ? tx('Non répondue', 'Unanswered') : r.exercise.kind === 'choice' ? tr(r.exercise.choices[Number(r.answer)] || r.answer) : r.answer}. ${tx('Réponse attendue', 'Expected answer')} : ${answerText(r.exercise)}`, r.correct ? 'success' : 'error'), solution(r.exercise));
      details.append(box);
    }); root.append(details);
  }
  function exportProgress() {
    const data = JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
    if (current.context.download) current.context.download('SCM_Academy_progress.json', data, 'application/json');
    else { const a = node('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = 'SCM_Academy_progress.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500); }
  }
  function progress(root) {
    const bank = current.context.bank, s = stats();
    append(root, heading(tx('Mon parcours', 'My learning progress'), 1), p(tx('La maîtrise affichée repose sur le premier essai, avant tout indice ou corrigé. Un nouvel essai sert à apprendre ; une nouvelle variante sert à vérifier.', 'Displayed mastery is based on the first attempt, before any hint or solution. A retry helps learning; a fresh variant checks independence.'), 'muted'));
    root.append(div('metrics', metric(tx('Exercices tentés', 'Exercises attempted'), `${s.attempted}/${s.total}`), metric(tx('Réussites indépendantes', 'Independent first-attempt successes'), `${s.unaided}/${s.total}`), metric(tx('À retravailler', 'To revisit'), String(s.reviewed)), metric(tx('Étudiés avec des ressources', 'Studied using help'), String(s.studied))));
    const table = node('table'), head = node('thead'), hr = node('tr'); [tx('Thème', 'Topic'), tx('Tentés', 'Attempted'), tx('Sans aide au premier essai', 'Unaided first attempts'), tx('À revoir', 'To revisit')].forEach(t => hr.append(node('th', '', t))); head.append(hr); table.append(head); const body = node('tbody');
    topicStats().forEach(t => { const row = node('tr'); [tr(t.title), `${t.attempted}/${t.total}`, `${t.unaided}/${t.total}`, String(t.reviewed)].forEach(v => row.append(node('td', '', v))); body.append(row); }); table.append(body); const tableWrap = div('card'); tableWrap.style.overflowX = 'auto'; tableWrap.append(table); root.append(tableWrap);
    const suggestions = topicStats().filter(t => t.attempted || t.studied).sort((a, b) => (a.unaided / a.total) - (b.unaided / b.total)).slice(0, 3);
    const recommendation = div('card stack', heading(tx('Prochaine étape', 'Next step'), 3));
    if (!s.attempted) recommendation.append(p(tx('Commencez par trois exercices de niveau 1. Notez les unités avant de calculer.', 'Start with three level-1 exercises. Write the units before calculating.')));
    else if (s.reviewed) recommendation.append(p(tx('Reprenez une erreur avec le corrigé, expliquez la méthode à voix haute, puis choisissez une nouvelle variante sans aide.', 'Review one mistake using the solution, explain the method aloud, then choose a fresh variant without help.')));
    else recommendation.append(p(tx('Passez à un autre niveau ou lancez un DS blanc chronométré pour travailler le choix de la méthode.', 'Move to another level or start a timed mock DS to practise choosing the right method.')));
    recommendation.append(div('toolbar', action(tx('Mes erreurs', 'My mistakes'), () => openPractice('all', 'mistakes'), 'btn btn-outline'), ...suggestions.map(t => action(tr(t.title), () => openPractice(t.id), 'btn btn-outline')))); root.append(recommendation);
    const history = div('card stack', heading(tx('Historique des DS', 'DS history'), 3));
    if (!state.examHistory.length) history.append(p(tx('Aucun DS remis pour le moment.', 'No submitted DS yet.'), 'muted'));
    else state.examHistory.slice().reverse().forEach(session => { const g = examGrade(session), f = bank.exams.find(e => e.id === session.id), date = new Date(session.submittedAt).toLocaleString(current.context.lang === 'en' ? 'en-GB' : 'fr-FR'); history.append(div('toolbar', p(`${tr(f.title)} · ${pretty(g.score)}/${g.total} · ${session.mode === 'timed' ? tx('Chronométré', 'Timed') : tx('Temps libre', 'Untimed')} · ${date}`), action(tx('Voir le corrigé', 'View solutions'), () => { if (state.activeExam?.status === 'active') { notify(tx('Terminez d’abord le DS en cours pour consulter un ancien corrigé.', 'Finish the active DS before opening an earlier solution.')); return; } state.activeExam = JSON.parse(JSON.stringify(session)); save(); go('exam'); }, 'btn btn-outline'))); }); root.append(history);
    const backup = div('card stack', heading(tx('Sauvegarder mon travail', 'Back up my work'), 3), p(tx('Le navigateur conserve la progression sur cet appareil lorsque le stockage est autorisé. Exportez un fichier JSON avant de changer d’appareil ou de relancer un environnement Colab.', 'The browser retains progress on this device when storage is allowed. Export a JSON backup before changing devices or restarting a Colab environment.')));
    const input = node('input'); input.type = 'file'; input.accept = '.json,application/json'; input.setAttribute('aria-label', tx('Importer une sauvegarde JSON', 'Import a JSON backup'));
    input.addEventListener('change', async () => {
      const file = input.files?.[0]; if (!file) return;
      try { if (file.size > MAX_IMPORT_BYTES) throw new Error(tx('Le fichier dépasse 2 Mo.', 'The file is larger than 2 MB.')); const candidate = validateImport(JSON.parse(await file.text()), bank); state = candidate; practiceFeedback = null; save(); importMessage = { ok: true, text: tx('Sauvegarde importée. Les réponses et les sessions ont été vérifiées.', 'Backup imported. Answers and sessions were validated.') }; }
      catch (error) { importMessage = { ok: false, text: `${tx('Import impossible', 'Import failed')} : ${error.message}` }; } rerender();
    });
    backup.append(div('toolbar', action(tx('Exporter ma progression', 'Export my progress'), exportProgress), input));
    if (importMessage) backup.append(note(importMessage.text, importMessage.ok ? 'success' : 'error'));
    backup.append(p(tx('Importer remplace la progression actuellement affichée. Exportez-la d’abord si vous souhaitez la conserver. Les sauvegardes sont des fichiers personnels modifiables, pas des relevés de notes certifiés.', 'Importing replaces the displayed progress. Export it first if you want to keep it. Backups are editable personal files, not certified grade reports.'), 'small muted'));
    backup.append(action(tx('Réinitialiser la progression', 'Reset progress'), () => { pendingReset = !pendingReset; rerender(); }, 'btn btn-outline'));
    if (pendingReset) backup.append(div('stack', note(tx('Cette action efface tous vos essais et DS enregistrés dans ce navigateur. Exportez avant de continuer.', 'This deletes all attempts and DS results saved in this browser. Export before continuing.')), div('toolbar', action(tx('Effacer ma progression', 'Delete my progress'), () => { state = fresh(); practiceFeedback = null; pendingReset = false; importMessage = null; save(); rerender(); }, 'btn btn-outline'), action(tx('Conserver', 'Keep progress'), () => { pendingReset = false; rerender(); }))));
    root.append(backup);
  }
  const formulaCards = [
    { title: pair('Avant de calculer : unités, pourcentages, arrondis', 'Before calculating: units, percentages, rounding'), formula: '5 % = 0,05 ; √(a × a) = a si a ≥ 0', terms: pair('Écrivez les données et leurs unités. Convertissez les pourcentages en nombres décimaux. Conservez des décimales pendant le calcul, puis arrondissez le résultat final.', 'Write each datum with its unit. Convert percentages to decimals. Keep decimal precision during calculation and round the final result.'), example: pair('Un coût annuel de stockage de 20 % pour un article à 5 € donne h = 0,20 × 5 = 1 €/unité/an. Pour un seuil qui doit être au moins 215,40, choisir 216 unités.', 'An annual carrying rate of 20% for an item costing €5 gives h = 0.20 × 5 = €1/unit/year. For a threshold that must be at least 215.40, choose 216 units.'), pitfall: pair('L’arrondi supérieur d’un seuil protège le niveau demandé. Pour une quantité économique entière, comparez les coûts des quantités admissibles voisines.', 'Rounding a threshold up protects the requested level. For an integer economic lot, compare costs at neighbouring feasible quantities.') },
    { title: pair('Moyenne mobile simple', 'Simple moving average'), formula: 'Fₜ₊₁ = (yₜ + yₜ₋₁ + … + yₜ₋ₙ₊₁) / n', terms: pair('yₜ : demande observée à la période t ; n : nombre de périodes passées utilisées ; Fₜ₊₁ : prévision de la prochaine période. Les observations et la prévision ont la même unité.', 'yₜ: observed demand in period t; n: number of past periods used; Fₜ₊₁: forecast for the next period. Observations and forecast have the same unit.'), example: pair('Pour prévoir juillet à partir d’avril, mai et juin : (15 + 16 + 19)/3 = 16,67. La valeur réelle de juillet ne fait pas partie du calcul.', 'To forecast July from April, May and June: (15 + 16 + 19)/3 = 16.67. Actual July demand is not part of the calculation.'), pitfall: pair('Une grande fenêtre lisse davantage, mais peut réagir lentement à une rupture ou une tendance.', 'A larger window smooths more, but may react slowly to a level shift or trend.') },
    { title: pair('Moyenne mobile pondérée', 'Weighted moving average'), formula: 'Fₜ₊₁ = w₀yₜ + w₁yₜ₋₁ + … ; Σw = 1', terms: pair('Les poids sont non négatifs. w₀ s’applique ici à la valeur la plus récente. Vérifiez l’ordre indiqué dans l’énoncé.', 'Weights are nonnegative. Here w₀ applies to the most recent observation. Check the order specified in the question.'), example: pair('Décembre : 0,60 × 30 + 0,28 × 28 + 0,12 × 25 = 28,84. Vérification : 0,60 + 0,28 + 0,12 = 1.', 'December: 0.60 × 30 + 0.28 × 28 + 0.12 × 25 = 28.84. Check: 0.60 + 0.28 + 0.12 = 1.'), pitfall: pair('Une prévision plus élevée n’est pas nécessairement plus précise. Il faut des observations réelles de périodes comparables pour juger la précision.', 'A higher forecast is not necessarily more accurate. Actual observations on comparable periods are needed to assess accuracy.') },
    { title: pair('Lissage exponentiel simple', 'Simple exponential smoothing'), formula: 'ℓₜ = αyₜ + (1 − α)ℓₜ₋₁ ; Fₜ₊₁ = ℓₜ', terms: pair('α entre 0 et 1 règle la réaction ; ℓₜ est le niveau actualisé. Dans les démonstrations, le niveau initial est la première observation.', 'α between 0 and 1 controls responsiveness; ℓₜ is the updated level. In the demonstrations, the initial level is the first observation.'), example: pair('Avec α = 0,25, une demande de 120 et un niveau précédent de 100 : ℓₜ = 0,25 × 120 + 0,75 × 100 = 105.', 'With α = 0.25, demand 120 and previous level 100: ℓₜ = 0.25 × 120 + 0.75 × 100 = 105.'), pitfall: pair('Un α élevé suit rapidement les changements mais aussi le bruit. Le lissage simple ne représente pas explicitement une tendance.', 'A high α follows changes quickly but also follows noise. Simple smoothing does not explicitly model a trend.') },
    { title: pair('Holt : niveau et tendance', 'Holt: level and trend'), formula: 'ℓₜ = αyₜ + (1 − α)(ℓₜ₋₁ + bₜ₋₁)\nbₜ = β(ℓₜ − ℓₜ₋₁) + (1 − β)bₜ₋₁\nFₜ₊₁ = ℓₜ + bₜ', terms: pair('ℓ : niveau ; b : croissance par période ; α et β : paramètres entre 0 et 1. Actualisez d’abord le niveau, puis la tendance.', 'ℓ: level; b: growth per period; α and β: parameters between 0 and 1. Update the level first, then the trend.'), example: pair('ℓₜ₋₁ = 100, bₜ₋₁ = 5, yₜ = 110, α = 0,4 et β = 0,2 : ℓₜ = 107, bₜ = 5,4 et Fₜ₊₁ = 112,4.', 'ℓₜ₋₁ = 100, bₜ₋₁ = 5, yₜ = 110, α = 0.4 and β = 0.2: ℓₜ = 107, bₜ = 5.4 and Fₜ₊₁ = 112.4.'), pitfall: pair('Pour prévoir avant d’observer yₜ, utilisez les valeurs de niveau et de tendance déjà connues à t − 1.', 'To forecast before observing yₜ, use the level and trend already known at t − 1.') },
    { title: pair('Mesurer les erreurs de prévision', 'Measuring forecast errors'), formula: 'eₜ = yₜ − Fₜ ; biais = Σeₜ/n\nMAE = Σ|eₜ|/n ; RMSE = √(Σeₜ²/n)', terms: pair('Le biais indique une sous-prévision moyenne s’il est positif avec cette convention. MAE et RMSE sont exprimées dans l’unité de la demande.', 'Bias indicates average underforecasting when positive under this convention. MAE and RMSE are expressed in demand units.'), example: pair('Erreurs +2 et −2 : biais = 0, MAE = 2 et RMSE = 2. Le biais nul ne signifie pas que les prévisions sont exactes.', 'Errors +2 and −2: bias = 0, MAE = 2 and RMSE = 2. Zero bias does not mean the forecasts are exact.'), pitfall: pair('Comparez les méthodes sur les mêmes périodes et avec les seules données disponibles au moment de chaque prévision.', 'Compare methods on the same periods and using only the data available when each forecast was made.') },
    { title: pair('Tendance linéaire et indices saisonniers', 'Linear trend and seasonal indices'), formula: 'ŷₜ = a + bt ; b = Σ(t−t̄)(y−ȳ)/Σ(t−t̄)²\nIndice trimestriel = moyenne des ratios (trimestre / moyenne annuelle)', terms: pair('a est l’ordonnée à l’origine ; b est la variation par période. Pour quatre trimestres complets, les quatre indices saisonniers sont normalisés pour sommer à 4.', 'a is the intercept; b is the change per period. For four complete quarters, seasonal indices are normalised to sum to 4.'), example: pair('Indices 0,8 ; 1,2 ; 1,6 ; 0,4 et demande annuelle 600 : base trimestrielle 150 ; prévisions 120, 180, 240 et 60.', 'Indices 0.8, 1.2, 1.6, 0.4 and annual demand 600: quarterly base 150; forecasts 120, 180, 240 and 60.'), pitfall: pair('Calculez les ratios dans chaque année avant leur moyenne. La corrélation d’une tendance ne démontre pas une cause.', 'Compute ratios within each year before averaging them. Trend correlation does not demonstrate causation.') },
    { title: pair('Quantité économique de commande — EOQ', 'Economic order quantity — EOQ'), formula: 'C(Q) = KD/Q + hQ/2\nQ* = √(2DK/h)', terms: pair('D : demande annuelle (unités/an) ; K : coût fixe par commande (€/commande) ; h : stockage (€/unité/an) ; Q : quantité commandée. Demande constante, livraison instantanée du lot, pas de rupture ni remise.', 'D: annual demand (units/year); K: fixed order cost (€/order); h: holding cost (€/unit/year); Q: order quantity. Constant demand, instant lot replenishment, no shortages or discounts.'), example: pair('D = 9 800, K = 150 et h = 3 : Q* = √980 000 = 989,95. Pour des unités entières, comparer 989 et 990 ; pour des lots de 100, comparer 900 et 1 000.', 'D = 9,800, K = 150 and h = 3: Q* = √980,000 = 989.95. For whole units compare 989 and 990; for packs of 100 compare 900 and 1,000.'), pitfall: pair('D et h doivent utiliser la même base temporelle. Le coût d’achat est constant seulement si le prix unitaire ne dépend pas de Q.', 'D and h must use the same time basis. Purchasing cost is constant only when unit price does not depend on Q.') },
    { title: pair('Production progressive — EPQ', 'Gradual replenishment — EPQ'), formula: 'Q* = √[2DK / (h(1 − d/p))]\nStock maximal = Q(1 − d/p)', terms: pair('d : demande par jour ; p : production par jour, avec p > d. Les unités sortent pendant que le lot est fabriqué. Le stock moyen vaut la moitié du maximum.', 'd: daily demand; p: daily production, with p > d. Units leave while the lot is produced. Average inventory is half the maximum.'), example: pair('D = 1 000, K = 10, h = 0,5, d = 4 et p = 8 : facteur 1 − d/p = 0,5 et Q* = √80 000 = 282,84.', 'D = 1,000, K = 10, h = 0.5, d = 4 and p = 8: factor 1 − d/p = 0.5 and Q* = √80,000 = 282.84.'), pitfall: pair('Ne mélangez pas une vitesse par jour avec une demande annuelle dans le rapport d/p. Si p ≤ d, le modèle ne reconstitue pas le stock.', 'Do not mix a daily rate with annual demand in d/p. If p ≤ d, the model cannot replenish stock.') },
    { title: pair('Stock de sécurité et point de commande', 'Safety stock and reorder point'), formula: 'μL = μ × L ; σL = σ√L\nSS = zσL ; R = μL + SS', terms: pair('μ et σ : moyenne et écart-type quotidiens ; L : délai fixe en jours ; z : quantile normal du niveau de service de cycle. La formule σ√L suppose des demandes indépendantes de même variance.', 'μ and σ: daily mean and standard deviation; L: fixed lead time in days; z: normal quantile for cycle service. The σ√L formula assumes independent demands with equal variance.'), example: pair('μ = 68, σ = 4, L = 3 : μL = 204 et σL = 6,928. À 95 %, z ≈ 1,645 : SS ≈ 11,40 et R ≈ 215,40, donc 216 unités.', 'μ = 68, σ = 4, L = 3: μL = 204 and σL = 6.928. At 95%, z ≈ 1.645: SS ≈ 11.40 and R ≈ 215.40, hence 216 units.'), pitfall: pair('Les variances s’additionnent, pas les écarts-types. Le service de cycle et la fraction des unités servies immédiatement (fill rate) sont deux indicateurs différents.', 'Variances add, not standard deviations. Cycle service and the fraction of units served immediately (fill rate) are different measures.') },
    { title: pair('Délai variable, corrélation et risque', 'Variable lead time, correlation and risk'), formula: 'Var(DL) = E[L]σ² + μ²Var(L)\nVar(ΣDᵢ) = ΣVar(Dᵢ) + 2Σᵢ<ⱼCov(Dᵢ,Dⱼ)', terms: pair('La première formule suppose des demandes quotidiennes indépendantes et un délai indépendant de la demande. La seconde montre pourquoi une corrélation positive augmente l’incertitude cumulée.', 'The first formula assumes independent daily demands and lead time independent of demand. The second shows why positive correlation increases cumulative uncertainty.'), example: pair('Un délai variable ajoute le terme μ²Var(L). Une demande prévisible en moyenne peut donc nécessiter du stock de sécurité à cause du délai.', 'Variable lead time adds μ²Var(L). Even demand with a predictable mean may therefore need safety stock because of lead-time uncertainty.'), pitfall: pair('Une approximation normale d’un mélange de délais ne garantit pas exactement le niveau visé. Utilisez la simulation pour vérifier les hypothèses et la couverture.', 'A normal approximation to a mixture of lead times does not guarantee the exact target. Use simulation to inspect assumptions and coverage.') },
    { title: pair('Position de stock et service', 'Inventory position and service'), formula: 'Position = stock disponible + commandes en cours − reliquats\nFill rate = unités servies immédiatement / unités demandées', terms: pair('Un reliquat est une demande non satisfaite en attente. La position de stock sert au déclenchement des commandes ; le stock disponible sert aux livraisons immédiates.', 'A backlog is unsatisfied demand waiting to be supplied. Inventory position triggers orders; on-hand stock supports immediate deliveries.'), example: pair('Disponible 20, commandes en cours 50, reliquats 10 : position = 60. Servir immédiatement 90 unités sur 100 donne un fill rate de 90 %.', 'On hand 20, outstanding orders 50, backlog 10: inventory position = 60. Serving 90 of 100 units immediately gives a fill rate of 90%.'), pitfall: pair('Livrer plus tard un reliquat n’efface pas la rupture initiale. Une fraction de jours sans rupture n’est pas le service de cycle.', 'Supplying a backlog later does not erase the initial shortage. The fraction of shortage-free days is not cycle service.') },
    { title: pair('Plan de production et coût', 'Production plan and cost'), formula: 'Iₜ = Iₜ₋₁ + Pₜ − Dₜ\nCoût = hΣIₜ + kΣ|Pₜ − Pₜ₋₁|', terms: pair('I : stock final ; P : production ; D : demande ; h : coût de stockage par unité et période ; k : coût par unité de variation de production. Le niveau constant et la poursuite de la demande sont deux politiques. Ce coût suppose Iₜ ≥ 0 (aucun reliquat) et une production respectant la capacité.', 'I: ending inventory; P: production; D: demand; h: holding cost per unit per period; k: cost per unit of production change. Level production and chasing demand are two policies. This cost assumes Iₜ ≥ 0 (no backorders) and production within capacity.'), example: pair('Demandes 80, 100, 120, 100 avec production 100 : stocks finaux 20, 20, 0, 0. À h = 1, le coût de stockage est 40.', 'Demands 80, 100, 120, 100 with production 100: ending inventories 20, 20, 0, 0. With h = 1, holding cost is 40.'), pitfall: pair('Vérifiez la capacité et la faisabilité avant de comparer les coûts. Un plan moins cher qui manque de capacité n’est pas une solution admissible.', 'Check capacity and feasibility before comparing costs. A cheaper plan that exceeds capacity is not feasible.') },
    { title: pair('Remises, fournisseurs et analyse ABC', 'Discounts, suppliers and ABC analysis'), formula: 'Coût annuel total = Dc + KD/Q + (ic)Q/2\nScore fournisseur = Σwⱼrⱼ ; valeur annuelle = quantité × prix', terms: pair('c : prix unitaire du palier ; i : taux annuel de stockage ; w : poids des critères normalisés ; r : note du critère. L’analyse ABC classe par valeur annuelle cumulée.', 'c: tier unit price; i: annual carrying rate; w: normalised criterion weight; r: criterion rating. ABC analysis ranks by cumulative annual consumption value.'), example: pair('Pour chaque palier de remise, calculez h = ic puis une quantité admissible. Comparez les coûts totaux, achat inclus. Un fournisseur doit satisfaire les contraintes éliminatoires avant le classement.', 'For each discount tier compute h = ic and a feasible quantity. Compare total costs including purchases. A supplier must meet exclusion constraints before ranking.'), pitfall: pair('Le fournisseur le moins cher n’a pas nécessairement le meilleur score. Le groupe A ne contient pas forcément 80 % du nombre d’articles.', 'The cheapest supplier does not necessarily have the best score. Group A does not necessarily contain 80% of the item count.') },
    { title: pair('Chaîne d’opérations et effet coup de fouet', 'Process chains and the bullwhip effect'), formula: 'Durée parallèle = max(durée₁, durée₂)\nAmplification = Var(commandes) / Var(demande client)', terms: pair('La durée d’un processus suit les dépendances : opérations successives additionnées, branches parallèles réunies au maximum. L’amplification compare des variances sur une même fenêtre.', 'Process duration follows dependencies: add sequential operations and use the maximum when parallel branches join. Amplification compares variances over the same window.'), example: pair('Découpe 2 jours et accessoires 3 jours en parallèle, puis assemblage 1 et livraison 2 : max(2,3)+1+2 = 6 jours.', 'Cutting 2 days and trims 3 days in parallel, then assembly 1 and delivery 2: max(2,3)+1+2 = 6 days.'), pitfall: pair('Accélérer une tâche hors du chemin critique ne réduit pas toujours le délai total. Un ratio de variances ne définit pas à lui seul la qualité du service.', 'Speeding up a task outside the critical path does not always shorten total lead time. A variance ratio alone does not define service quality.') }
  ];
  function formulas(root) {
    append(root, heading(tx('Comprendre les formules', 'Understand the formulas'), 1), p(tx('Pour chaque relation : les symboles, les unités, un exemple et le piège principal. Revenez ensuite à une nouvelle variante d’exercice.', 'For each relation: symbols, units, an example and the main pitfall. Then try a fresh exercise variant.'), 'muted'));
    const search = node('input'); search.type = 'search'; search.placeholder = tx('Rechercher : unité, EOQ, stock, prévision…', 'Search: unit, EOQ, stock, forecast…'); search.setAttribute('aria-label', tx('Rechercher une formule', 'Search for a formula'));
    root.append(append(node('label', 'field'), node('span', '', tx('Rechercher dans la fiche', 'Search the formula sheet')), search));
    const result = div('stack'); root.append(result);
    const paint = () => {
      result.replaceChildren(); const q = search.value.toLocaleLowerCase(current.context.lang === 'en' ? 'en' : 'fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const filtered = formulaCards.filter(c => [tr(c.title), c.formula, tr(c.terms), tr(c.example), tr(c.pitfall)].join(' ').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q));
      filtered.forEach(c => { const math = p(c.formula, 'formula'); math.style.whiteSpace = 'pre-wrap'; math.style.fontSize = '1.18rem'; math.style.fontWeight = '650'; result.append(div('card stack', heading(tr(c.title), 3), math, p(tr(c.terms)), p(`${tx('Exemple', 'Example')} : ${tr(c.example)}`), note(`${tx('À vérifier', 'Check')} : ${tr(c.pitfall)}`))); });
      if (!filtered.length) result.append(p(tx('Aucune formule trouvée. Essayez un autre mot.', 'No matching formula. Try another word.')));
    };
    search.addEventListener('input', paint); paint();
  }
  function render(page, container, context) {
    if (timer) { clearInterval(timer); timer = null; }
    current = { page, container, context };
    if (!context.bank?.exercises?.length || !Array.isArray(context.bank.exams) || !Array.isArray(context.bank.topics)) { container.replaceChildren(note(tx('La banque d’exercices n’est pas chargée.', 'The exercise bank has not loaded.'), 'error')); return; }
    load(context.bank);
    // Expiry is checked before drawing so reopening a page never grants extra time.
    if (state.activeExam?.status === 'active' && state.activeExam.mode === 'timed' && state.activeExam.deadline <= Date.now()) {
      state.activeExam.status = 'submitted'; state.activeExam.expired = true; state.activeExam.submittedAt = state.activeExam.deadline; state.examHistory.push(JSON.parse(JSON.stringify(state.activeExam))); state.examHistory = state.examHistory.slice(-50); save();
    }
    container.replaceChildren();
    const root = div('learning-page stack'); root.dataset.learningPage = page; container.append(root);
    if (!storageOK) root.append(note(tx('Le stockage du navigateur est indisponible ou la sauvegarde était illisible. Cette séance reste en mémoire ; exportez votre progression pour la conserver.', 'Browser storage is unavailable or its backup could not be read. This session stays in memory; export progress to keep it.')));
    if (page !== 'exam' && state.activeExam?.status === 'active') {
      const running = div('alert stack', p(state.activeExam.mode === 'timed' ? tx('Un DS chronométré est en cours. Son compteur continue pendant la navigation. Pour une autoévaluation utile, terminez-le avant de consulter les ressources.', 'A timed DS is in progress. Its clock continues while you navigate. For useful self-assessment, finish it before consulting resources.') : tx('Une séance DS est en cours. Vous pouvez y revenir à tout moment.', 'A DS practice session is in progress. You can return to it at any time.')), action(tx('Revenir au DS', 'Return to DS'), () => go('exam'), 'btn btn-outline'));
      root.append(running);
    }
    ({ home, practice, exam, progress, formulas }[page] || home)(root);
    if (state.activeExam?.status === 'active') { updateTimer(); if (state.activeExam?.status === 'active') timer = setInterval(updateTimer, 1000); }
  }
  function destroy() { if (timer) clearInterval(timer); timer = null; current = null; }
  window.SCMLearning = { render, destroy, cleanup: destroy, grade, parseNumber, getState: () => JSON.parse(JSON.stringify(state)), validateBackup: (value, bank) => validateImport(value, bank), version: '1.0.0' };
})();
