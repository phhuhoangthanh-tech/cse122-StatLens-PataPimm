/**
 * Trình đọc PDF dùng PDF.js: lật trang, thu phóng, ghi nhận trang đã xem.
 */
import { recordPageViewed, resolvePath } from '../../api.js';
import { escapeHtml, sanitizeUrl } from '../../main.js';
import { isIdbUrl, resolveIdbBlobUrl } from '../lecturer-content-io.js';

const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfjsLoadPromise = null;
/** Chỉ tải PDF.js khi người dùng chủ động mở vùng Tài liệu tham khảo (0 request PDF trong luồng học chính). */
function ensurePdfJsLoaded() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfjsLoadPromise) return pdfjsLoadPromise;
  pdfjsLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = PDFJS_CDN;
    s.async = true;
    s.onload = () => (window.pdfjsLib ? resolve(window.pdfjsLib) : reject(new Error('pdfjsLib missing')));
    s.onerror = () => {
      pdfjsLoadPromise = null;
      reject(new Error('Không tải được thư viện PDF.js'));
    };
    document.head.appendChild(s);
  });
  return pdfjsLoadPromise;
}

export function readerHtml() {
  return `
    <div class="reader" id="reader" tabindex="0" role="group" aria-label="Trình đọc giáo trình, dùng phím mũi tên trái phải để lật trang">
      <div class="reader-bar">
        <div class="reader-group">
          <button type="button" class="btn btn-secondary btn-sm" data-pdf="prev" disabled>Trang trước</button>
          <label class="reader-page">Trang <input type="number" id="pdf-page-input" class="form-control font-mono" min="1" value="1" inputmode="numeric" /> <span id="pdf-page-total">/ …</span></label>
          <button type="button" class="btn btn-primary btn-sm" data-pdf="next" disabled>Trang sau</button>
        </div>
        <div class="reader-group">
          <button type="button" class="btn btn-secondary btn-sm" data-pdf="out" aria-label="Thu nhỏ">−</button>
          <button type="button" class="btn btn-secondary btn-sm" data-pdf="fit">Vừa khung</button>
          <button type="button" class="btn btn-secondary btn-sm" data-pdf="in" aria-label="Phóng to">+</button>
        </div>
      </div>
      <div class="reader-stage" id="pdf-stage">
        <p class="reader-msg" id="pdf-msg" role="status">Đang tải giáo trình…</p>
        <canvas id="pdf-canvas" role="img" hidden></canvas>
      </div>
      <div class="reader-pages" id="pdf-pages" role="group" aria-label="Chọn trang, trang tô đậm là đã đọc"></div>
    </div>`;
}

/** onPage(progress) chạy sau mỗi trang hiển thị thành công. Trả về { open, destroy }. */
export function createReader({ chapterId, studentId, onPage }) {
  const $ = (id) => document.getElementById(id);
  const reader = $('reader');
  const stage = $('pdf-stage');
  const canvas = $('pdf-canvas');
  const msg = $('pdf-msg');
  const pages = $('pdf-pages');
  let doc = null;
  let page = 0;
  let zoom = 1;
  let task = null;
  // Kết quả của lần mở tài liệu / lật trang cũ phải bị bỏ qua
  let openSeq = 0;
  let drawSeq = 0;
  let resizeTimer;
  let activeObjectUrl = '';

  function revokeActiveBlob() {
    if (activeObjectUrl) {
      try { URL.revokeObjectURL(activeObjectUrl); } catch { /* ignore */ }
      activeObjectUrl = '';
    }
  }

  async function show(number) {
    if (!doc) return;
    const mine = ++drawSeq;
    const current = doc;
    const target = Math.max(1, Math.min(current.numPages, number || 1));
    const pdfPage = await current.getPage(target);
    if (mine !== drawSeq) return;
    task?.cancel();

    const base = pdfPage.getViewport({ scale: 1 });
    const fit = Math.max(240, stage.clientWidth - 24) / base.width;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const viewport = pdfPage.getViewport({ scale: Math.min(fit, 1.7) * zoom * ratio });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = `${viewport.width / ratio}px`;
    task = pdfPage.render({ canvasContext: canvas.getContext('2d'), viewport });
    try {
      await task.promise;
    } catch (err) {
      if (err?.name === 'RenderingCancelledException') return;
      throw err;
    }
    if (mine !== drawSeq) return;

    if (page !== target) stage.scrollTop = 0;
    page = target;
    msg.hidden = true;
    canvas.hidden = false;
    canvas.setAttribute('aria-label', `Giáo trình, trang ${page} trên ${doc.numPages}`);

    const progress = recordPageViewed(chapterId, page, doc.numPages, studentId);
    const viewed = progress.chapterProgress[String(chapterId)].viewedPages;
    $('pdf-page-input').value = page;
    reader.querySelector('[data-pdf="prev"]').disabled = page <= 1;
    reader.querySelector('[data-pdf="next"]').disabled = page >= doc.numPages;
    [...pages.children].forEach((btn, i) => {
      const read = viewed.includes(i + 1);
      btn.classList.toggle('is-read', read);
      btn.setAttribute('aria-label', `Trang ${i + 1}${read ? ', đã đọc' : ''}`);
      if (i + 1 === page) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    onPage(progress);
  }

  async function open(rawUrl, startPage = 1) {
    const mine = ++openSeq;
    drawSeq++;
    revokeActiveBlob();
    let url = resolvePath(sanitizeUrl(rawUrl));
    const fail = (text, showDirectLink = true) => {
      canvas.hidden = true;
      msg.hidden = false;
      msg.innerHTML = showDirectLink
        ? `${text} <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Mở trực tiếp file PDF</a>`
        : text;
    };
    doc = null;
    page = 0;
    pages.innerHTML = '';
    canvas.hidden = true;
    msg.hidden = false;
    msg.textContent = 'Đang tải thư viện đọc PDF tham khảo…';

    if (isIdbUrl(rawUrl)) {
      try {
        const resolved = await resolveIdbBlobUrl(rawUrl);
        if (mine !== openSeq) {
          if (resolved?.objectUrl) URL.revokeObjectURL(resolved.objectUrl);
          return;
        }
        if (!resolved?.objectUrl) {
          fail('File PDF này được giảng viên tải cục bộ trên một trình duyệt/máy khác. Hãy yêu cầu giảng viên gửi file PDF hoặc chia sẻ bằng đường dẫn URL công khai.', false);
          return;
        }
        activeObjectUrl = resolved.objectUrl;
        url = resolved.objectUrl;
      } catch {
        if (mine !== openSeq) return;
        fail('Không đọc được file PDF cục bộ từ trình duyệt này.', false);
        return;
      }
    }
    try {
      await ensurePdfJsLoaded();
    } catch {
      if (mine !== openSeq) return;
      fail('Không tải được thư viện đọc PDF. Tài liệu PDF là tham khảo tùy chọn — bạn vẫn học đủ 100% kiến thức ngay trên web.');
      return;
    }
    if (mine !== openSeq) return;
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
    try {
      const loaded = await window.pdfjsLib.getDocument(url).promise;
      if (mine !== openSeq) return;
      doc = loaded;
      $('pdf-page-input').max = doc.numPages;
      $('pdf-page-total').textContent = `/ ${doc.numPages}`;
      pages.innerHTML = Array.from({ length: doc.numPages }, (_, i) => `<button type="button" data-page="${i + 1}">${i + 1}</button>`).join('');
      await show(startPage);
    } catch (err) {
      if (mine !== openSeq) return;
      console.warn('PDF.js:', err);
      fail('Không mở được giáo trình này.');
    }
  }

  reader.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-page]')?.dataset.page;
    const action = e.target.closest('[data-pdf]')?.dataset.pdf;
    if (jump) show(Number(jump));
    if (action === 'prev') show(page - 1);
    if (action === 'next') show(page + 1);
    if (action === 'fit') zoom = 1;
    if (action === 'in') zoom = Math.min(2.5, zoom + 0.2);
    if (action === 'out') zoom = Math.max(0.6, zoom - 0.2);
    if (['fit', 'in', 'out'].includes(action)) show(page);
  });
  $('pdf-page-input').addEventListener('change', (e) => show(parseInt(e.target.value, 10) || page));
  reader.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowLeft') show(page - 1);
    if (e.key === 'ArrowRight') show(page + 1);
  });
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (page) show(page); }, 200);
  };
  window.addEventListener('resize', onResize);

  return {
    open,
    destroy() {
      openSeq++;
      drawSeq++;
      task?.cancel();
      revokeActiveBlob();
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    }
  };
}
