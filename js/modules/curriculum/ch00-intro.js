/**
 * CH00 — Khởi động nhập môn tùy chọn (js/modules/curriculum/ch00-intro.js)
 * "Bắt đầu từ đây — Vì sao tôi cần học Xác suất & Thống kê?"
 * Không phải chương thứ 9, không đổi 8 ID chương và không ảnh hưởng quy tắc mở khóa 2/3.
 */
import { mountTools } from './workspace.js';
import { escapeHtml } from '../../main.js';
import { createSeededRng } from '../lens-math.js';
import { FOUNDATION, FOUNDATION_BY_ID, mountFoundation } from './foundation.js';
import { getStudentProgress, recordFoundation, getCurrentUser } from '../../api.js';
import { getMicroLesson } from './registry.js';

export const CH00_CHAPTER_MAP = [
  { id: 1, q: 'Biết cơ chế ngẫu nhiên, cơ hội xảy ra của một sự kiện là bao nhiêu?', topic: 'Không gian mẫu, tổ hợp, điều kiện & độc lập' },
  { id: 2, q: 'Khi có thêm bằng chứng mới (như xét nghiệm hay bộ lọc rác), ta cập nhật niềm tin thế nào?', topic: 'Công thức Bayes & biến ngẫu nhiên' },
  { id: 3, q: 'Nếu lặp lại thử nghiệm nhiều lần, giá trị trung bình và độ rủi ro biến động ra sao?', topic: 'Kỳ vọng, phương sai & hiệp phương sai' },
  { id: 4, q: 'Những mô hình đếm và đo nào xuất hiện lặp đi lặp lại trong đời thực & AI?', topic: 'Nhị thức, Poisson, Chuẩn, Mũ & Siêu bội' },
  { id: 5, q: 'Chỉ cầm một mẫu nhỏ trong tay, trung bình mẫu có đáng tin không?', topic: 'Thống kê mẫu & Định lý Giới hạn Trung tâm' },
  { id: 6, q: 'Làm sao báo cáo một khoảng giá trị tin cậy thay vì chỉ đoán một con số duy nhất?', topic: 'Ước lượng điểm, KTC & cỡ mẫu' },
  { id: 7, q: 'Chênh lệch thấy trong dữ liệu là hiệu ứng thật hay chỉ do may rủi?', topic: 'Kiểm định giả thuyết, p-value & A/B testing' },
  { id: 8, q: 'Hai đại lượng có đi cùng nhau không và làm sao dự đoán y từ x có giới hạn an toàn?', topic: 'Tương quan & Hồi quy tuyến tính OLS' }
];

export const CH00_REFRESHER = [
  {
    title: '1. Phần trăm, phân số & số thập phân',
    body: 'Xác suất luôn nằm trong đoạn [0; 1]. Viết 1/4 = 0,25 = 25% là cùng một giá trị. Khi đề cho “1% email là thư rác” trong 10.000 thư, ta có ngay 10.000 × 0,01 = 100 thư rác.'
  },
  {
    title: '2. Tập hợp & Logic (Hợp · Giao · Bù)',
    body: 'A ∪ B nghĩa là “A hoặc B (hoặc cả hai)”; A ∩ B nghĩa là “đồng thời A và B”; Aᶜ là “không xảy ra A”, với P(Aᶜ) = 1 − P(A).'
  },
  {
    title: '3. Trung bình có trọng số',
    body: 'Nếu 70% sinh viên đạt 8 điểm và 30% đạt 5 điểm, trung bình là 0,7×8 + 0,3×5 = 7,1 (không phải (8+5)/2 = 6,5). Đây chính là ý tưởng gốc của Kỳ vọng E(X).'
  },
  {
    title: '4. Đọc bảng 2×2 trước khi dùng công thức',
    body: 'Khi gặp tỷ lệ điều kiện dễ rối (như bộ lọc rác hay xét nghiệm), hãy quy về một nhóm cụ thể 1.000 hoặc 10.000 trường hợp rồi đếm thẳng từng ô.'
  }
];

/** Mô phỏng tung đồng xu công bằng (seed tái lập) trả về chuỗi tỷ lệ mặt Ngửa tích lũy. */
export function simulateCoinFlips(trials = 100, seed = 2026) {
  const n = Math.max(1, Math.min(5000, Math.floor(Number(trials) || 100)));
  const rng = createSeededRng(seed);
  let heads = 0;
  const series = [];
  const stride = Math.max(1, Math.floor(n / 100));
  Array.from({ length: n }, (_, k) => k + 1).forEach((i) => {
    if (rng() < 0.5) heads++;
    if (i === 1 || i === n || i % stride === 0) {
      series.push({ step: i, prop: heads / i });
    }
  });
  return { trials: n, seed, heads, tails: n - heads, finalProp: heads / n, series };
}

function buildCoinSvg(sim) {
  const w = 520;
  const h = 150;
  const padL = 38;
  const padR = 14;
  const padT = 14;
  const padB = 24;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const xOf = (step) => padL + ((step - 1) / Math.max(1, sim.trials - 1)) * plotW;
  const yOf = (p) => padT + (1 - p) * plotH;
  const pts = sim.series.map((pt) => `${xOf(pt.step).toFixed(1)},${yOf(pt.prop).toFixed(1)}`).join(' ');
  const yMid = yOf(0.5).toFixed(1);
  return `
    <svg viewBox="0 0 ${w} ${h}" class="ch00-chart" role="img" aria-label="Biểu đồ tỷ lệ mặt Ngửa qua ${sim.trials} lần tung">
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="#CBD5E1" stroke-width="1"/>
      <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="#CBD5E1" stroke-width="1"/>
      <line x1="${padL}" y1="${yMid}" x2="${w - padR}" y2="${yMid}" stroke="#D92D20" stroke-width="1.5" stroke-dasharray="5 4"/>
      <polyline fill="none" stroke="#1D4ED8" stroke-width="2.2" points="${pts}" />
      <text x="6" y="${padT + 4}" font-size="10" fill="#64748B">1,0</text>
      <text x="6" y="${Number(yMid) + 3}" font-size="10" fill="#D92D20">0,5</text>
      <text x="6" y="${h - padB + 3}" font-size="10" fill="#64748B">0,0</text>
      <text x="${padL}" y="${h - 6}" font-size="10" fill="#64748B">Lần 1</text>
      <text x="${w - padR - 58}" y="${h - 6}" font-size="10" fill="#64748B">Lần ${sim.trials}</text>
    </svg>`;
}

/** Một bài nền; `back` là ID bài chính đã gửi người học sang đây. */
function renderFoundation(mount, lesson, back) {
  const next = FOUNDATION[FOUNDATION.indexOf(lesson) + 1];
  const from = back && getMicroLesson(back);
  const userId = getCurrentUser()?.id;
  mount.innerHTML = `
    <article class="sv-sheet ch00-shell">
      <div class="ws-bar"><div class="flex wrap gap-2" data-tools></div></div>
      <aside class="ws-drawer" data-drawer aria-label="Công cụ" hidden></aside>
      <div id="ch00-svg-host"></div>
    </article>`;
  const host = mount.querySelector('#ch00-svg-host'); // "Chỉ trên hình" viền đúng vùng này
  const topic = { id: lesson.id, title: lesson.title, goal: lesson.goal, read: () => host.querySelector('[data-fd-draw]').innerText.replace(/\s+/g, ' ').trim() };
  mountTools(mount.querySelector('[data-tools]'), mount.querySelector('[data-drawer]'), () => ({ user: getCurrentUser(), foundation: topic }), ['ask']);
  mountFoundation(host, lesson, {
    onAnswer: (ok, helped) => recordFoundation(lesson.id, { ok, helped }, userId),
    footer: `<div class="lens-nav-foot">
      <a class="btn btn-secondary" href="#curriculum/intro">Danh sách bài nền</a>
      ${from ? `<a class="btn btn-primary" href="#curriculum/${from.chapterId}/lens/${from.id}/L">Quay lại Bài ${from.code}</a>`
    : next ? `<a class="btn btn-primary" href="#curriculum/intro/${next.id}">Bài nền ${next.id} →</a>`
      : '<a class="btn btn-primary" href="#curriculum/1/lens/ch01-sample-space/L">Bắt đầu Bài 1.1 →</a>'}
    </div>`
  });
}

export function renderIntroView(mount, foundationId, back) {
  const lesson = FOUNDATION_BY_ID[foundationId];
  if (lesson) return renderFoundation(mount, lesson, back);
  const done = getStudentProgress(getCurrentUser()?.id).foundation || {};
  let trials = 10;
  let seed = 2026;
  const seenSizes = new Set([10]);

  mount.innerHTML = `
    <article class="sv-sheet ch00-shell">
      <header class="sv-sheet-head">
        <div>
          <span class="badge badge-primary">CH00 · Khởi động nhập môn (Tùy chọn)</span>
          <h2 class="mt-2" tabindex="-1" id="ch00-title">Bắt đầu từ đây — Vì sao tôi cần học Xác suất &amp; Thống kê?</h2>
          <p class="sv-hint mb-0">Dành cho người học lần đầu: mất ~5 phút để nắm bức tranh lớn trước khi vào Chương 1. Không tính điểm và không bắt buộc.</p>
        </div>
        <a class="btn btn-secondary" href="#curriculum/1/lens/ch01-sample-space/L">Vào thẳng Chương 1 →</a>
      </header>
      <div class="ws-bar"><div class="flex wrap gap-2" data-tools></div></div>
      <aside class="ws-drawer" data-drawer aria-label="Công cụ" hidden></aside>

      <section class="mt-3" aria-labelledby="fd-list-title">
        <h3 id="fd-list-title">10 bài nền, mỗi bài vài phút</h3>
        <p class="sv-hint">Học lần lượt, nhảy cóc hay bỏ qua đều được. Không tính vào 42 bài và không chấm điểm.</p>
        <ol class="fd-list">
          ${FOUNDATION.map((f) => `<li><a href="#curriculum/intro/${f.id}"><b>${f.id}</b> ${f.title}<small>${done[f.id]?.ok ? '✓ Đã làm đúng câu tự làm' : done[f.id] ? 'Đã thử, chưa đúng' : 'Chưa làm'}</small></a></li>`).join('')}
        </ol>
      </section>

      <section class="lens-prose mt-3">
        <h3>1. Xác suất khác Thống kê ở điểm nào?</h3>
        <div class="ch00-compare mt-2">
          <div class="lens-callout-box">
            <strong>Xác suất (Chương 1 → 4): Đi từ quy luật ra dữ liệu</strong>
            <p class="mb-0 mt-1">Bạn <em>đã biết</em> cơ chế (ví dụ đồng xu công bằng 50/50, hoặc tỷ lệ thư rác 1%) và muốn tính xem khả năng gặp một kết quả cụ thể là bao nhiêu.</p>
          </div>
          <div class="lens-decision-q m-0">
            <strong>Thống kê (Chương 5 → 8): Đi ngược từ dữ liệu về quy luật</strong>
            <p class="mb-0 mt-1">Bạn <em>chưa biết</em> quy luật thật, chỉ có một mẫu dữ liệu thu được (ví dụ 16 gói cà phê, 200 lượt bấm A/B) và cần ước lượng, kiểm định xem kết luận có đủ tin cậy không.</p>
          </div>
        </div>
      </section>

      <section class="lens-widget mt-4">
        <div class="lens-widget-head">
          <div>
            <h3>2. Thí nghiệm khởi động: Tung đồng xu 10 · 100 · 1.000 lần</h3>
            <p class="sv-hint mb-0">Bấm lần lượt 3 cỡ mẫu để quan sát tỷ lệ mặt Ngửa tích lũy (đường xanh) so với mức lý thuyết 0,5 (đường đỏ đứt nét).</p>
          </div>
          <div class="lens-presets" role="group" aria-label="Chọn số lần tung đồng xu">
            <button type="button" class="sc-chip is-active" data-flips="10">10 lần</button>
            <button type="button" class="sc-chip" data-flips="100">100 lần</button>
            <button type="button" class="sc-chip" data-flips="1000">1.000 lần</button>
            <button type="button" class="btn btn-secondary btn-sm" id="ch00-reseed">Tung lượt mới</button>
          </div>
        </div>
        <div id="ch00-svg-host"></div>
        <dl class="facts mt-2" id="ch00-facts" aria-live="polite"></dl>

        <div class="lens-predict-box mt-3">
          <p class="mb-2"><strong>Kiểm tra quan sát:</strong> Khi tăng số lần tung từ 10 lên 1.000, điều gì xảy ra với tỷ lệ mặt Ngửa?</p>
          <div class="choices" id="ch00-obs-choices">
            <button type="button" class="choice" data-obs="a">Luôn bằng đúng 50,0% ở mọi cỡ mẫu vì đồng xu công bằng.</button>
            <button type="button" class="choice" data-obs="b">Dao động mạnh khi ít lần tung (10), rồi ổn định dần quanh 50% khi tung nhiều (1.000).</button>
            <button type="button" class="choice" data-obs="c">Nếu 5 lần đầu ra Sấp thì lần thứ 6 chắc chắn phải ra Ngửa để bù lại.</button>
          </div>
          <div id="ch00-obs-fb" class="exercise-fb" aria-live="polite"></div>
        </div>
      </section>

      <section class="mt-4">
        <h3>3. Bản đồ 8 chương theo câu hỏi thực tế</h3>
        <div class="ch00-map-grid mt-2">
          ${CH00_CHAPTER_MAP.map((c) => `
            <a class="ch00-map-card" href="#curriculum/${c.id}">
              <span class="deep-l-code">Chương ${c.id}</span>
              <strong>${escapeHtml(c.q)}</strong>
              <small>${escapeHtml(c.topic)}</small>
            </a>`).join('')}
        </div>
      </section>

      <section class="mt-4">
        <h3>4. Ôn nhanh 4 công cụ toán nền trước khi học</h3>
        <div class="exam-concepts-grid mt-2">
          ${CH00_REFRESHER.map((r) => `
            <article class="exam-concept-card">
              <strong>${escapeHtml(r.title)}</strong>
              <p class="mt-1 mb-0">${escapeHtml(r.body)}</p>
            </article>`).join('')}
        </div>
      </section>

      <div class="lens-nav-foot">
        <span class="sv-hint">Bạn có thể quay lại mục CH00 bất cứ lúc nào từ đầu lộ trình chương.</span>
        <a class="btn btn-primary" href="#curriculum/1/lens/ch01-sample-space/L">Bắt đầu Chương 1: Xác suất cơ bản →</a>
      </div>
    </article>`;

  const drawSim = () => {
    const sim = simulateCoinFlips(trials, seed);
    mount.querySelector('#ch00-svg-host').innerHTML = buildCoinSvg(sim);
    mount.querySelector('#ch00-facts').innerHTML = [
      ['Số lần tung', `${sim.trials.toLocaleString('vi-VN')}`],
      ['Mặt Ngửa / Mặt Sấp', `${sim.heads} / ${sim.tails}`],
      ['Tỷ lệ Ngửa quan sát', `${(sim.finalProp * 100).toFixed(1).replace('.', ',')}%`],
      ['Lệch khỏi 50%', `${(Math.abs(sim.finalProp - 0.5) * 100).toFixed(1).replace('.', ',')} đpt`]
    ].map(([k, v]) => `<div><dt>${k}</dt><dd class="font-mono">${v}</dd></div>`).join('');
  };

  mount.querySelectorAll('[data-flips]').forEach((btn) => {
    btn.addEventListener('click', () => {
      trials = Number(btn.dataset.flips);
      seenSizes.add(trials);
      mount.querySelectorAll('[data-flips]').forEach((b) => b.classList.toggle('is-active', b === btn));
      drawSim();
    });
  });

  mount.querySelector('#ch00-reseed').addEventListener('click', () => {
    seed += 37;
    drawSim();
  });

  mount.querySelector('#ch00-obs-choices').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-obs]');
    if (!btn) return;
    const ok = btn.dataset.obs === 'b';
    mount.querySelectorAll('[data-obs]').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
    btn.classList.add(ok ? 'is-right' : 'is-wrong');
    const fb = mount.querySelector('#ch00-obs-fb');
    if (ok) {
      fb.innerHTML = `<p><strong class="ok">Chính xác.</strong> Khi n nhỏ (10 lần), tỷ lệ thực nghiệm có thể lệch khá xa 50%; khi n lớn (1.000 lần), quy luật số lớn kéo tỷ lệ tiến gần 50% mà đồng xu không cần “nhớ” các lần tung trước.${seenSizes.size < 2 ? ' Hãy thử bấm thêm mức 100 và 1.000 lần để thấy rõ sự co hẹp.' : ''}</p>`;
    } else if (btn.dataset.obs === 'c') {
      fb.innerHTML = '<p><strong class="bad">Đây là ngụy biện con bạc (Gambler’s Fallacy).</strong> Đồng xu không có trí nhớ: mỗi lần tung độc lập vẫn có xác suất 50% ra Ngửa.</p>';
    } else {
      fb.innerHTML = '<p><strong class="bad">Chưa đúng.</strong> Ở n = 10, rất thường gặp 3/10 hoặc 7/10 mặt Ngửa. Hãy bấm nút 10 và 1.000 lần để so sánh trực tiếp.</p>';
    }
  });

  mountTools(mount.querySelector('[data-tools]'), mount.querySelector('[data-drawer]'), () => ({ user: getCurrentUser() }), ['ask']);
  drawSim();
}
