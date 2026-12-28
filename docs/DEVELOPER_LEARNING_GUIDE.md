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

- Lời giải thích bằng chữ **không được chấm** và không bắt buộc; hệ thống ghi `PENDING_REVIEW`.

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
| Dự án chương chấm được | `project-tasks.js`, `tests/projects.test.mjs` | Dùng lại biểu mẫu bài S; tên ô phải khác nhau, trùng là không lưu được |
| Hình đề không lộ đáp án | `s-figures.js`, test đầu trong `tests/v11-quality.test.mjs` | Dữ liệu tách khỏi hàm vẽ `drawFigure` |
| Sửa lỗi trước khi làm bài mới | `drills.js`, `deep-renderer.js` → `drillHtml`, `bindDrill` | Luyện không tính là bằng chứng độc lập |

Bẫy đã gặp thật: bỏ dấu tiếng Việt xong, “chỉnh hợp” thành `chinh hop`, chứa chuỗi `hinh`, nên Mentor tưởng đang hỏi về hình. Sửa bằng `\b` (ranh giới từ).

Tự làm: (1) thêm ý định “ví dụ” cho Mentor và viết test; (2) giải thích vì sao làm lại đúng đề cũ chỉ được `practice`; (3) thêm một ca lỗi vào test rồi đoán kết quả trước khi chạy.

## 2d. Đợt sửa V11: ôn đúng đề, không lộ đáp án, hình cơ chế

| Muốn hiểu | Bắt đầu đọc ở | Ý chính |
|---|---|---|
| Đề của một lượt ôn | `review.js` → `pickReview`; `api.js` → `assignReview` | Địa chỉ `/S/on/<mã lượt>` mang ý định ôn; đề được gán một lần theo mã lượt nên tải lại, Back hay mở hai thẻ vẫn là đề đó |
| “Đề đã xem” | `review.js` → `fingerprint` | So nội dung đã chuẩn hóa, không so mã đề; đổi thứ tự phương án vẫn là đề cũ |
| Các lớp của bài S | `deep-renderer.js` → `formPhases` | Trả mảng các nhóm: số → kết luận → câu dựa trên kết luận (`after`) → vì sao, vận dụng. Lớp sau chỉ được dựng khi lớp trước đã chốt |
| Câu C, T của đề sinh | `review.js` → `modelQuestions` | Đổi một dữ kiện, chạy lại mô hình, so dấu của hiệu; không viết tay đáp án |
| Bảng tra trong đề | `cases/tables.js` → `tableText` | Bước S chỉ có máy tính số học nên phân vị, diện tích phải cho sẵn, kèm giá trị nhiễu |
| Lỗi hay gặp | `progress.js` → `errorSummary` | Một hàm thuần cho Tổng quan và Error DNA; đồng hạng thì nêu đủ, dưới 5 lỗi thì nói chưa đủ dữ liệu |
| Việc nên làm | `progress.js` → `nextMoves` | Thứ tự: ôn đến hạn → bản nháp → bài gần nhất → chương |
| “Vì sao đúng?” | `mechanisms/index.js` → `mountMechanism` | Mỗi bài là dữ liệu `{ask, stages, view(bước, x)}`; hàm `view` thuần, trả chuỗi SVG kèm bảng số |

**Quy tắc ngày ôn.** Ngày tính theo giờ địa phương của máy người học. Mốc là D+1, 3, 7, 14, 30 kể từ ngày tự làm đúng lần đầu. Ôn muộn không bị bỏ: bài vẫn nằm trong danh sách đến hạn tới khi làm. Chỉ lượt độc lập, đúng, với đề chưa xem mới đẩy lịch; sai, có gợi ý hoặc chỉ mở hình thì không.

**Truy vết một lỗi thật từ giao diện tới hàm.** Triệu chứng: Error DNA → “Làm bài mới” lại mở case 1.000 ảnh đã xem.

1. Nút là thẻ `<a>`; xem `href` trong Elements: `…/S`, không có gì nói đây là lượt ôn.
2. `student-dashboard.html` tách hash, gọi `renderCurriculum` với bước `S`.
3. Bước S mở thẻ đầu tiên là S1, dùng đúng case mở đầu. Nguyên nhân: **ý định ôn bị mất ở đường dẫn**, không phải ở hàm chọn đề.
4. Viết test trước: `pickReview` không được trả S1 hay đề có trong lịch sử. Chạy, thấy đỏ.
5. Sửa: `reviewHref` tạo địa chỉ có mã lượt; bước S đọc mã và gọi `assignReview`. Chạy lại, thấy xanh, rồi mở trình duyệt kiểm đúng màn hình.

**Vì sao 91 test xanh mà vẫn sót lỗi này?** Mỗi test cũ nhìn một câu hỏi hoặc một hàm. Lỗi A nằm ở đường nối nút → địa chỉ → thẻ. Lỗi B nằm giữa hai câu: phương án ở câu sau ghi “20% lỗi”, đúng bằng đáp án câu trước; từng câu riêng lẻ đều đúng. Lỗi C là hai màn hình tự tính cùng một số theo hai cách. Bài học: ngoài test từng hàm, cần test quan hệ giữa các phần (`tests/v11-execution.test.mjs`).

Một ví dụ khác: test cũ hỏi Mentor bằng câu viết sẵn cho bộ quy tắc. Khi thử câu tự nhiên “…thì **mô hình** sai?”, chữ `mo hinh` khớp mẫu `hinh` nên Mentor nói về hình vẽ. Test mới (`tests/mentor-dna.test.mjs`) còn tự đưa vào câu trả lời sai toán để chắc rằng bộ chấm bắt được.

**Tốc độ cũng là lỗi.** Hình 8.6 từng mất 6 giây vì mỗi điểm vẽ lại tìm phân vị t bằng hàng chục lần tích phân. `studentTQuantile` giờ nhớ kết quả theo `(p, df)`: cùng đầu vào thì cùng đầu ra nên nhớ lại là an toàn.

Tự làm: (1) xóa `(?<!mo )` trong `LESSON_INTENTS`, chạy test, đọc thông báo, sửa lại; (2) thêm bước 4 khác cho bài 1.1 và viết oracle; (3) giải thích vì sao khóa phần tính không phải là bảo mật (ai mở DevTools cũng đọc được đáp án).

## 2e. Đợt 01B: luyện từng câu theo lỗi và máy tính khoa học

Đường đi của một câu trả lời: `adaptive/panel.js` (nút, ô nhập) → `engine.js` → chấm → chẩn đoán → chọn đề kế tiếp → lưu → vẽ lại. Lõi không chạm DOM hay LocalStorage nên test chạy được bằng Node.

| Phần | Tệp | Nhận callback nào |
|---|---|---|
| Chấm | `adaptive/grade.js` → `createGrader(compare)` | `compare`: thế nào là “khớp” |
| Chẩn đoán | `adaptive/diagnose.js` → `createDiagnoser(compare)` | Cùng `compare`; chỉ gán lỗi khi khớp đúng một cách sai đã biết |
| Chọn đề | `adaptive/select.js` → `makeSelector(filter, rank)` | `filter` loại đề đã gặp, `rank` xếp ưu tiên |
| Lời giải | `adaptive/solution.js` → `buildSteps(renderFigure)` | `renderFigure`: vẽ hình của từng bước |
| Lịch | `adaptive/schedule.js` → `createScheduler(clock)` | `clock`: đồng hồ giả trong test |
| Ghép lại | `adaptive/engine.js` → `createAdaptive({...})` | `load`, `onChange`, `onAttempt`, `isSeen` |

Bốn luồng callback thật: `onAttempt` ghi lượt làm và trạng thái trong một lần lưu; `goRepair` mở đúng cặp N; `onRender` ẩn hoặc hiện phần chỉ dành cho lúc đã nộp; `defer(run)` của đề kiểm tra giữ việc chấm tới khi nộp.

**API của lõi.** `open(slot)`, `view(slot)`, `answer(slot, attemptId, stepId, raw)`, `probe`, `advance`, `hint`, `peek`, `theorySeen`, `next`. `slot` là `S1`, `S2`, `S3`, `review` hoặc `any`. Trạng thái nằm ở `lens.adaptive[lessonId]` của từng người học (`getAdaptive`, `saveAdaptive` trong `api.js`); mã người học là khóa lưu trữ, hạn ôn ở `mastery.due` và `lens.schedules`.

**Thêm mẫu cho một bài (đợt 02–05).**

1. Tạo `adaptive/templates/<id>.js` theo `ch01-conditional.js`: xuất mặc định mảng mẫu, kèm `errors` và `contrasts`.
2. Mỗi mẫu có `level`, `context`, `structure`, `skills`, `sample`, `draw(rng)`, `valid(p)`, `build(p)`. `build` trả `prompt`, `fig`, `steps`; mỗi bước có đáp án tính ra, `wrongs` hoặc `options` kèm lý do sai, và `explain`.
3. Thêm một dòng vào `AUTHORED` trong `adaptive/catalog.js`.
4. Thêm kỳ vọng tính bằng cách khác vào `ORACLE` trong `tests/v11b-templates.test.mjs`, và mã bài vào `AUTHORED` của hai tệp test.

**Máy tính.** `calc/engine.js` tách ký hiệu, dựng cây theo ưu tiên rồi mới tính; không dùng `eval`. `calc/session.js` giữ trạng thái, `calc/panel.js` là giao diện dùng chung cho bài học, trang riêng và đề kiểm tra (`persist: false`).

Tự làm: (1) đổi `compare` để chấp nhận lệch 10%, đoán test nào đỏ rồi chạy; (2) đặt `LADDERS` cho một mã lỗi về `{ contrast: 1 }` và giải thích màn hình đổi ra sao; (3) thêm một mẫu S1 cho bài 1.7 theo bốn bước trên.

### Đợt 02: thí nghiệm và đồng bộ trực quan

- `js/modules/visual-lens/lab.js`, `lab-widget.js`: thí nghiệm mở rộng có hai chế độ Khám phá và Tự kiểm tra; một `model` là nguồn chung cho hình, bảng và lời.
- `js/modules/adaptive/templates/ch0*.js`: 9 mẫu S và 3 bài nền mỗi bài; đăng ký ở `catalog.js`; đáp số đối chiếu bằng `tests/oracles-ch1-2.mjs`.
- Thang cột: `B(items, top)` cố định `top` để số không đổi thì cột không đổi cỡ.
- Phương án trắc nghiệm có thể mang `why`, lời giải thích riêng khi chọn sai.

### Đợt 06: Mentor đọc đúng trạng thái đang mở

- `js/modules/student/mentor-context.js`: hàm thuần. `contextKey` cho biết câu trả lời còn đúng không; `contextReply` chọn câu theo ý định và trạng thái; `checkTurn` là hội thoại nhiều lượt.
- `js/modules/curriculum/ask-ai.js` `mountAskAi`: khung “Hỏi AI” (một lối vào duy nhất); `deep-renderer.js` đưa vào callback `mentorContext()` để đọc bài tại lúc hỏi.
- Callback: `mentorContext`, `sync`, `getSnapshot`, `snapshot`. Higher-order function: `find`, `filter`, `map`, `flatMap`, `reduce`.

**Truy một lỗi từ giao diện tới hàm** (ví dụ lịch sử: trang AI Tutor đã gộp vào “Hỏi AI” ở đợt 05). Triệu chứng: hỏi “Trang AI Tutor có khóa khi đang làm bài S không?” thì thấy vẫn trả lời. (1) Tìm hàm vẽ trang: `renderTutor` trong `tutor.js`. (2) Tìm điều kiện khóa: `solvingNow`, chỉ đọc `getDrafts`. (3) Tìm nơi bài luyện lưu: `adaptive/panel.js` dùng kho khác. (4) Viết ca tái hiện (làm dở một bước, mở Mentor, mong bị khóa). (5) Sửa điều kiện, chạy lại ca đó và `node --test tests/`.

**Vì sao test đạt hết vẫn lọt lỗi.** Mỗi test cũ gọi một câu hỏi độc lập, không có “trước đó người học đã đổi gì”. Lỗi nằm giữa hai lượt: đổi dữ kiện rồi mà câu cũ còn đó. Muốn bắt được, test phải dựng hai trạng thái và so hai câu trả lời.

### Đợt 07: truy một lỗi tràn màn hình

Triệu chứng: ở 360 px, bước N bài 3.2 kéo ngang được. (1) Đo `scrollWidth - clientWidth`. (2) Tìm phần tử ngoài cùng vượt mép: `.table-wrap` rộng hơn `.ex-right`. (3) Nguyên nhân: `.ex-right` là lưới, cột ngầm giãn theo nội dung. (4) Sửa bằng `grid-template-columns: minmax(0, 1fr)`; bảng cuộn trong khung của nó. Test Node không thấy được lỗi này vì không dựng bố cục.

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
| `renderV4Question(…, { onAnswered })` khi nộp lượt ôn — `deep-renderer.js` | `onAnswered({ ok, att, rubric })` | sau khi lượt đã lưu; `att` là `null` nếu trình duyệt không lưu được | `mountTransfer` |
| `assignReview(id, choose)` — `api.js` | `choose()` chọn đề | chỉ khi lượt ôn chưa có đề | `reviewTask` |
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

## V12 • Lần theo một thao tác của người mới

1. Bấm “Tôi mới bắt đầu” ở `login.html` → `startNewLearner()` trong `js/api.js` → `#curriculum/intro`.
2. `renderIntroView()` (`curriculum/ch00-intro.js`) nhận mã bài nền → `mountFoundation()` (`curriculum/foundation.js`): hàm vẽ thuần `draw(state)`, callback `onAnswer` gọi `recordFoundation()`.
3. Trong bài chính, `deep-renderer.js` gọi `mountPrecheck()` và `mountLessonLadders()` (`curriculum/warmups.js`, dữ liệu 39 bài ở `starters.js`).

Tự viết lại: `gradePrecheck()` (chuỗi → đúng/sai/chưa hợp lệ) và `gradeStep()`.


## V12.1 đợt 12: 42 câu vấn đáp, 8 demo

Trả lời bằng lời của mình, rồi mở đúng tệp và đổi điều khiển trong “Thí nghiệm mở rộng” của bài để chứng minh. Cột “Ý cần có” chỉ dùng để tự chấm sau khi đã trả lời. Số dòng đúng tại ngày viết.

| Bài | Câu hỏi | Ý cần có | Mã |
| --- | --- | --- | --- |
| 1.1 | Đổi trọng số một nhánh thì vì sao các lá vẫn cộng bằng 1? | mỗi tầng chia hết phần của tầng trước | `visual-lens/ch01.js:28` |
| 1.2 | Vì sao đổi giao sang hợp là 12 → 43 mà không ai đổi CLB? | chỉ câu hỏi đổi; 30+25−12 | `visual-lens/ch01.js:115` |
| 1.3 | Khi nào phải chia cho k!? | khi các cách xếp cùng một nhóm không được tính riêng | `visual-lens/ch01.js:218` |
| 1.4 | Tăng số lần mô phỏng thì đại lượng nào không đổi? | xác suất mô hình; tần suất mới dao động | `visual-lens/ch01.js:281` |
| 1.5 | Giữ hai tổng biên, tăng phần giao thì hợp đổi thế nào? | giảm đúng bằng phần tăng | `visual-lens/ch01.js:325` |
| 1.6 | Đảo điều kiện thì cái gì đổi? | mẫu số; nhóm rỗng thì không xác định | `visual-lens/ch01.js:376` |
| 1.7 | Không hoàn lại thì nhánh thứ hai khác gì? | phụ thuộc kết quả lần đầu | `visual-lens/ch01.js:439` |
| 1.8 | Vì sao không lấy trung bình cộng hai tỷ lệ nhóm? | phải nhân tỷ trọng rồi cộng | `visual-lens/ch01.js:493` |
| 2.1 | Tỷ lệ nền giảm thì precision ra sao, vì sao? | báo nhầm chiếm nhiều hơn trong mẫu số | `visual-lens/ch02.js:12` |
| 2.2 | CDF nhảy ở đâu và nhảy bao nhiêu? | tại giá trị có khối lượng, bằng PMF | `visual-lens/ch02.js:66` |
| 2.3 | Mật độ dương mà xác suất tại một điểm bằng 0, vì sao? | xác suất là diện tích, bề rộng bằng 0 | `visual-lens/ch02.js:112` |
| 2.4 | Tổng biên lấy từ bảng chung thế nào? | cộng theo hàng hoặc theo cột | `visual-lens/ch02.js:174` |
| 2.5 | Vì sao phân phối điều kiện cộng bằng 1? | chia cho xác suất của nhóm, nhóm phải dương | `visual-lens/ch02.js:218` |
| 3.1 | E(X) khác trung bình cộng các giá trị ở đâu? | có trọng số theo xác suất | `visual-lens/ch03.js:17` |
| 3.2 | Cùng tâm, sao phương sai khác? | bình phương khoảng cách tới tâm | `visual-lens/ch03.js:85` |
| 3.3 | Đổi dấu a thì phương sai có âm không? | không; nhân a², trục đảo chiều | `visual-lens/ch03.js:141` |
| 3.4 | Một điểm ngoại lệ làm r đổi thế nào? Khi nào r không xác định? | r nhạy ngoại lệ; phương sai 0 | `visual-lens/ch03.js:198` |
| 4.1 | p = 0 hoặc 1 thì phân phối trông ra sao? | dồn hết về một đầu | `visual-lens/ch04.js:24` |
| 4.2 | Vì sao miền giá trị co lại khi rút không hoàn lại? | không thể lấy quá số đang có | `visual-lens/ch04.js:70` |
| 4.3 | Đổi x sang z thì diện tích có đổi không? | không, chỉ đổi thang trục | `visual-lens/ch04.js:129` |
| 4.4 | Hỏi gì trước khi chọn nhị thức hay siêu bội? | có hoàn lại, độc lập, n cố định | `visual-lens/ch04.js:193` |
| 5.1 | Mẫu to có sửa được lệch chọn mẫu không? | không; cần trọng số hoặc lấy lại | `visual-lens/ch05.js:22` |
| 5.2 | Thêm ngoại lệ thì trung bình hay trung vị đổi nhiều hơn? | trung bình | `visual-lens/ch05.js:89` |
| 5.3 | n gấp 4 thì SE ra sao, cần giả định gì? | giảm nửa; độc lập, cùng σ | `visual-lens/ch05.js:139` |
| 5.4 | Ghép cặp khác hai nhóm độc lập ở đâu? | lấy hiệu trên cùng đối tượng | `visual-lens/ch05.js:194` |
| 5.5 | Vì sao bậc tự do là n − 1? | đã dùng trung bình mẫu; cần tổng thể chuẩn | `visual-lens/ch05.js:261` |
| 6.1 | Phân biệt độ chệch và độ phân tán trên hình. | lệch tâm khỏi tham số; tản quanh tâm | `visual-lens/ch06.js:25` |
| 6.2 | Vì sao mức tin cậy cao hơn thì khoảng rộng hơn? | hệ số tới hạn lớn hơn | `visual-lens/ch06.js:71` |
| 6.3 | Khi nào Wald cho khoảng vô lý? | p̂ gần 0 hoặc 1, n nhỏ; dùng Wilson | `visual-lens/ch06.js:138` |
| 6.4 | Đảo hiệu thì khoảng [L, U] thành gì? | [−U, −L] | `visual-lens/ch06.js:194` |
| 6.5 | Vì sao làm tròn cỡ mẫu lên? | làm tròn xuống thì sai số vượt mục tiêu | `visual-lens/ch06.js:242` |
| 7.1 | Đổi α có đổi p không? | không; chỉ đổi ngưỡng và kết luận | `visual-lens/ch07.js:31` |
| 7.2 | Tô đuôi nào và quyết định lúc nào? | theo H₁, đặt trước khi xem dữ liệu | `visual-lens/ch07.js:102` |
| 7.3 | Dữ liệu ghép cặp tính SE thế nào? | từ độ lệch chuẩn của các hiệu | `visual-lens/ch07.js:164` |
| 7.4 | Vì sao SE trong kiểm định dùng p₀? | tính dưới giả định H₀ | `visual-lens/ch07.js:241` |
| 7.5 | Đảo A/B thì gì đổi, gì giữ? | dấu hiệu đổi; p hai phía giữ | `visual-lens/ch07.js:305` |
| 8.1 | Tương quan mạnh có suy ra nhân quả không? | không; và chỉ trong miền đã đo | `visual-lens/ch08.js:39` |
| 8.2 | OLS tối thiểu cái gì? | tổng bình phương phần dư dọc | `visual-lens/ch08.js:79` |
| 8.3 | Phần dư cong và hình phễu báo gì khác nhau? | sai dạng; phương sai đổi | `visual-lens/ch08.js:113` |
| 8.4 | Khi nào không lấy được log? | giá trị ≤ 0; nhớ đổi ngược thang | `visual-lens/ch08.js:147` |
| 8.5 | Đổi mức tin cậy thì b₁ có đổi không? | không; chỉ khoảng đổi | `visual-lens/ch08.js:182` |
| 8.6 | Vì sao khoảng dự đoán rộng hơn khoảng cho trung bình? | thêm dao động của một quan sát; xa tâm rộng hơn | `visual-lens/ch08.js:213` |

### Tám demo (mỗi chương một, khoảng 3 phút)

| Chương | Mở | Làm | Phải thấy |
| --- | --- | --- | --- |
| 1 | `#curriculum/1/lens/ch01-event-algebra/E` | Đổi biểu thức giao → hợp, rồi t 12 → 13 | 12 → 43 → 42 |
| 2 | `#curriculum/2/lens/ch02-bayes/E` | Giảm tỷ lệ nền | precision giảm, mẫu số là TP + FP |
| 3 | `#curriculum/3/lens/ch03-linear-transform/E` | Đổi dấu a | trục đảo, phương sai nhân a² |
| 4 | `#curriculum/4/lens/ch04-binomial/E` | Kéo p tới 0 rồi 1 | khối lượng dồn một đầu |
| 5 | `#curriculum/5/lens/ch05-clt/E` | n gấp 4 | SE giảm nửa |
| 6 | `#curriculum/6/lens/ch06-mean-ci/E` | Tăng mức tin cậy | khoảng rộng ra |
| 7 | `#curriculum/7/lens/ch07-hypothesis-logic/E` | Đổi α | vùng bác bỏ đổi, p giữ |
| 8 | `#curriculum/8/lens/ch08-ols/E` | Đổi hệ số góc | phần dư và SSE tính lại |

### Bốn việc phải tự trình diễn trên mã

1. **Callback khi kéo thanh trượt:** `js/modules/visual-lens/lab-widget.js`, chỗ `root.addEventListener('input', onInput)`. Lần theo `onInput` → `spec.model` (hàm thuần) → `spec.view`.
2. **HOF chọn bài:** `getMicroLesson` và `getChapterMicroLessons` trong `js/modules/curriculum/registry.js`.
3. **Bỏ phản hồi AI cũ:** `js/modules/curriculum/ask-ai.js`, so `contextKey(context())` trước và sau khi chờ; khác hoặc đã hủy thì trả `null`.
4. **Vì sao khóa không nằm trong JS:** trình duyệt chỉ gọi proxy `workers/mentor-proxy/`; khóa đặt bằng secret của máy chủ (xem `docs/CHATBOT_DEPLOY.md`). Mã gửi xuống trình duyệt thì ai cũng đọc được.
