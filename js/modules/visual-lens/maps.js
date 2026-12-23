/** V9 §6A.2 — bản đồ 8 chương. Cạnh: [từ, tới, quan hệ, kiểu]; kiểu: pre (cần trước), cmp (đối chiếu). */
const e = (from, to, label, type = 'pre') => ({ from, to, label, type });
const map = (chapter, ids, question, edges, bridge) => ({ chapter, ids, question, bridge, edges: edges.map((x) => e(...x)) });
const id = (code) => `ch${code}`;
const chain = (prefix, list) => list.map((s) => id(`${prefix}-${s}`));

const [s, ev, ct, pm, ad, co, ind, tp] = chain('01', ['sample-space', 'event-algebra', 'counting', 'probability-model', 'addition', 'conditional', 'independence', 'total-prob-bridge']);
const [by, di, cn, jt, cr] = chain('02', ['bayes', 'discrete', 'continuous', 'joint', 'conditional-rv']);
const [ex, va, li, cor] = chain('03', ['expectation', 'variance', 'linear-transform', 'correlation']);
const [bi, hy, no, sm] = chain('04', ['binomial', 'hypergeometric', 'normal', 'select-model']);
const [sp, de, clt, df, chi] = chain('05', ['sampling', 'descriptive', 'clt', 'difference', 'chi-square']);
const [pe, mci, pci, dci, ss] = chain('06', ['point-estimate', 'mean-ci', 'proportion-ci', 'difference-ci', 'sample-size']);
const [hl, om, tm, op, abt] = chain('07', ['hypothesis-logic', 'one-mean', 'two-means', 'one-proportion', 'ab']);
const [sc, ols, dg, tr, inf, itv] = chain('08', ['scatter', 'ols', 'diagnostics', 'transform', 'coefficient-inference', 'intervals']);

export const MAPS = [
  map(1, [s, ev, ct, pm, ad, co, ind, tp], 'Điều gì có thể xảy ra?', [[s, ev, 'chọn tập con'], [s, ct, 'liệt kê không trùng'], [s, pm, 'gán trọng số'], [ev, ad, 'hợp, bù'], [pm, ad, 'cần để'], [ev, co, 'giao và nhóm xét'], [pm, co, 'cần để'], [co, ind, 'nhân điều kiện'], [co, tp, 'tổng theo phân hoạch'], [ind, tp, 'đối chiếu phụ thuộc', 'cmp']], 'Cầu nối 2.1 Bayes'),
  map(2, [by, di, cn, jt, cr], 'Đổi kết quả ngẫu nhiên thành con số', [[di, cn, 'đối chiếu rời rạc và liên tục', 'cmp'], [di, jt, 'mở rộng hai biến'], [cn, jt, 'mở rộng hai biến'], [jt, cr, 'chuẩn hóa theo nhóm'], [by, cr, 'điều kiện trên biến cố']], 'Cầu nối chương 3: E, Var, Cov'),
  map(3, [ex, va, li, cor], 'Chi phí hay hiệu suất nào ổn định?', [[ex, va, 'đo phân tán'], [ex, li, 'tổng và biến đổi'], [va, li, 'cần để'], [li, cor, 'đo liên hệ có dấu']], 'Cầu nối chương 5 (SE) và chương 8 (hồi quy)'),
  map(4, [bi, hy, no, sm], 'Dữ liệu được tạo ra thế nào?', [[bi, sm, 'lặp độc lập, p cố định'], [hy, sm, 'lấy không hoàn lại'], [no, sm, 'mô hình liên tục có căn cứ']], 'Cầu nối chương 5–7: phân phối thống kê'),
  map(5, [sp, de, clt, df, chi], 'Dữ liệu thu được có đại diện?', [[sp, de, 'tóm tắt mẫu'], [de, clt, 'lặp lấy mẫu'], [sp, df, 'thiết kế so sánh'], [de, chi, 'phân phối của s²']], 'Cầu nối chương 6: ước lượng'),
  map(6, [pe, mci, pci, dci, ss], 'Từ mẫu, biết tham số tới mức nào?', [[pe, mci, 'khoảng cho trung bình'], [pe, pci, 'khoảng cho tỷ lệ'], [mci, dci, 'hiệu, ghép cặp'], [pci, dci, 'hiệu hai tỷ lệ'], [mci, ss, 'đảo bài toán'], [pci, ss, 'đảo bài toán']], 'Cầu nối chương 7: kiểm định'),
  map(7, [hl, om, tm, op, abt], 'Chênh lệch thật hay nhiễu ngẫu nhiên?', [[hl, om, 'cần để'], [hl, tm, 'cần để'], [hl, op, 'cần để'], [hl, abt, 'cần để'], [om, tm, 'mở rộng thiết kế', 'cmp'], [op, abt, 'mở rộng so sánh', 'cmp']], 'Cầu nối 8.5: kiểm định hệ số'),
  map(8, [sc, ols, dg, tr, inf, itv], 'Dự đoán độ trễ từ dữ liệu thế nào?', [[sc, ols, 'khớp đường'], [ols, dg, 'kiểm phần dư'], [dg, tr, 'phát hiện cấu trúc cong'], [ols, inf, 'suy luận độ dốc'], [dg, inf, 'cần để'], [inf, itv, 'bất định của mục tiêu']], 'Cầu nối AI: loss, tổng quát hóa, bất định')
];

/** Tầng của mỗi nút theo cạnh "pre" (đường dài nhất); ném lỗi nếu có chu trình. */
export function mapLayers({ ids, edges }) {
  const pre = edges.filter((x) => x.type === 'pre');
  const depth = (node, seen = []) => {
    if (seen.includes(node)) throw new Error(`Chu trình tiên quyết tại ${node}`);
    return Math.max(0, ...pre.filter((x) => x.to === node).map((x) => depth(x.from, [...seen, node]) + 1));
  };
  return ids.reduce((layers, node) => {
    const level = depth(node);
    const next = Array.from({ length: Math.max(layers.length, level + 1) }, (_, i) => layers[i] || []);
    next[level] = [...next[level], node];
    return next;
  }, []);
}
