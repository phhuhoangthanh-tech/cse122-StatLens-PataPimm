# StatLens — Phase 0 audit (2026-12-12)

Audited commit `c7d8fbd` on `main`: full read of the Guest, Student and shared code, the app run locally, and statistics
functions checked against table values. Lecturer/Admin pages were only checked as consumers of shared code.

## 1. Architecture

| Layer | Files | Notes |
| --- | --- | --- |
| Pages | `index.html`, `login.html`, `student-*.html`, `pages/{visitor,student,teacher,admin}/` | Static multi-page app, one inline ES module per page |
| Data | `js/api.js` + `db.json` | `db.json` seeds LocalStorage (`statlens_db_v3`, `statlens_auth_v2`, `statlens_progress_v2`) |
| Shell | `js/main.js` | `renderAppShell` (all roles), public header/footer, toast, escaping, KaTeX |
| Maths | `js/modules/distribution.js`, `js/modules/calculator.js` | PDF/CDF/quantiles + SVG chart; descriptive stats, CI, one-sample test |
| Styles | `css/style.css` (tokens, all roles), `css/guest.css`, `css/responsive.css` | No student-only stylesheet |
| CDN | KaTeX 0.16.11, PDF.js 3.11.174, Google Fonts | Needs a network connection on demo day |

`renderDistributionSVG` is used only by Guest/Student pages. `computeDescriptiveStats`, `renderAppShell` and
`style.css` are also used by Lecturer/Admin, so changes there must be additive.

## 2. Feature inventory (all present and kept)

Guest: landing, μ/σ chart, Normal/Binomial preview, 8-chapter preview, feedback form.
Student: overview, attendance (code/QR/GPS), 8 chapters + PDF.js, reading timer, exercises with the 2/3 unlock rule, Q&A,
AI Tutor (rules only), Error DNA, 3 detective missions, 64 flashcards, 8-question timed exam, 5-distribution lab,
calculator (descriptive + CI), hypothesis test, formula sheet, profile, notifications.

## 3. Guest UX audit

1. **The curve never appears to move.** The x-axis was always μ ± 4σ and the y-axis always fitted the peak, so every
   normal curve had the same silhouette; only tick labels changed. This hid the product's central idea.
2. `68.27%` in the hero is hard-coded text.
3. Hero offers "Góp ý chủ đề" as the second action instead of starting to learn.
4. No mobile navigation: links disappear below 768px with no replacement.
5. Feature cards are text only; chapter cards all read "Khóa". Internal wording ("Màn hình 2") is visible to guests.
6. The login page says guests can use the calculator; they cannot.

## 4. Student UX audit

1. **Every correct answer is option A** (24 exercises + 8 exam questions, all `correctIndex: 0`).
2. **Detective missions 2 and 3 are solved by the default dropdown values**: submit without reading, get 120 points.
3. Roadmap order is hard-coded for 4 columns, so phones show chapters 1-2-3-4-8-7-6-5.
4. Opening "Giáo trình" always starts at chapter 1 and page 1, and records chapter 1 as recently read.
5. Error DNA always recommends "Chương 4 & 6", and names a "most frequent mistake" when there are none.
6. Any flashcard click after an exam shows the exam again without its result; answers can be changed and resubmitted.
7. Finishing chapter 8 announces "Đã mở khóa chương tiếp theo".
8. Student pages never load Inter/JetBrains Mono, so they do not match the landing page.
9. One-click check-in stores an invented IP and GPS position without saying they are simulated.

## 5. Technical debt and bugs

| # | Where | Problem | Evidence |
| --- | --- | --- | --- |
| 1 | `chiSquareCDF` | Wrong for df = 1 (integrates over a singularity) | χ²(3.841; 1) returns 1.000, correct 0.950. Also corrupts the critical-value table |
| 2 | `computeHypothesisTest` | Sample with s = 0 gives `NaN` and "do not reject" | `[5,5,5]`, μ₀ = 5 |
| 3 | `parseDatasetInput` | Vietnamese decimals are split silently | `7,5 8,0` becomes 7, 5, 8, 0 |
| 4 | Explorer number inputs | No upper limit on n and λ | n = 1e7 freezes the tab |
| 5 | PDF reader | Fast chapter switching renders the old PDF and records its pages to the wrong chapter | No request token or render cancel |
| 6 | `index.html`, `profile.html`, formula page | DB/user text reaches `innerHTML` unescaped | A display name with markup executes |
| 7 | `register.html` | Duplicate student codes accepted; login then opens the other account | |
| 8 | CI chart | Interval always drawn at the same pixels whatever the data | |
| 9 | `student-dashboard.html` | 1,300 lines, seven features in one inline script | |
| 10 | Tests | None | |

## 6. Agent Skills

| Skill | Status | Why |
| --- | --- | --- |
| superpowers:using-superpowers, brainstorming | Read | Process. The approval gate was skipped because the brief already orders implementation after the audit |
| ponytail, ponytail-audit | Read | Audit criteria, smallest complete change |
| dataviz | Read, palette validator run | Chart colours and interaction |
| built-in-browser | Read | Checking the real UI |
| superpowers:verification-before-completion, ponytail-review | Phase 7 | Final check |
| Vercel Skills, Headroom, OmniRoute | Not in this session's skill list | Not needed for the work |

## 7. Plan

1. Design system: new `css/student.css`; additive tokens only in `style.css`.
2. Maths first, with tests: fix items 1–4, fixed chart axes, two-sample t-test for mission 2.
3. Guest: header, hero, one dataset followed through three modules, curriculum, feedback, login/register.
4. Student: shell, dashboard, curriculum, then tools, then Tutor / Error DNA / Detective / Quiz.
   Panels move out of `student-dashboard.html` into `js/modules/student/`.
5. Regression pass on every role at 1440 / 1280 / 768 / 390.

Unchanged: routes, LocalStorage keys, `db.json`, the 2/3 unlock rule, detective points.

## 8. Risks

| Risk | Mitigation |
| --- | --- |
| Shell change leaks into Lecturer/Admin | New shell parts render only for `role === 'student'`; other roles re-checked |
| Saved progress in browsers | Same keys and shapes; new fields are optional |
| CDN offline during the demo | Text fallback for KaTeX; direct file link for PDFs. Open the app once beforehand |
| `23110123` is already at chapter 8 | Show unlocking with `23110145` (chapter 5) or a newly registered account |
