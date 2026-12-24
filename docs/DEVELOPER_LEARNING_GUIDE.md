# StatLens — tài liệu học mã nguồn và chuẩn bị vấn đáp (CSE122)

Số dòng ứng với mã ở đợt "final fix V10.1". Sau khi sửa mã, tìm lại bằng tên hàm.

Cách dùng: đọc câu hỏi → **đoán** → mở tệp kiểm tra → tự gõ lại → chạy `node --test tests/`. AI được dùng để hỏi và xin gợi ý; phần gõ mã do bạn làm.

## 1. Kiến trúc

```
*.html  (mỗi trang: <script type="module">)
  ├─ js/api.js        dữ liệu: ensureDB → db.json → LocalStorage; đăng nhập demo; tiến độ
  ├─ js/main.js       khung trang, menu, escapeHtml, renderKatexIn, showToast
  └─ js/modules/
       student/*      các mục trong student-dashboard (định tuyến bằng hash)
       curriculum/*   42 bài, chấm K/C/T
       visual-lens/*  hình SVG và tương tác
       calculator.js, distribution.js, lens-math.js   toán thuần, không đụng DOM
css/*.css   ·   tests/*.test.mjs   ·   db.json (dữ liệu mẫu)
```

- **Route:** `student-dashboard.html:60` tách `location.hash` thành tên mục và tham số; `:70` nghe `hashchange`. Ví dụ `#curriculum/4/lens/ch04-poisson/S`.
- **Dữ liệu:** `ensureDB()` (`js/api.js:184`) nạp `db.json` lần đầu rồi dùng bản trong LocalStorage; `saveDBSync()` (`:211`) ghi lại. Đây là CRUD giả lập, không có máy chủ.
- **Khóa lưu trữ:** `statlens_db_v3` (dữ liệu), `statlens_auth_v2` (người đăng nhập), `statlens_progress_v2` (tiến độ theo mã người dùng). `sessionStorage`: bước đang xem của ví dụ, lộ trình đóng/mở, chế độ tập trung.
- **Phân quyền:** `requireRole()` (`js/api.js:1297`) chỉ chạy ở trình duyệt. **Không phải bảo mật thật**: ai mở DevTools cũng sửa được.

## 2. Bốn luồng phải kể được từ đầu đến cuối

### A. Đóng/mở lộ trình
`renderCurriculum()` (`js/modules/student/curriculum.js`) in `<details class="roadmap-collapse">`. Trình duyệt tự đóng/mở `details` khi bấm `summary` hoặc nhấn Enter/Space, không cần JS. JS chỉ **nhớ** lựa chọn: nghe `click` trên `summary` (chạy trước khi `open` đổi) rồi ghi `statlens_roadmap_open`. Mũi tên là `summary::after` trong `css/lens.css`, xoay 180° nhờ `[open]`.

- Vì sao không nghe sự kiện `toggle`? Vì `toggle` cũng chạy khi trang tự đặt `open` mặc định.

### B. Đổi bước ở N → hình tô sáng
Bấm "Bước tiếp" → `go(i)` (`js/modules/visual-lens/examples.js:219`) → kẹp `i` trong khoảng hợp lệ → `draw()` vẽ lại SVG theo khóa tô của bước → `onStepChange(at)` → `mountNExamples` lưu bước vào `sessionStorage`. Chiều ngược: bấm một vùng trên hình (`:247`) → tìm bước có cùng khóa → `go(found)`.

### C. Nộp S → K/C/T → Error DNA → bài mới
`renderV4Question` (`js/modules/curriculum/deep-renderer.js:86`) → người học nộp → `gradeConstructed` (`:56`) chấm từng ô → `rubricOf` (`s-rubric.js:32`) gom thành K (tính), C (hiểu), T (vận dụng) → `handleResult` (`:147`) → `recordLensAttempt` (`js/api.js:780`) lưu lượt làm → `onAnswered` → `offerRepair(rubric)` (`:380`) hiện nút tới đúng ví dụ và bước → S mở bài mới chưa xem.

- Lời giải thích bằng chữ **không được chấm**; độ dài ≥ 20 ký tự chỉ chặn nộp trống.

### D. Máy tính
`student-stats-calculator.html`: `run()` đọc ô nhập → `parseDatasetInput` → `computeConfidenceInterval` (`js/modules/calculator.js`) → vẽ bảng, hình, lời giải. Có lỗi thì ẩn kết quả cũ và không cho lưu.

**Câu chuyện lỗi nên kể:** trang từng trắng hoàn toàn vì `import { saveDB }` trong khi `api.js` chỉ xuất `saveDBSync`. Với ES Modules, một tên import sai làm **cả module không chạy**. Test hàm toán vẫn xanh vì không nạp trang. `tests/imports.test.mjs` giờ chặn lỗi này.

## 2b. Không gian học một trang (đợt Learning Workspace)

**Vì sao không tải lại trang:** mọi bài nằm sau hash. `student-dashboard.html:70` nghe `hashchange` rồi dựng lại phần thân. Chọn bài ở sidebar gọi `history.pushState` (thêm mục lịch sử, không phát `hashchange`) rồi tự dựng bài; đổi bước L/E/N/S dùng `history.replaceState`. Back/Forward phát `hashchange` nên trang dựng đúng bài cũ; tải lại đọc bài và bước từ URL.

**Bố cục:** lộ trình 8 chương là `<details class="cur-road">` nằm trên cùng, có Ẩn/Hiện. Bên dưới, `css/lens.css`, khối “Không gian học một trang”: `.ws` là lưới `216px minmax(0, 1fr)`; `.ws-side` dính trên cùng và có thanh cuộn riêng; dưới 900px thành ngăn kéo (`bindDrawer`, `curriculum.js:594`: mở, Đóng, Escape, trả focus). `minmax(0, …)` cho cột con co lại thay vì đẩy trang rộng ra.

**Một case cho L, E, N, S1:** `js/modules/curriculum/cases/` giữ 42 case. Mỗi case có `in` (thanh trượt), `run(p)` (mô hình: số, hình, đáp án), `steps`, câu C và T. `withCase()` (`cases/index.js:18`) gắn case vào `locate` và `solve.caseQuestion` trong `registry.js`.

**Lần theo một thao tác:** kéo thanh trượt ở E → sự kiện `input` (`anchor-lab.js`) → đổi `params` → `draw()` gọi `runCase` → `drawFigure` và bảng số → ghi `statlens_anchor:<bài>`. Bấm “Ghi nhận quan sát” → `onObservation` → `markStepEvidence('E', …)`.

**Lần theo sửa lỗi:** nộp S1 → `gradeConstructed` → `rubricOf` → `offerRepair` hoặc drawer Error DNA → `repairTarget(mã bài, K/C/T)` → `focusPair` (`deep-renderer.js:343`) chọn thẻ cặp ví dụ, đi tới bước, đặt focus.

**HOF và callback mới:**

| Hàm | Callback / hàm nhận vào | Đồng bộ? | Test |
|---|---|---|---|
| `createTabs(buttons, panels, { onSelect })` — `workspace.js:16` | `onSelect(i)` lưu thẻ đang mở | đồng bộ | `workspace.test.mjs` |
| `mountTools(bar, panel, context)` — `workspace.js:133` | `context()` đọc bài và bước lúc mở drawer (closure) | đồng bộ | kiểm trên trình duyệt |
| `mountAnchorLab(host, lesson, { onObservation })` — `anchor-lab.js:6` | `onObservation(record)` | khi bấm nút | kiểm trên trình duyệt |
| `mountNExamples(…, { onShow })` — `n-stage.js:51` | `onShow(i)` mở đúng thẻ trước khi cuộn | đồng bộ | `callbacks.test.mjs` |

**Tự làm (trên nhánh thử):** đổi bề rộng sidebar thành 200px và đo lại; đổi chevron thành quay 90°; thêm thanh trượt thứ tư cho case 1.1 và viết oracle cho nó trong `cases.test.mjs`.

## 2c. Đợt V11: bốn luồng mới

| Muốn hiểu | Bắt đầu đọc ở | Ý chính |
|---|---|---|
| Mentor trả lời theo bài | `tutor.js` → `answerForLesson` | Mảng `[ý định, mẫu, hàm lấy nội dung]`; `find` chọn ý định đầu tiên khớp (callback trong dữ liệu) |
| Trạng thái lỗi K/C/T | `s-rubric.js` → `diagnoses` | `reduce` trên lịch sử lượt làm, không lưu thêm gì |
| Hình đề không lộ đáp án | `s-figures.js`, test đầu trong `tests/v11-quality.test.mjs` | Dữ liệu tách khỏi hàm vẽ `drawFigure` |
| Sửa lỗi trước khi làm bài mới | `drills.js`, `deep-renderer.js` → `drillHtml`, `bindDrill` | Luyện không tính là bằng chứng độc lập |

Bẫy đã gặp thật: bỏ dấu tiếng Việt xong, “chỉnh hợp” thành `chinh hop`, chứa chuỗi `hinh`, nên Mentor tưởng đang hỏi về hình. Sửa bằng `\b` (ranh giới từ).

Tự làm: (1) thêm ý định “ví dụ” cho Mentor và viết test; (2) giải thích vì sao làm lại đúng đề cũ chỉ được `practice`; (3) thêm một ca lỗi vào test rồi đoán kết quả trước khi chạy.

## 3. Khái niệm: hỏi – đáp – tự làm

| Chủ đề | Xem ở | Thầy có thể hỏi | Gợi ý ý chính (tự diễn đạt lại) | Tự làm | Đúng khi | Phản biện |
|---|---|---|---|---|---|---|
| ES Modules | đầu `calculator.js` | Sao không mở bằng `file://`? | Module tải qua HTTP, bị chặn nguồn gốc | Tách một hàm ra tệp mới rồi import | Không lỗi console | Sai tên import thì chuyện gì xảy ra? |
| DOM và sự kiện | `examples.js:225` | `addEventListener` khác `onclick`? | Gắn nhiều hàm được, không ghi đè nhau | Thêm nút "Về bước 1" | Bấm được bằng phím | Gắn hai lần thì sao? |
| Delegation | `curriculum.js`, nghe trên `#cur-roadmap` | Vì sao nghe ở `<ol>`? | Một trình xử lý cho mọi nút con, kể cả nút vẽ lại | Đổi một danh sách khác sang delegation | Vẫn đúng sau khi vẽ lại | `closest()` để làm gì? |
| Kiểm tra đầu vào | `calculator.js` `parseDatasetInput` | "7,5 8,0" hiểu thế nào? | Phẩy là thập phân khi các số cách nhau bằng khoảng trắng | Hỗ trợ phân số `1/4` | Có test đúng và sai | "1,2" là một số hay hai? |
| Mảng: map/filter/reduce | `computeDescriptiveStats` | `reduce` trả về gì? | Một giá trị tích lũy | Viết phương sai bằng một `reduce` | Khớp `[1..5]` → 2,5 | Vì sao chia n−1? |
| Closure và trạng thái | `examples.js:183` biến `at` | `at` sống ở đâu sau khi hàm trả về? | Các hàm bên trong vẫn giữ nó | Thêm bộ đếm số lần bấm | Mỗi ví dụ đếm riêng | Để `at` toàn cục thì hỏng gì? |
| SVG | `examples.js` hàm `P` | Đổi giá trị thành tọa độ ra sao? | Hàm tỉ lệ tuyến tính, trục y ngược | Thêm vạch trung bình | Không tràn khung | Vì sao trục phải chứa cả dải PI? |
| Lưu trữ | `api.js:196`, `:212` | LocalStorage khác SessionStorage? | Sống lâu so với theo tab | Lưu cỡ chữ người dùng chọn | Còn sau tải lại | JSON hỏng thì sao? |
| An toàn | `main.js:42` `escapeHtml` | Vì sao phải escape? | Chữ người dùng có thể thành HTML/script | Tìm một chỗ in chữ người dùng và giải thích | Nhập `<img onerror>` chỉ ra chữ | Phân quyền này tin được không? |
| Responsive, truy cập | `css/responsive.css`, `lens.css` | Sao lưới từng tràn trên điện thoại? | Ô lưới mặc định không co dưới nội dung: `min-width: 0` | Thêm một bảng rộng | Cuộn trong khung, trang không tràn | `aria-pressed` dùng khi nào? |

`fetch` chỉ dùng để nạp `db.json` và tài liệu; không có API máy chủ. Mentor chạy theo luật trên máy, không phải mô hình AI.

## 4. Higher-order function (HOF) và callback

HOF là hàm **nhận hàm** làm tham số hoặc **trả về hàm**. Callback là hàm được truyền vào để nơi khác gọi sau.

| HOF của dự án | Callback | Gọi lúc nào | Nơi gọi |
|---|---|---|---|
| `mountExample(host, ex, { onStepChange, onRegionSelect })` — `examples.js:183` | `onStepChange` | mỗi lần đổi bước (đồng bộ) | `n-stage.js:55` |
| `mountNExamples(hosts, lesson, { renderGuided })` — `n-stage.js:51` | `renderGuided(slot, onResult)` | ngay khi dựng bài | `deep-renderer.js:555` |
| `renderV4Question(container, { item, onAnswered })` — `deep-renderer.js:86` | `onAnswered` | sau khi người học nộp (bất đồng bộ theo sự kiện) | `deep-renderer.js:460`, `:556`, `:620` |
| `createVisualWidget(host, spec, { onObservation })` — `visual-lens/widget.js:47` | `onObservation` | khi người học ghi nhận xét | `deep-renderer.js:46`, `:449` |

Đoạn nguyên văn:

```js
// examples.js:219
const go = (i) => {
  at = Math.min(steps.length - 1, Math.max(0, i));
  draw();
  onStepChange(at);
};
// n-stage.js:55
const controller = mountExample(hosts[i], example, {
  onStepChange: (at) => storage?.setItem(key, String(at)),
  ...
});
// deep-renderer.js:187
if (onAnswered) onAnswered({ ok, att, rubric });
// deep-renderer.js:468
onAnswered: () => markStepEvidence('E', { checkSubmitted: true })
```

Bản thu nhỏ để tự viết lại:

```js
function makeStepper(total, onChange = () => {}) {   // HOF
  let at = 0;                                        // closure giữ trạng thái
  return (delta) => {
    at = Math.min(total - 1, Math.max(0, at + delta));
    onChange(at);                                    // callback
    return at;
  };
}
```

**Vì sao cần:** hàm vẽ ví dụ không biết gì về lưu trữ; nơi gọi quyết định làm gì khi đổi bước. Nhờ vậy `tests/callbacks.test.mjs` chạy được với một `storage` giả.

**Sửa trực tiếp:** (1) thêm callback `onExpand(isOpen)` cho `mountExample`; (2) làm `renderGuided` đếm số lần sai và đổi chữ nút; (3) viết test cho (1) theo mẫu `callbacks.test.mjs`.

## 5. Lộ trình 14 ngày (đổi được)

| Ngày | Việc | Sản phẩm |
|---|---|---|
| 1 | Chạy máy chủ tĩnh, chạy test, vẽ sơ đồ mục 1 | Sơ đồ tay |
| 2 | HTML/CSS của dashboard, chevron | Bài 1 |
| 3 | Hash routing | Thêm một mục thử |
| 4 | `api.js`: ensureDB, save, tiến độ | Giải thích 3 khóa lưu trữ |
| 5 | Máy tính: đọc, dự đoán kết quả | Bài 3 |
| 6 | Toán: phương sai, CI, Bayes | Bài 2, 6 |
| 7 | Vấn đáp thử 1 | Ghi chỗ bí |
| 8 | SVG và `examples.js` | Bài 7 |
| 9 | HOF, callback, closure | `makeStepper` |
| 10 | Chấm K/C/T, Error DNA | Kể luồng C |
| 11 | Debug: cố ý làm hỏng một import, tìm lại | Nhật ký lỗi |
| 12 | Viết test | Bài 6, 8 |
| 13 | Vấn đáp thử 2 và 3 | Sửa câu yếu |
| 14 | Thử thách cuối | Demo |

## 6. Mười bài lập trình (mở gợi ý lần lượt)

1. **Chevron thu gọn mới** cho một khối bất kỳ, dùng được bằng phím. <details><summary>Gợi ý 1</summary>Phần tử HTML nào tự đóng/mở?</details><details><summary>Gợi ý 2</summary>`details`/`summary` và `[open]` trong CSS.</details>
2. **Bảng Bayes từ dữ liệu** bằng `map`/`reduce`: vào `[{name, prior, rate}]`, ra hậu nghiệm. <details><summary>Gợi ý 1</summary>Mẫu số chung là gì?</details><details><summary>Gợi ý 2</summary>`reduce` tính Σ prior×rate, rồi `map` chia.</details>
3. **Máy tính nhận phân số** `1/4`. <details><summary>Gợi ý 1</summary>Đã có hàm đọc phân số cho bài tập: tìm `parseNumericAnswer`.</details><details><summary>Gợi ý 2</summary>Xử lý mẫu số 0.</details>
4. **Giải thích `onStepChange`** cho bạn cùng nhóm trong 2 phút, rồi thêm số bước đã xem. <details><summary>Gợi ý</summary>Một `Set` trong closure.</details>
5. **Sửa lỗi "không lưu tiến độ"**: nhờ bạn cố ý xóa một `onAnswered`, bạn tìm lại. <details><summary>Gợi ý 1</summary>Đặt breakpoint ở `recordLensAttempt`.</details><details><summary>Gợi ý 2</summary>Ai gọi nó? Callback nào bị mất?</details>
6. **Test toán** cho trung vị mẫu chẵn và lẻ. <details><summary>Gợi ý</summary>Tự tính tay trước, không lấy kết quả của hàm làm đáp án.</details>
7. **Thêm vạch trung vị** vào hình chấm của máy tính. <details><summary>Gợi ý</summary>Xem `js/modules/plots.js`.</details>
8. **Test thao tác**: tính lỗi thì không được lưu. <details><summary>Gợi ý</summary>Tách phần quyết định "có được lưu không" thành hàm thuần rồi test.</details>
9. **Lọc lịch sử phép tính** theo tên, có nhãn cho ô tìm. <details><summary>Gợi ý</summary>`filter` + sự kiện `input`; escape khi in.</details>
10. **Nút xuất CSV lịch sử.** <details><summary>Gợi ý</summary>Xem `csvEscapeCell` trong `api.js`; vì sao ô bắt đầu bằng `=` nguy hiểm?</details>

## 7. Câu hỏi vấn đáp

1. `let`, `const` khác gì? 2. Module khác script thường? 3. `async/await` dùng ở đâu? 4. DOM là gì? 5. Sự kiện nổi bọt là gì? 6. `preventDefault` ở form máy tính để làm gì? 7. `map` khác `forEach`? 8. `reduce` tính tổng bình phương thế nào? 9. HOF là gì, kể 4 cái trong dự án. 10. Callback đồng bộ và bất đồng bộ khác nhau ở đâu, ví dụ nào? 11. Closure giữ `at` thế nào? 12. Vì sao đổi hash không tải lại trang? 13. LocalStorage lưu được object không? 14. Vì sao phải `escapeHtml`? 15. Phân quyền frontend có an toàn không? 16. Phương sai mẫu chia cho gì và vì sao? 17. Khi nào dùng t thay Z? 18. Khoảng tin cậy 95% nghĩa là gì (và không nghĩa là gì)? 19. Vì sao một import sai làm trắng trang? 20. Test xanh mà trang hỏng được không? 21. K, C, T khác nhau ra sao? 22. Phần nào AI làm, bạn đã kiểm bằng cách nào?

## 8. Ba buổi bảo vệ thử (15 phút, một bạn đóng vai thầy)

1. **Demo và kiến trúc:** đăng nhập → giáo trình → đóng/mở lộ trình → kể route và dữ liệu.
2. **Mã sống:** thầy chọn một trong bốn HOF, bạn chỉ định nghĩa, nơi gọi, rồi sửa một chi tiết nhỏ.
3. **Sự cố:** thầy làm hỏng một dòng, bạn tìm bằng Console và Network, giải thích nguyên nhân.

Chấm: chạy được · chỉ đúng tệp/hàm · giải thích bằng lời mình · tự sửa được. Đạt 3/4 mới coi là xong.

## 9. Thử thách cuối (không xin đáp án sẵn từ AI)

Thêm vào máy tính chế độ "tỷ lệ": nhập số thành công và cỡ mẫu, ra khoảng Wilson, có kiểm lỗi, lời giải từng bước, một HOF và test đối chiếu tính tay.

## 10. Nhật ký trung thực

Phần lớn mã trong đợt này do trợ lý AI viết. Ai hiểu phần nào **chưa được kiểm chứng**. Mỗi thành viên tự điền vào `docs/ai-usage-report.md`: phần AI sinh, phần mình đọc và kiểm, phần mình tự viết, lỗi mình tự tìm.
