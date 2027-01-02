/** Giao diện luyện từng câu. Một listener cho cả khung; vẽ lại chỉ thay nội dung bên trong. */
import { escapeHtml } from '../../main.js';
import { getAdaptive, saveAdaptive, recordLensAttempt, getItemExposure, getCurrentUser, getDBSync } from '../../api.js';
import { pairName } from '../curriculum/n-stage.js';
import { repairTarget, DIMENSIONS } from '../curriculum/s-rubric.js';
import { createAdaptive, normalizeState } from './engine.js';
import { buildSteps, openFigure } from './solution.js';
import { renderFigure } from './fallback.js';
import { catalogFor } from './catalog.js';
import { inputNote } from './grade.js';
import { precheckFor } from '../curriculum/foundation.js';
import { mountLadder, LADDERS } from '../curriculum/warmups.js';
import { repairFor, mountRepair, trialGroup } from './repair.js';
import { getMentorConfig, streamMentorResponse } from '../student/tutor-remote.js';

const stagesOf = buildSteps(renderFigure);
const figureOf = openFigure(renderFigure);
const SUPPORT = { solo: 'Tự làm', contrast: 'Có hình đối chiếu', split: 'Chia nhỏ từng quyết định', base: 'Bài nền' };
const day = (key) => key.split('-').reverse().slice(0, 2).join('/');

/** Nối lõi với kho dữ liệu của người học. Khách chưa đăng nhập: chỉ giữ trong trang này. */
export function engineFor(lesson, user) {
  const parts = catalogFor(lesson);
  let guest = null;
  const engine = createAdaptive({
    lesson, ...parts,
    load: () => (user ? getAdaptive(lesson.id, user.id) : guest),
    onChange: (state) => { if (user) { try { return saveAdaptive(lesson.id, state, user.id); } catch { return false; } } guest = state; return true; },
    onAttempt: (attempt, state) => { if (user) { try { return recordLensAttempt({ ...attempt, adaptive: state }, user.id); } catch { return false; } } guest = state; return true; },
    isSeen: (t) => Boolean(user && t.questionId && getItemExposure(t.questionId, t.variantId, user.id))
  });
  /** Nhiệm vụ vừa làm gần nhất, để mở bước S đúng chỗ. */
  const lastSlot = () => Object.entries(normalizeState(user ? getAdaptive(lesson.id, user.id) : guest).slots)
    .filter(([slot, s]) => s.cur && /^S\d$/.test(slot)).sort(([, a], [, b]) => String(b.cur.at).localeCompare(String(a.cur.at)))[0]?.[0] || '';
  return { engine, contrasts: parts.contrasts, lastSlot };
}

/**
 * @param slot 'S1' | 'S2' | 'S3' | 'review' | 'any'
 * @param goSlot(slot) mở nhiệm vụ khác; goRepair(target) về đúng cặp N; goReview() nhận lượt ôn mới
 * @param onDone({ ok }) sau khi một đề khép lại; onRender() sau mỗi lần vẽ
 */
export function mountAdaptive(host, { lesson, user, kit, slot, rid = '', goSlot = () => {}, goRepair = () => {}, onDone = () => {}, onRender = () => {}, adapter = streamMentorResponse }) {
  const { engine, contrasts } = kit;
  const local = { stage: 0, note: '', unsaved: false, solution: false };
  let repairing = null;
  const draftKey = (cur) => `statlens_ad_draft:${user?.id || 'guest'}:${cur.id}:${cur.step}`;
  const uid = `ad-${lesson.id}-${slot}`;

  const targetFor = (code, dim) => repairTarget(lesson.code, engine.errorInfo(code).dim || dim || 'K');

  /* ---------- Từng mảnh giao diện ---------- */
  const progressHtml = ({ state, nextDue }) => {
    const { mastery, run } = state;
    if (mastery.state === 'provisional') return `Tạm đạt từ ${day(mastery.at)}. ${nextDue ? `Chưa đến mốc thì chưa có dữ liệu nhớ trễ. Lịch nhớ lại (D+1 dựng lại, D+3 tìm lỗi, D+7 chuyển giao, D+14 phối hợp, D+30 độc lập): ${mastery.due.filter((d) => d >= nextDue).map(day).join(', ')}.` : 'Đã qua các mốc nhớ lại 1, 3, 7, 14, 30 ngày.'}`;
    return `${mastery.state === 'reopened' ? 'Lần ôn vừa rồi còn sai nên mục tiêu được mở lại. ' : ''}Tự giải đúng 2 bài liên tiếp ở hai tình huống khác nhau, trong đó có 1 bài Áp dụng vào thực tế. Hiện có ${run.length}/2.`;
  };
  const suggestHtml = ({ state, cur }) => (state.focus && state.streaks[state.focus] ? `<details class="worked-box ad-why"><summary>Vì sao hệ thống gợi ý bài này?</summary>
    <p>Bằng chứng: bạn đã vướng lỗi “${escapeHtml(engine.errorInfo(state.focus).label)}” ${state.streaks[state.focus]} lần ở bài này. ${state.repair ? 'Đề mới giữ bối cảnh và đổi dữ kiện' : 'Đề mới đổi bối cảnh'}; cách hỗ trợ: ${escapeHtml(SUPPORT[cur.support])}.</p>
    ${evidenceHtml(state.log)}
    <p class="mb-0">${routesHtml(state)}</p></details>` : '');
  /** Đúng chứng cứ gần nhất, không chỉ đếm số lần. */
  const evidenceHtml = (log) => {
    const hit = [...log].reverse().find((l) => !l.ok);
    return hit ? `<p>Lần gần nhất bạn trả lời <strong>${escapeHtml(hit.shown || hit.answer)}</strong>${hit.certain ? '' : ' (nguyên nhân còn nghi vấn)'}.</p>` : '';
  };
  /** Thiếu nền → CH00, nhầm ý nghĩa → E, sai công thức → N, sai phép tính → làm lại ở S (đang đứng). */
  const routesHtml = (state) => {
    const dim = engine.errorInfo(state.focus).dim;
    const page = `#curriculum/${lesson.chapterId}/lens/${lesson.id}`;
    const base = precheckFor(lesson.id)?.lesson;
    return [
      state.support === 'base' && base ? `<a href="#curriculum/intro/${base}">Ôn bài nền ${base}</a>` : '',
      dim === 'C' ? `<a href="${page}/E">Thử lại ý nghĩa ở bước E</a>` : '',
      `<a href="${page}/N">Quay lại phần giải thích ở bước N</a>`
    ].filter(Boolean).join(' · ');
  };
  const contrastHtml = (view) => {
    const c = view.cur.support === 'contrast' && (contrasts[view.cur.focus] || contrasts.default);
    if (!c) return '';
    return `<details class="worked-box ad-contrast" ${view.cur.step === 0 && view.cur.status === 'open' ? 'open' : ''}><summary><strong>Đối chiếu trước khi làm: ${escapeHtml(c.title)}</strong></summary>
      <div class="ad-pair">${c.cases.map((x) => `<figure><figcaption><strong>${escapeHtml(x.name)}</strong></figcaption>${renderFigure(x.fig, { current: x.hl, all: true })}<p>${escapeHtml(x.text)}</p></figure>`).join('')}</div>
      <p class="mb-0"><strong>Tự hỏi:</strong> ${escapeHtml(c.ask)}</p></details>`;
  };
  const doneHtml = ({ cur, task }) => {
    const past = cur.answers.slice(0, cur.status === 'open' ? undefined : -1);
    return past.length ? `<ol class="ad-past" aria-label="Các câu đã chốt">${past.map((a) => `<li><span>${escapeHtml(task.steps.find((s) => s.id === a.stepId)?.ask || '')}</span> <strong>${escapeHtml(a.shown)}</strong></li>`).join('')}</ol>` : '';
  };
  const formHtml = ({ cur, step }) => {
    const saved = sessionStorage.getItem(draftKey(cur)) || '';
    const id = `${uid}-in`;
    return `<form data-ad-form data-step="${escapeHtml(step.id)}" novalidate>
      ${step.options ? `<fieldset class="ad-options"><legend data-ad-focus tabindex="-1">${escapeHtml(step.ask)}</legend>
        ${step.options.map((o) => `<label class="lens-radio"><input type="radio" name="answer" value="${o.id}" ${saved === o.id ? 'checked' : ''}> <span>${escapeHtml(o.text)}</span></label>`).join('')}</fieldset>`
    : `<label for="${id}" data-ad-focus tabindex="-1" class="ad-ask">${escapeHtml(step.ask)}</label>
        <div class="flex wrap gap-2 items-center"><input id="${id}" name="answer" class="form-control font-mono ad-input" type="text" inputmode="decimal" autocomplete="off" aria-describedby="${id}-note ${id}-err" value="${escapeHtml(saved)}">${step.unit ? `<span>${escapeHtml(step.unit)}</span>` : ''}</div>
        <p class="sv-hint m-0" id="${id}-note">${escapeHtml(inputNote(step))}</p>`}
      <p class="form-error m-0" id="${id}-err" data-ad-err role="alert">${escapeHtml(local.note)}</p>
      ${cur.hintAt === cur.step ? `<p class="lens-callout-box m-0" data-ad-hint><strong>Gợi ý:</strong> ${escapeHtml(step.hint)}</p>` : ''}
      <div class="flex wrap gap-2"><button type="submit" class="btn btn-primary">Chốt câu trả lời</button>
        ${cur.hintAt === cur.step ? '' : '<button type="button" class="btn btn-soft" data-ad="hint">Mở gợi ý (lượt này thành có hỗ trợ)</button>'}</div>
    </form>`;
  };
  const verdict = ({ cur, last, task }) => {
    if (!last.ok) return '<strong class="bad">Chưa đúng.</strong>';
    if (cur.status !== 'done') return '<strong class="ok">Đúng.</strong>';
    if (task.practiced) return '<strong class="ok">Đúng cả bài.</strong> Đây là bài mở đầu đã giải ở N nên tính là luyện tập.';
    return cur.support === 'solo' && !cur.hints && !cur.flags.length ? `<strong class="ok">Đúng cả bài, tự làm.</strong>${lesson.code === '1.2' ? ' Thử nói bằng một câu: vì sao phần chung chỉ được tính một lần? (không bắt buộc)' : ''}` : '<strong class="ok">Đúng cả bài, có hỗ trợ.</strong> Bài sau sẽ bớt gợi ý để bạn tự làm.';
  };
  const whyHtml = ({ last, step, task }) => {
    if (last.ok) return '';
    if (repairFor(task, step)) return '<div data-repair-loop></div>';
    if (last.certain) return `<p><strong>Chỗ lệch đầu tiên:</strong> ${escapeHtml(last.why)} <span class="badge badge-muted">${DIMENSIONS[engine.errorInfo(last.code).dim || step.dim].label}</span></p>`;
    if (last.probed) return `<p>${last.code === 'unsure' ? 'Chưa đủ căn cứ để gọi tên lỗi, nên máy chỉ ghi là giả thuyết.' : `Theo lời bạn: ${escapeHtml(engine.errorInfo(last.code).label.toLowerCase())}. Ví dụ sau sẽ luyện đúng chỗ này.`}</p>`;
    return `<fieldset class="ad-options" data-ad-probe><legend>Máy chưa biết bạn lệch ở đâu. ${lesson.chapterId === 1 ? 'Bạn đang xét ai, và đã làm thế nào?' : 'Bạn đã làm thế nào?'}</legend>
      ${engine.probesFor(step).map(({ code, did }) => `<button type="button" class="choice" data-ad="probe" data-code="${escapeHtml(code)}">${escapeHtml(did)}</button>`).join('')}
      <p class="sv-hint m-0">Câu này không chấm điểm, chỉ để chọn ví dụ sau cho đúng chỗ.</p></fieldset>`;
  };
  const stageHtml = (stages) => {
    const s = stages[local.stage];
    return `<section class="ad-stage" aria-label="Lời giải từng bước">
      <p class="sv-hint m-0">Bước ${local.stage + 1}/${stages.length}</p>
      <h5 data-ad-stage tabindex="-1">${s.title}</h5><p>${escapeHtml(s.text)}</p>
      <div class="flex wrap gap-2"><button type="button" class="btn btn-secondary btn-sm" data-ad="stage" data-move="-1" ${local.stage ? '' : 'disabled'}>Xem lại</button>
        <button type="button" class="btn btn-secondary btn-sm" data-ad="stage" data-move="1" ${local.stage < stages.length - 1 ? '' : 'disabled'}>Xem tiếp</button></div></section>`;
  };
  const optionsHtml = ({ step, last }) => (step.options ? `<details class="worked-box"><summary>Vì sao từng phương án đúng hoặc sai</summary>
    <ul class="lens-list">${step.options.map((o) => `<li><strong>${o.ok ? 'Đúng' : 'Sai'}:</strong> ${escapeHtml(o.text)}. ${escapeHtml(o.why || '')}${o.text === last.shown ? ' <em>(bạn chọn)</em>' : ''}</li>`).join('')}</ul></details>` : '');
  const actionsHtml = (view) => {
    const { cur, last, state, step } = view;
    const button = (ad, label, primary, data = '') => `<button type="button" class="btn ${primary ? 'btn-primary' : 'btn-secondary'}" data-ad="${ad}" ${data}>${escapeHtml(label)}</button>`;
    const rest = `<a class="btn btn-soft" href="#dashboard" data-ad-rest>Lưu và nghỉ</a>`;
    if (cur.status === 'review') return button('advance', 'Câu tiếp theo', true) + rest;
    if (cur.status === 'done') {
      const forward = { S1: 'S2', S2: 'S3' }[slot];
      const alone = cur.support === 'solo' && !cur.hints && !cur.flags.length;
      return `${forward && alone ? button('slot', `Sang ${forward} với dữ liệu mới`, true, `data-slot="${forward}"`) : ''}${view.hasNext ? button('next', 'Thử ví dụ mới', !(forward && alone)) : ''}${rest}`;
    }
    const t = targetFor(last.code, step.dim);
    const pair = `${pairName(t.example)}, bước ${t.step + 1}`;
    if (state.needN) return `<p class="sv-hint w-full m-0">Lỗi này đã lặp lại ${state.streaks[state.needN] || ''} lần. Hãy xem lại đúng cặp ví dụ ở N, rồi quay lại làm bài mới đang chờ.</p>${button('theory', `Về N: ${pair}`, true)}${rest}`;
    return `${cur.stage === 'base' ? '<p class="sv-hint w-full m-0">Bạn đã thử nhiều lần. Bài tiếp theo là bài nền, ngắn hơn. Nghỉ một lúc rồi làm tiếp cũng được, máy giữ nguyên chỗ này.</p>' : ''}
      ${view.hasNext ? button('next', 'Thử ví dụ mới', true) : '<p class="sv-hint w-full m-0">Đã hết ví dụ mới cho kỹ năng này. Máy không lặp lại đề cũ để tính là bài mới.</p>'}${button('theory', `Xem lại N: ${pair}`, false)}${rest}`;
  };

  /* ---------- Vẽ ---------- */
  const draw = ({ focus = '' } = {}) => {
    const view = engine.view(slot);
    const { cur, task, step, last } = view;
    if (!task) {
      host.innerHTML = `<div class="lens-callout-box" role="status"><p data-ad-focus tabindex="-1"><strong>Đã hết ví dụ mới cho mục này.</strong> Máy không lặp lại đề cũ để tính là bài mới. Bạn có thể ôn lại N hoặc nghỉ, tiến độ đã được lưu.</p>
        <button type="button" class="btn btn-primary" data-ad="theory">Ôn lại N</button></div>`;
      onRender(view);
      return;
    }
    const asking = cur.status === 'open';
    const repair = !asking && last?.ok === false ? repairFor(task, step) : null;
    const stages = asking ? [] : stagesOf(task, cur.step, { over: cur.status !== 'review' });
    local.stage = Math.min(local.stage, Math.max(0, stages.length - 1));
    host.innerHTML = `<article class="lens-q-card ad-card" data-ad-status="${cur.status}">
      <div class="lens-q-head"><h4>Câu ${cur.step + 1}/${task.steps.length}</h4><span class="badge badge-primary">${task.practiced ? 'Luyện lại bài mở đầu' : SUPPORT[cur.support]}</span></div>
      <p class="sv-hint m-0" data-ad-progress>${escapeHtml(progressHtml(view))}</p>
      ${suggestHtml(view)}
      ${local.unsaved ? '<p class="form-error" role="alert">Trình duyệt không lưu được (bộ nhớ đầy hoặc bị chặn). Câu vừa làm chỉ hiện trên màn hình.</p>' : ''}
      ${contrastHtml(view)}
      <p class="exercise-q">${escapeHtml(task.prompt)}</p>
      <div class="s-cols"><div class="ad-main">${doneHtml(view)}
        ${asking ? formHtml(view) : `<div class="ad-fb" data-ad-focus tabindex="-1">
          <p>${verdict(view)}</p>
          <dl class="ad-recap"><div><dt>Câu hỏi</dt><dd>${escapeHtml(step.ask)}</dd></div><div><dt>Bạn trả lời</dt><dd>${escapeHtml(last.shown)}</dd></div></dl>
          ${whyHtml(view)}</div>${repair ? `<details class="worked-box" data-ad-solution ${local.solution ? 'open' : ''}><summary>Xem lời giải từng bước</summary>${stageHtml(stages)}<div data-ad-more></div></details>` : `${stageHtml(stages)}${optionsHtml(view)}`}
          <div class="flex wrap gap-2 ad-actions">${actionsHtml(view)}</div>`}
      </div><figure class="s-fig" data-ad-fig>${asking || (repair && !local.solution) ? figureOf(task, cur.step) : stages[local.stage].figure()}
        <figcaption class="sv-hint">${asking || (repair && !local.solution) ? 'Dữ kiện của đề. Phần “?” là phần bạn tự tìm.' : `Hình của bước “${stages[local.stage].title}”.`}</figcaption></figure></div>
    </article>`;
    // 1.2 sai ở S1: phân biệt lại “ít nhất một” và “đúng một”, không chỉ đổi số rồi lặp đáp án.
    // 1.1 và 1.6 sai lặp: đọc lại cây hoặc nhóm điều kiện trước khi làm tiếp.
    const repeat = (view.state.streaks[view.state.focus] || 0) >= 2;
    const help = !asking && last?.ok === false && (task.template.id.startsWith('1.2-S1') ? 'friends'
      : repeat && { 'ch01-sample-space': 'orders', 'ch01-conditional': 'inbox' }[lesson.id]);
    if (help) mountLadder((host.querySelector('[data-ad-more]') || host.querySelector('.ad-main')).appendChild(host.ownerDocument.createElement('div')), LADDERS[help]);
    repairing?.stop();
    repairing = null;
    if (repair) {
      const config = getMentorConfig(getDBSync());
      repairing = mountRepair(host.querySelector('[data-repair-loop]'), {
        r: repair, cur, last, user, seen: local.solution, service: trialGroup() === 'co-dinh' ? null : { ...config, adapter },
        stillHere: () => engine.view(slot).cur?.id === cur.id && (getCurrentUser()?.id || '') === (user?.id || '')
      });
      const box = host.querySelector('[data-ad-solution]');
      box.addEventListener('toggle', () => { if (box.open !== local.solution) { local.solution = box.open; draw(); } });
    }
    if (focus) host.querySelector(focus)?.focus({ preventScroll: focus === '[data-ad-stage]' });
    onRender(view);
  };

  /* ---------- Thao tác → callback ---------- */
  const settle = (result, { reset = true } = {}) => {
    local.note = result.message || '';
    local.unsaved = result.saved === false;
    if (reset && !result.message) Object.assign(local, { stage: 0, solution: false });
    return result;
  };
  const act = (work) => () => {
    const { cur } = engine.view(slot);
    const result = settle(work(cur.id));
    if (!result.needN) draw({ focus: '[data-ad-focus]' });
    return result;
  };
  const ACTIONS = {
    hint: act((id) => engine.hint(slot, id)),
    advance: act((id) => engine.advance(slot, id)),
    next: act((id) => engine.next(slot, id, rid)),
    probe: (b) => act((id) => engine.probe(slot, id, b.dataset.code))(),
    stage: (b) => { local.stage += Number(b.dataset.move); draw({ focus: '[data-ad-stage]' }); },
    slot: (b) => goSlot(b.dataset.slot),
    theory: () => { const { last, step } = engine.view(slot); goRepair(targetFor(last?.code, step?.dim)); }
  };
  host.onclick = (e) => { const b = e.target.closest('[data-ad]'); if (b) ACTIONS[b.dataset.ad](b); };
  host.oninput = (e) => {
    const { cur } = engine.view(slot);
    if (cur && e.target.name === 'answer') try { sessionStorage.setItem(draftKey(cur), e.target.value); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ }
  };
  host.onsubmit = (e) => {
    e.preventDefault();
    const { cur } = engine.view(slot);
    const raw = new FormData(e.target).get('answer') ?? '';
    const result = settle(engine.answer(slot, cur.id, e.target.dataset.step, raw));
    if (result.message) {
      host.querySelector('[data-ad-err]').textContent = result.message;
      host.querySelector('[name="answer"]').focus();
      return;
    }
    sessionStorage.removeItem(draftKey(cur));
    draw({ focus: '[data-ad-focus]' });
    const { cur: now } = engine.view(slot);
    if (!result.ignored && ['wrong', 'done'].includes(now.status)) onDone({ ok: now.status === 'done' });
  };

  engine.open(slot, { rid });
  draw();
  return { peek: () => engine.peek(slot), draw };
}
