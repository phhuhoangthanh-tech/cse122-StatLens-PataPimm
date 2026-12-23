/**
 * StatLens V7/V8 Project Tracks (4 đường dự án, 8 milestone) & TLU Signature Case (Section 5.5 & 5.7)
 * - Dữ liệu T1–T6 là bộ giả lập học tập (synthetic: true) về kiểm định chất lượng cảm biến/số liệu đo.
 * - KHÔNG phải hệ thống cảnh báo lũ hay ra quyết định an toàn công trình thực tế.
 */
import { combinations, computeSimpleOLS, computePairedTTest, computeDiscreteExpectationVariance } from '../lens-math.js';
import { computeConfidenceInterval } from '../calculator.js';

export const PROJECT_TRACKS = [
  {
    id: 'P-SPAM',
    name: 'Trợ lý lọc email (AI Classification)',
    drivingQuestion: 'Cảnh báo nào thực sự đáng tin khi thư rác hiếm gặp?',
    dataStatus: 'synthetic',
    chapters: [1, 2, 6]
  },
  {
    id: 'P-QUALITY',
    name: 'Xưởng cà phê & Chất lượng đo lường (TLU Case)',
    drivingQuestion: 'Lấy mẫu đúng, đo độ ổn định và kiểm chứng quy trình / cảm biến có đạt chuẩn?',
    dataStatus: 'synthetic',
    chapters: [1, 2, 3, 4, 5, 6, 7, 8]
  },
  {
    id: 'P-AI',
    name: 'Kiểm định mô hình AI & A/B Testing',
    drivingQuestion: 'Phiên bản hệ thống mới tốt hơn thật hay chỉ do biến thiên mẫu?',
    dataStatus: 'synthetic',
    chapters: [1, 2, 3, 4, 5, 6, 7, 8]
  },
  {
    id: 'P-COMMUTE',
    name: 'Dự đoán thời gian đi học của sinh viên',
    drivingQuestion: 'Dữ liệu giúp lên kế hoạch dự phòng và đo rủi ro trễ giờ ra sao?',
    dataStatus: 'synthetic',
    chapters: [1, 2, 3, 8]
  }
];

/**
 * TLU Signature Case (Section 5.7): Chất lượng dữ liệu cảm biến mực nước (giả lập giáo dục).
 * Disclaimer bắt buộc: dữ liệu tổng hợp học toán XSTK, không dùng vận hành công trình hay dự báo lũ.
 */
export const TLU_SIGNATURE_CASE = {
  id: 'TLU-SENSOR-QUALITY-V8',
  title: 'TLU Signature Case: Kiểm định chất lượng dữ liệu cảm biến (Giả lập học tập)',
  disclaimer: 'Bộ số liệu tổng hợp (synthetic) phục vụ học Xác suất & Thống kê cho sinh viên Đại học Thủy lợi; KHÔNG phải dữ liệu thủy văn thực tế và KHÔNG dùng cho cảnh báo lũ hay vận hành công trình.',
  synthetic: true,
  fixtures: {
    T1: {
      id: 'TLU-T1', chapters: [1, 2], unit: 'lần kiểm tra',
      description: '1.000 lần test nhãn sự cố giả lập: 100 lỗi cảm biến, 900 bình thường; gắn cờ 80 lỗi và 90 bình thường.',
      table: { flagFault: 80, flagNormal: 90, noFlagFault: 20, noFlagNormal: 810 }
    },
    T2: {
      id: 'TLU-T2', chapters: [3], unit: 'cm',
      description: 'Sai số thiết bị X ∈ {−2, 0, 2} cm với p = [0,25; 0,50; 0,25] so với thiết bị Y ∈ {−1, 1} cm với p = [0,5; 0,5].',
      distX: [{ x: -2, p: 0.25 }, { x: 0, p: 0.5 }, { x: 2, p: 0.25 }],
      distY: [{ x: -1, p: 0.5 }, { x: 1, p: 0.5 }]
    },
    T3: {
      id: 'TLU-T3', chapters: [4], unit: 'thiết bị',
      description: 'So sánh 10 lần test Bernoulli độc lập (p = 0,1) với rút 10 thiết bị không hoàn lại từ kho 20 chiếc có 2 lỗi.',
      binomial: { n: 10, p: 0.1 },
      hypergeom: { N: 20, K: 2, n: 10 }
    },
    T4: {
      id: 'TLU-T4', chapters: [5, 6], unit: 'cm',
      description: '5 thử nghiệm độc lập sai số cảm biến so với chuẩn (cm): [−2, −1, 0, 1, 2] (giả định iid chuẩn cho bài tập).',
      values: [-2, -1, 0, 1, 2]
    },
    T5: {
      id: 'TLU-T5', chapters: [7], unit: 'giây',
      description: 'Chênh lệch thời gian xử lý ghép cặp (A − B) trên cùng 6 bộ test (giây): [1, 2, 1, 3, 2, 3].',
      diffs: [1, 2, 1, 3, 2, 3]
    },
    T6: {
      id: 'TLU-T6', chapters: [8], unit: 'cm',
      description: 'Hiệu chuẩn minh họa 5 điểm: x = [1, 2, 3, 4, 5] cm, y = [3, 5, 5, 8, 9] cm (không ngoại suy ngoài [1; 5]).',
      points: [{ x: 1, y: 3 }, { x: 2, y: 5 }, { x: 3, y: 5 }, { x: 4, y: 8 }, { x: 5, y: 9 }]
    }
  }
};

/** Kiểm chứng độc lập toàn bộ oracle T1–T6 bằng bộ công cụ toán xác định. */
export function computeTluOracles() {
  const { T1, T2, T3, T4, T5, T6 } = TLU_SIGNATURE_CASE.fixtures;
  const totalT1 = T1.table.flagFault + T1.table.flagNormal + T1.table.noFlagFault + T1.table.noFlagNormal;
  const flaggedT1 = T1.table.flagFault + T1.table.flagNormal;
  const t1 = {
    pJoint: T1.table.flagFault / totalT1,
    pFaultGivenFlag: T1.table.flagFault / flaggedT1,
    pFlagGivenFault: T1.table.flagFault / (T1.table.flagFault + T1.table.noFlagFault),
    accuracy: (T1.table.flagFault + T1.table.noFlagNormal) / totalT1
  };
  const t2x = computeDiscreteExpectationVariance(T2.distX);
  const t2y = computeDiscreteExpectationVariance(T2.distY);
  const t3 = {
    pAtLeastOneBinomial: 1 - Math.pow(1 - T3.binomial.p, T3.binomial.n),
    pAtLeastOneHypergeom: 1 - combinations(T3.hypergeom.N - T3.hypergeom.K, T3.hypergeom.n) / combinations(T3.hypergeom.N, T3.hypergeom.n)
  };
  const t4 = computeConfidenceInterval({ values: T4.values, confidence: 0.95 });
  const t5 = computePairedTTest({ diffs: T5.diffs, mu0: 0, tail: 'two', alpha: 0.05 });
  const t6 = computeSimpleOLS(T6.points);
  return { t1, t2x, t2y, t3, t4, t5, t6 };
}

export const CHAPTER_MILESTONES = {
  1: { trackId: 'P-SPAM', tluRef: 'T1', title: 'Mốc 1/8: Bảng 2×2 & quyết định theo điều kiện', task: 'Phân biệt P(lỗi | cờ) = 80/170 ≈ 47,06% với xác suất đồng thời 80/1000 = 8% (TLU-T1).' },
  2: { trackId: 'P-SPAM', tluRef: 'T1', title: 'Mốc 2/8: Cập nhật Bayes & cảnh báo mất cân bằng', task: 'So sánh Precision 47,06% vs Accuracy 89% (và mô hình luôn báo “không lỗi” đạt 90% nhưng Recall = 0).' },
  3: { trackId: 'P-COMMUTE', tluRef: 'T2', title: 'Mốc 3/8: So sánh độ ổn định cùng kỳ vọng', task: 'Thiết bị X (Var = 2 cm²) vs Y (Var = 1 cm²) cùng E = 0 cm — quyết định theo mức biến động (TLU-T2).' },
  4: { trackId: 'P-QUALITY', tluRef: 'T3', title: 'Mốc 4/8: Chọn mô hình Nhị thức vs Siêu bội', task: '10 phép thử độc lập (65,13%) khác rút 10 từ kho 20 chiếc không hoàn lại (29/38 ≈ 76,32%) (TLU-T3).' },
  5: { trackId: 'P-QUALITY', tluRef: 'T4', title: 'Mốc 5/8: Thiết kế mẫu & phân biệt SD vs SE', task: 'Mẫu 5 phép thử [−2,−1,0,1,2] cm có s ≈ 1,581 cm nhưng SE ≈ 0,707 cm; tránh thiên lệch chọn mẫu (TLU-T4).' },
  6: { trackId: 'P-QUALITY', tluRef: 'T4', title: 'Mốc 6/8: Khoảng tin cậy cho sai số hiệu chuẩn', task: 'KTC 95% Student t (df = 4) = [−1,96; +1,96] cm; chứa 0 không chứng minh thiết bị hoàn toàn không lệch.' },
  7: { trackId: 'P-AI', tluRef: 'T5', title: 'Mốc 7/8: Kiểm định ghép cặp hai thuật toán', task: 'Paired t trên 6 bộ test chung: t ≈ 5,477 (df = 5), p ≈ 0,0028 (2 phía) — nêu rõ giới hạn cỡ mẫu (TLU-T5).' },
  8: { trackId: 'P-COMMUTE', tluRef: 'T6', title: 'Mốc 8/8: Hồi quy hiệu chuẩn & Capstone', task: 'OLS ŷ = 1,5 + 1,5x (SSE = 1,5; R² = 93,75%) trên [1; 5] cm — không ngoại suy ngoài miền đo (TLU-T6).' }
};

export function getChapterProjectMilestone(chapterId) {
  const m = CHAPTER_MILESTONES[Number(chapterId)];
  if (!m) return null;
  const track = PROJECT_TRACKS.find((t) => t.id === m.trackId);
  const fixture = TLU_SIGNATURE_CASE.fixtures[m.tluRef];
  return { ...m, track, fixture, disclaimer: TLU_SIGNATURE_CASE.disclaimer };
}
