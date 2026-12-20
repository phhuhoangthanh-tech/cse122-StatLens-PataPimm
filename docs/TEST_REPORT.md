# Báo cáo Kiểm thử Kỹ thuật — StatLens LENS × Error DNA

**Ngày kiểm thử:** 20/12/2026 | **Nhánh:** `dev` (từ commit nền `a2629a5`)

## 1. Kiểm thử đơn vị tự động (Node.js built-in test runner)

**Lệnh chạy:**
```bash
node --test tests/stats.test.mjs tests/lens.test.mjs
```

**Kết quả thực tế:** `15/15 PASS`, `0 FAIL`, thời gian `111.96 ms`, không có warning.

| Nhóm kiểm thử | Nội dung đã xác minh | Kết quả |
|---|---|---|
| `tests/stats.test.mjs` (8 bài baseline) | Normal Z, Binomial, Poisson, Student t, χ², khoảng mở, `parseDatasetInput`, thống kê mô tả CH05, KTC & biên, 3 nhiệm vụ Detective | **PASS (8/8)** |
| Chuẩn & Nhị thức tham chiếu | `N(0,1)` `P(-1≤Z≤1) ≈ 0,682689`; `B(10; 0,25)` `P(X≥5) ≈ 0,0781269`; `N(250; 2,2²)` `P(245≤X≤255) ≈ 0,97695` | **PASS** |
| Hành trình vàng 16 gói cà phê (`ds-quality`) | `x̄ = 248,625`, `s ≈ 0,8315`, `SE ≈ 0,2079`, `df = 15`, `t* ≈ 2,1315`, `CI 95% ≈ [248,18; 249,07]`, `t ≈ −6,6148`, `p < 0,0001`, tỷ lệ quan sát `15/16`; bài chuyển giao dây chuyền B không bác bỏ `H₀` (`p > 0,25`) | **PASS** |
| Bayes Lab | `π = 10%, TPR = 90%, FPR = 5%` → `90/135 = 66,67%`; `π = 1%` → `9/58,5 = 15,38%`; mẫu số `0` trả `posterior = null` kèm thông báo; biên `π = 0/1` | **PASS** |
| Sampling & CLT Lab | Seed tái lập cùng kết quả, `SE = σ/√n` giảm khi `n` tăng (`30 → 100`), giá trị thực nghiệm khớp dung sai | **PASS** |
| A/B Test & OLS | Z hai tỷ lệ (`40/200` vs `54/200`, `Δ = +7%`); OLS `R² > 0,99`, phân biệt trong miền vs ngoại suy (`x = 200`) | **PASS** |
| Toàn vẹn Schema 8 chương | Khớp đúng 8 chương ID `1..8` trong `db.json`, mọi `sourceIds` và `misconceptionId` đều hợp lệ | **PASS** |
| State migration, CSV & Mentor Guardrails | `normalizeLensState` bảo toàn state cũ; `csvEscapeCell` trung hòa `=`, `+`; `evaluateMentorRequest` chặn khi `assessmentMode === 'independent'` và từ chối prompt injection | **PASS** |

## 2. Kiểm thử máy chủ HTTP tĩnh cục bộ

**Lệnh chạy:** `python -m http.server 5500` và kiểm tra HTTP status trên 13 đường dẫn gốc, đường dẫn lồng (`/pages/visitor/...`, `/pages/student/...`, `/pages/teacher/...`), CSS/JS module và `db.json`.

**Kết quả thực tế:** Tất cả **13/13** endpoint trả về `HTTP 200 OK`.

## 3. Phạm vi chưa kiểm thử tự động (ghi nhận trung thực)

- Chưa chạy E2E trình duyệt tự động đầy đủ cho toàn bộ luồng đăng nhập 4 vai trò (SV/GV/Admin/Khách) và mobile viewport 360px; khuyến nghị kiểm tra thủ công theo `docs/DEMO_SCRIPT.md` trên `http://localhost:5500`.
- Chưa thực nghiệm trên nhóm sinh viên thật (xem `docs/RESEARCH_PROTOCOL.md`).
