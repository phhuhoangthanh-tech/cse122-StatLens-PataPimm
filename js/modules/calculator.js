/**
 * StatLens Smart Statistical Calculator Engine (js/modules/calculator.js)
 * Thực hiện tính toán thống kê mô tả & suy diễn chính xác kèm 7 bước giải thích tiếng Việt.
 */

import { normalCDF, normalQuantile, studentTCDF, studentTQuantile } from './distribution.js';

const NUMBER = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;

export function parseDatasetInput(raw) {
  const text = String(raw ?? '').replace(/−/g, '-');
  // "7,5 8,0 6,5": khi số được ngăn bằng khoảng trắng hoặc dấu chấm phẩy thì dấu phẩy là dấu thập phân.
  const decimalComma = /^\s*-?\d+(,\d+)?(\s*[\s;]\s*-?\d+(,\d+)?)+\s*;?\s*$/.test(text);
  // "1,5" đứng riêng là một số hay hai số? Chỉ chắc là hai khi cả hai vế đã có dấu chấm thập phân ("7.5,8.0").
  const unclear = !decimalComma && text.split(/[\s;]+/).map((t) => t.replace(/^,+|,+$/g, '').split(','))
    .find((parts) => parts.length === 2 && !parts.every((x) => x.includes('.')));
  if (unclear) {
    return { error: `Chưa rõ “${unclear.join(',')}” là một số hay hai số. Nếu dấu phẩy là phần thập phân, hãy ngăn các số bằng khoảng trắng hoặc dấu chấm phẩy (7,5 8,0). Nếu dấu phẩy ngăn các số, thêm khoảng trắng sau nó (7, 5) và không viết dấu phân cách hàng nghìn.` };
  }
  const tokens = (decimalComma ? text.replace(/,/g, '.') : text).split(/[\s,;]+/).filter(Boolean);
  const numbers = tokens.map((t) => (NUMBER.test(t) ? Number(t) : NaN));
  if (numbers.length === 0 || numbers.some((v) => !Number.isFinite(v))) {
    return { error: 'Dữ liệu chứa ký tự không phải số hoặc đang trống. Vui lòng nhập các số cách nhau bằng dấu phẩy hoặc khoảng trắng.' };
  }
  return { values: numbers };
}

export function computeDescriptiveStats(values) {
  const n = values.length;
  if (n === 0) throw new Error('Mẫu dữ liệu rỗng.');
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((acc, v) => acc + v, 0);
  // Dữ liệu hằng: lấy thẳng giá trị đó, nếu không sai số dấu phẩy động (0,1 + 0,1 + 0,1) tạo ra s > 0 giả.
  const constant = sorted[0] === sorted[n - 1];
  const mean = constant ? sorted[0] : sum / n;

  const median = n % 2 === 1
    ? sorted[(n - 1) / 2]
    : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;

  // Mode calculation
  const freq = new Map();
  let maxFreq = 0;
  values.forEach((v) => {
    const c = (freq.get(v) || 0) + 1;
    freq.set(v, c);
    if (c > maxFreq) maxFreq = c;
  });
  const modes = maxFreq > 1
    ? [...freq.entries()].filter(([, c]) => c === maxFreq).map(([v]) => v)
    : [];

  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;

  const sumSqDiff = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const populationVariance = sumSqDiff / n;
  // n = 1: chia cho n − 1 = 0 nên phương sai mẫu không xác định, không phải bằng 0.
  const sampleVariance = n > 1 ? sumSqDiff / (n - 1) : NaN;
  const sampleSD = Math.sqrt(sampleVariance);
  if (![sum, sumSqDiff].every(Number.isFinite)) throw new Error('Giá trị quá lớn, phép tính bị tràn số. Hãy đổi đơn vị đo.');

  return {
    n,
    sum,
    mean,
    median,
    modes,
    min,
    max,
    range,
    sumSqDiff,
    populationVariance,
    sampleVariance,
    sampleSD
  };
}

function assertKnownSigma(knownSigma) {
  if (knownSigma !== null && !(knownSigma > 0 && Number.isFinite(knownSigma))) {
    throw new Error('Độ lệch chuẩn tổng thể σ phải là số dương. Hãy để trống nếu chưa biết σ.');
  }
}

/**
 * Khoảng tin cậy cho trung bình tổng thể μ với 7 bước chi tiết.
 * Phân biệt rõ trường hợp biết σ (dùng Z) và chưa biết σ (dùng Student's t).
 */
export function computeConfidenceInterval({ values, confidence = 0.95, knownSigma = null }) {
  const stats = computeDescriptiveStats(values);
  const { n, mean, sampleSD } = stats;
  assertKnownSigma(knownSigma);
  if (n < 2 && knownSigma === null) {
    throw new Error('Cần ít nhất 2 quan sát khi chưa biết độ lệch chuẩn tổng thể σ.');
  }

  const alpha = 1 - confidence;
  const useZ = knownSigma !== null;
  const sigmaUsed = useZ ? knownSigma : sampleSD;
  const se = sigmaUsed / Math.sqrt(n);
  const df = n - 1;
  const critical = useZ
    ? normalQuantile(1 - alpha / 2)
    : studentTQuantile(1 - alpha / 2, df);

  const margin = critical * se;
  const lower = mean - margin;
  const upper = mean + margin;
  const pct = Math.round(confidence * 100);

  const steps = [
    {
      step: 1,
      title: 'Xác định dữ liệu đầu vào',
      content: `Kích thước mẫu n = ${n}, trung bình mẫu x̄ = ${mean.toFixed(4)}, ${useZ ? `độ lệch chuẩn tổng thể đã biết σ = ${knownSigma}` : `độ lệch chuẩn mẫu s = ${sampleSD.toFixed(4)}`}, mức tin cậy ${pct}% (α = ${alpha.toFixed(2)}).`
    },
    {
      step: 2,
      title: 'Xác định phương pháp thống kê phù hợp',
      content: useZ
        ? 'Vì đã biết độ lệch chuẩn tổng thể σ (giả định tổng thể chuẩn hoặc n đủ lớn theo CLT), ta sử dụng phân phối chuẩn tắc Z.'
        : `Vì chưa biết phương sai tổng thể σ², ta không tự ý xấp xỉ bằng Z mà sử dụng phân phối Student's t với bậc tự do df = n - 1 = ${df}.`
    },
    {
      step: 3,
      title: 'Giải thích công thức',
      content: useZ
        ? 'CI = x̄ ± z_(α/2) · (σ / √n)'
        : 'CI = x̄ ± t_(α/2, n-1) · (s / √n)'
    },
    {
      step: 4,
      title: 'Thay số vào công thức',
      content: `CI = ${mean.toFixed(4)} ± ${critical.toFixed(4)} × (${sigmaUsed.toFixed(4)} / √${n})`
    },
    {
      step: 5,
      title: 'Tính các giá trị trung gian',
      content: `Sai số chuẩn SE = ${se.toFixed(4)}; Giá trị tới hạn = ${critical.toFixed(4)}; Biên sai số ME = ${margin.toFixed(4)}.`
    },
    {
      step: 6,
      title: 'Hiển thị kết quả',
      content: `Khoảng tin cậy ${pct}% cho trung bình μ là [${lower.toFixed(4)}; ${upper.toFixed(4)}].`
    },
    {
      step: 7,
      title: 'Diễn giải kết quả bằng tiếng Việt',
      content: `Với độ tin cậy ${pct}%, ta ước lượng giá trị trung bình thực của tổng thể μ nằm trong khoảng từ ${lower.toFixed(3)} đến ${upper.toFixed(3)} (biên sai số ±${margin.toFixed(3)}).`
    }
  ];

  return { stats, useZ, critical, se, margin, lower, upper, confidence, df, steps };
}

/**
 * Kiểm định giả thuyết một mẫu cho trung bình μ với 7 bước chi tiết.
 */
export function computeHypothesisTest({ values, mu0, alpha = 0.05, tail = 'two', knownSigma = null }) {
  const stats = computeDescriptiveStats(values);
  const { n, mean, sampleSD } = stats;
  assertKnownSigma(knownSigma);
  if (n < 2 && knownSigma === null) {
    throw new Error('Cần ít nhất 2 quan sát để tính độ lệch chuẩn mẫu s.');
  }

  const useZ = knownSigma !== null;
  const sigmaUsed = useZ ? knownSigma : sampleSD;
  const se = sigmaUsed / Math.sqrt(n);
  if (se === 0) {
    throw new Error('Mọi quan sát đều bằng nhau (s = 0) nên không tính được thống kê t. Hãy kiểm tra lại dữ liệu.');
  }
  const statVal = (mean - mu0) / se;
  const df = n - 1;

  const cdfVal = useZ ? normalCDF(statVal, 0, 1) : studentTCDF(statVal, df);
  let pValue = 1;
  let altLabel = `μ ≠ ${mu0}`;
  if (tail === 'two') {
    pValue = 2 * Math.min(cdfVal, 1 - cdfVal);
    altLabel = `μ ≠ ${mu0}`;
  } else if (tail === 'left') {
    pValue = cdfVal;
    altLabel = `μ < ${mu0}`;
  } else {
    pValue = 1 - cdfVal;
    altLabel = `μ > ${mu0}`;
  }

  const reject = pValue <= alpha;
  const statSymbol = useZ ? 'z' : 't';

  const steps = [
    {
      step: 1,
      title: 'Xác định dữ liệu đầu vào',
      content: `n = ${n}, x̄ = ${mean.toFixed(4)}, ${useZ ? `σ = ${knownSigma}` : `s = ${sampleSD.toFixed(4)}`}, giả thuyết H₀: μ = ${mu0}, đối thuyết H₁: ${altLabel}, mức ý nghĩa α = ${alpha}.`
    },
    {
      step: 2,
      title: 'Xác định phương pháp thống kê phù hợp',
      content: useZ
        ? 'Kiểm định Z một mẫu (do đã biết độ lệch chuẩn tổng thể σ).'
        : `Kiểm định Student's t một mẫu với df = ${df} (do chưa biết σ²).`
    },
    {
      step: 3,
      title: 'Giải thích công thức',
      content: `${statSymbol} = (x̄ - μ₀) / (${useZ ? 'σ' : 's'} / √n)`
    },
    {
      step: 4,
      title: 'Thay số vào công thức',
      content: `${statSymbol} = (${mean.toFixed(4)} - ${mu0}) / (${sigmaUsed.toFixed(4)} / √${n})`
    },
    {
      step: 5,
      title: 'Tính các giá trị trung gian',
      content: `SE = ${se.toFixed(4)}; Thống kê kiểm định ${statSymbol} = ${statVal.toFixed(4)}; p-value = ${pValue.toFixed(5)}.`
    },
    {
      step: 6,
      title: 'Hiển thị kết quả',
      content: reject
        ? `Vì p-value (${pValue.toFixed(5)}) ≤ α (${alpha}) → Bác bỏ H₀.`
        : `Vì p-value (${pValue.toFixed(5)}) > α (${alpha}) → Chưa đủ bằng chứng bác bỏ H₀.`
    },
    {
      step: 7,
      title: 'Diễn giải kết quả bằng tiếng Việt',
      content: reject
        ? `Ở mức ý nghĩa ${(alpha * 100).toFixed(1)}%, dữ liệu mẫu cung cấp đủ bằng chứng thống kê để bác bỏ H₀ và ủng hộ H₁ (${altLabel}).`
        : `Ở mức ý nghĩa ${(alpha * 100).toFixed(1)}%, chưa có đủ bằng chứng thống kê để bác bỏ giả thuyết H₀: μ = ${mu0}.`
    }
  ];

  return { stats, useZ, statSymbol, statVal, se, df, pValue, reject, alpha, tail, mu0, steps };
}

/**
 * Kiểm định t hai mẫu độc lập, phương sai gộp (công thức Chương 7, ν = n₁ + n₂ − 2).
 */
export function computeTwoSampleTest({ valuesA, valuesB, alpha = 0.05 }) {
  const a = computeDescriptiveStats(valuesA);
  const b = computeDescriptiveStats(valuesB);
  const df = a.n + b.n - 2;
  const pooledSD = Math.sqrt((a.sumSqDiff + b.sumSqDiff) / df);
  const se = pooledSD * Math.sqrt(1 / a.n + 1 / b.n);
  if (!(se > 0)) throw new Error('Cần ít nhất 3 quan sát và dữ liệu không được bằng nhau hoàn toàn.');
  const statVal = (a.mean - b.mean) / se;
  const pValue = 2 * (1 - studentTCDF(Math.abs(statVal), df));
  return { statsA: a, statsB: b, df, pooledSD, se, statVal, pValue, alpha, reject: pValue <= alpha };
}
