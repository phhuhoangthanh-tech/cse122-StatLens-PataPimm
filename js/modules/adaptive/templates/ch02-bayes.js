/** Bài 2.1 · Bayes và tỷ lệ nền. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, span, apart, pc } from './steps.js';

export const errors = {
  'base-rate': { dim: 'C', label: 'Bỏ qua tỷ lệ nền' },
  'reverse-condition': { dim: 'C', label: 'Đảo chiều P(báo | có) và P(có | báo)' },
  'false-alarm-missed': { dim: 'K', label: 'Quên báo nhầm trong mẫu số' },
  'total-denominator': { dim: 'K', label: 'Chia cho tổng thay vì nhóm được báo', root: 'false-alarm-missed' },
  'accuracy-trap': { dim: 'T', label: 'Tin vào độ chính xác chung khi nhóm cần tìm rất hiếm', root: 'base-rate' },
  'cost-ignored': { dim: 'T', label: 'Chọn mô hình mà quên chi phí từng loại sai' }
};
const DATA = 'Dữ liệu giả lập. ';
/** Bảng đếm tự nhiên: tổng N, tỷ lệ nền p%, phát hiện s%, báo nhầm f%. */
const tally = ({ N, p, s, f }) => {
  const yes = N * p / 100; const no = N - yes; const tp = yes * s / 100; const fp = no * f / 100;
  return { yes, no, tp, fn: yes - tp, fp, tn: no - fp, flag: tp + fp };
};
const whole = (m) => Object.values(m).every((v) => Math.abs(v - Math.round(v)) < 1e-9);
const matrix = (head, rows, m) => T(['', ...head, 'Tổng'], [[rows[0], `=${m.tp}`, `=${m.fn}`, `=${m.yes}`], [rows[1], `=${m.fp}`, `=${m.tn}`, `=${m.no}`], ['Tổng', `=${m.flag}`, `=${m.fn + m.tn}`, `=${m.yes + m.no}`]]);

const templates = [
  {
    id: '2.1-S1-a', level: 'S1', context: 'lọc tin nhắn rác', structure: 'ppv', skills: ['reverse-condition', 'false-alarm-missed', 'base-rate'],
    sample: { N: 10000, p: 2, s: 90, f: 5 },
    draw: drawFrom({ N: [10000], p: [1, 2, 3, 4, 5, 8], s: [80, 85, 90, 95], f: [2, 3, 5, 6, 10] }),
    valid: (q) => { const m = tally(q); return whole(m) && m.fp !== m.tp && apart([m.tp / m.flag, q.s / 100, m.tp / q.N, m.tp / m.fp], 0.015); },
    build: (q) => {
      const m = tally(q); const { N, p, s, f } = q;
      return {
        prompt: `${DATA}Trong ${N} tin nhắn, ${p}% là rác. Bộ lọc bắt được ${s}% tin rác, nhưng cũng chặn nhầm ${f}% tin thường.`,
        fig: matrix(['Bị chặn', 'Cho qua'], ['Rác', 'Thường'], m),
        steps: [
          numQ('tp', 'K', 'Có bao nhiêu tin rác bị chặn?', m.tp, '0.3 0.1', 'Đếm tin rác trước, rồi lấy phần bị chặn.',
            [`${N} tin, ${p}% rác, bắt ${s}%.`, 'Hàng “Rác”.', 'Đổi phần trăm ra số đếm.', `${N} × ${p}% = ${m.yes}; ${m.yes} × ${s}% = ${m.tp}`, `Không vượt ${m.yes}.`],
            { unit: 'tin', wrongs: [['base-rate', N * s / 100, `Lấy ${s}% của mọi tin`, `${s}% chỉ tính trong các tin rác.`]] }),
          numQ('fp', 'K', 'Có bao nhiêu tin thường bị chặn nhầm?', m.fp, '1.3 1.1', 'Tin thường rất đông.',
            [`${m.no} tin thường, chặn nhầm ${f}%.`, 'Hàng “Thường”.', 'Nhân số tin thường với tỷ lệ chặn nhầm.', `${m.no} × ${f}% = ${m.fp}`, 'Tỷ lệ nhỏ trên nhóm đông vẫn ra số lớn.'],
            { unit: 'tin', wrongs: [['base-rate', N * f / 100, `Lấy ${f}% của mọi tin`, 'Chỉ tính trong tin thường.'], ['false-alarm-missed', m.yes * f / 100, `Lấy ${f}% của tin rác`, 'Chặn nhầm xảy ra với tin thường.']] }),
          numQ('ppv', 'K', 'Một tin bị chặn. Xác suất nó thật sự là rác?', m.tp / m.flag, '0.1 1.1 2.1', 'Nhóm đang xét là các tin bị chặn.',
            [`${m.tp} tin rác và ${m.fp} tin thường bị chặn.`, 'Chỉ cột “Bị chặn”.', 'P(rác | bị chặn) = rác bị chặn / mọi tin bị chặn.', `${m.tp}/(${m.tp} + ${m.fp}) = ${pc(m.tp / m.flag)}`, `So hai ô trong cột: ${m.tp > m.fp ? 'tin rác nhiều hơn' : 'tin thường nhiều hơn'}.`, 'Bộ lọc tốt vẫn chặn nhầm nhiều khi tin rác hiếm.'],
            { pct: true, wrongs: [['reverse-condition', s / 100, `Trả lời ${s}%`, `${s}% là P(bị chặn | rác), chiều ngược lại.`], ['total-denominator', m.tp / N, `Chia cho ${N}`, 'Chỉ xét những tin bị chặn.'], ['false-alarm-missed', m.tp / m.fp, 'Chia cho tin chặn nhầm', 'Mẫu số gồm cả tin rác bị chặn.']] })
        ]
      };
    }
  },
  {
    id: '2.1-S1-b', level: 'S1', context: 'xét nghiệm âm tính', structure: 'npv', skills: ['reverse-condition', 'total-denominator', 'base-rate'],
    sample: { N: 1000, p: 10, s: 80, f: 10 },
    draw: drawFrom({ N: [1000], p: [10, 15, 20, 25, 30, 40], s: [70, 80, 85, 90], f: [5, 10, 15, 20] }),
    valid: (q) => { const m = tally(q); return whole(m) && apart([m.fn / (m.fn + m.tn), 1 - q.s / 100, m.fn / q.N, m.tn / (m.fn + m.tn), q.p / 100], 0.004); },
    build: (q) => {
      const m = tally(q); const { N, p, s, f } = q; const neg = m.fn + m.tn;
      return {
        prompt: `${DATA}Khám ${N} người, ${p}% mắc bệnh. Xét nghiệm dương tính ở ${s}% người bệnh và ở ${f}% người khỏe. Một người nhận kết quả âm tính.`,
        fig: matrix(['Dương tính', 'Âm tính'], ['Bệnh', 'Khỏe'], m),
        steps: [
          numQ('neg', 'K', 'Có bao nhiêu người âm tính?', neg, '0.2 1.2 2.2', 'Gồm người bệnh bị bỏ sót và người khỏe.',
            [`Bệnh ${m.yes}, khỏe ${m.no}.`, 'Cột “Âm tính”.', 'Cộng hai ô của cột.', `${m.fn} + ${m.tn} = ${neg}`, `Dương tính ${m.flag}, cộng lại ${N}.`],
            { unit: 'người', wrongs: [['base-rate', m.no, 'Lấy số người khỏe', 'Có người bệnh âm tính và người khỏe dương tính.'], ['false-alarm-missed', m.tn, 'Quên người bệnh bị bỏ sót', `Còn ${m.fn} người bệnh âm tính.`]] }),
          numQ('miss', 'K', 'Xác suất người này vẫn mắc bệnh?', m.fn / neg, '0.2 2.2', 'Chỉ xét người âm tính.',
            [`${m.fn} người bệnh trong ${neg} người âm tính.`, 'Ô bệnh trong cột “Âm tính”.', 'P(bệnh | âm tính) = bệnh và âm tính / mọi người âm tính.', `${m.fn}/${neg} = ${pc(m.fn / neg)}`, `Thấp hơn ${p}% ban đầu vì kết quả âm tính là tin tốt.`],
            { pct: true, tol: 0.001, wrongs: [['reverse-condition', 1 - s / 100, `Trả lời ${100 - s}%`, `${100 - s}% là P(âm tính | bệnh).`], ['total-denominator', m.fn / N, `Chia cho ${N}`, 'Mẫu số là người âm tính.'], ['base-rate', p / 100, `Vẫn ${p}%`, 'Kết quả âm tính đã cho thêm thông tin.']] }),
          pickQ('say', 'C', 'Nói với người âm tính thế nào cho đúng?', [[`Khả năng mắc bệnh giảm từ ${p}% còn ${pc(m.fn / neg, 1)}`, null, 'Đúng: giảm nhưng chưa về 0.'], ['Chắc chắn không mắc bệnh', 'reverse-condition', `Xét nghiệm bỏ sót ${100 - s}% người bệnh.`], [`Còn ${100 - s}% khả năng mắc bệnh`, 'base-rate', `${100 - s}% là tỷ lệ bỏ sót trong người bệnh.`]],
            '0.2 1.2', 'So trước và sau khi có kết quả.',
            [`Trước ${p}%, sau ${pc(m.fn / neg)}.`, 'Hai ô của cột “Âm tính”.', 'Bayes cập nhật từ tỷ lệ nền sang xác suất sau.', 'Đa số người âm tính là người khỏe.', 'Nếu tỷ lệ nền cao hơn nhiều, cùng kết quả âm tính vẫn đáng lo.', 'Thử lại với tỷ lệ nền gấp đôi.', 'Có triệu chứng rõ thì vẫn nên khám tiếp.'])
        ]
      };
    }
  },
  {
    id: '2.1-S1-c', level: 'S1', context: 'cùng máy quét, hai nơi', structure: 'two-bases', skills: ['base-rate', 'reverse-condition', 'false-alarm-missed'],
    sample: { p: 2, r: 20, s: 90, f: 10 },
    draw: drawFrom({ p: [1, 2, 4, 5], r: [20, 30, 40], s: [80, 90, 95], f: [5, 10, 20] }),
    valid: ({ p, r, s, f }) => { const a = tally({ N: 10000, p, s, f }); const b = tally({ N: 10000, p: r, s, f }); return whole(a) && whole(b) && a.tp / a.flag < 0.5 && b.tp / b.flag > 0.5 && apart([a.tp / a.flag, b.tp / b.flag, s / 100, a.tp / 10000, b.tp / 10000], 0.015); },
    build: ({ p, r, s, f }) => {
      const a = tally({ N: 10000, p, s, f }); const b = tally({ N: 10000, p: r, s, f });
      return {
        prompt: `${DATA}Một máy quét thẻ giả báo đúng ${s}% thẻ giả và báo nhầm ${f}% thẻ thật. Nơi A có ${p}% thẻ giả, nơi B có ${r}% thẻ giả. Tính trên 10.000 thẻ mỗi nơi.`,
        fig: T(['Nơi', 'Thẻ giả bị báo', 'Thẻ thật bị báo', 'Tin được bao nhiêu?'], [['A', `=${a.tp}`, `=${a.fp}`, `=${pc(a.tp / a.flag)}`], ['B', `=${b.tp}`, `=${b.fp}`, `=${pc(b.tp / b.flag)}`]]),
        steps: [
          numQ('ppvA', 'K', 'Ở nơi A, thẻ bị báo là giả thật với xác suất bao nhiêu?', a.tp / a.flag, 'r0', 'Đếm thẻ giả bị báo và thẻ thật bị báo.',
            [`Thẻ giả ${a.yes}, thẻ thật ${a.no}.`, 'Hàng nơi A.', 'Thẻ giả bị báo / mọi thẻ bị báo.', `${a.tp}/(${a.tp} + ${a.fp}) = ${pc(a.tp / a.flag)}`, 'Dưới một nửa vì thẻ thật quá đông.'],
            { pct: true, wrongs: [['reverse-condition', s / 100, `Trả lời ${s}%`, 'Đó là P(báo | giả).'], ['total-denominator', a.tp / 10000, 'Chia cho mọi thẻ', 'Chỉ xét thẻ bị báo.']] }),
          numQ('ppvB', 'K', 'Còn ở nơi B?', b.tp / b.flag, 'r1', 'Chỉ đổi tỷ lệ nền.',
            [`Thẻ giả ${b.yes}, thẻ thật ${b.no}.`, 'Hàng nơi B.', 'Cùng công thức, tỷ lệ nền khác.', `${b.tp}/(${b.tp} + ${b.fp}) = ${pc(b.tp / b.flag)}`, 'Cao hơn nơi A.'],
            { pct: true, wrongs: [['base-rate', a.tp / a.flag, 'Dùng lại kết quả nơi A', 'Tỷ lệ nền khác nhau.'], ['reverse-condition', s / 100, `Trả lời ${s}%`, 'Đó là P(báo | giả).'], ['total-denominator', b.tp / 10000, 'Chia cho mọi thẻ', 'Chỉ xét thẻ bị báo.']] }),
          pickQ('why', 'C', 'Máy giống hệt nhau, vì sao độ tin khác nhau?', [['Vì tỷ lệ thẻ giả ở hai nơi khác nhau', null, 'Đúng: tỷ lệ nền quyết định phần báo nhầm.'], ['Vì máy ở nơi A kém nhạy hơn', 'reverse-condition', `Cả hai đều bắt ${s}% thẻ giả.`], ['Vì máy ở nơi A báo nhầm với tỷ lệ cao hơn', 'false-alarm-missed', `Cả hai đều báo nhầm ${f}% thẻ thật.`]],
            'c2 c3', 'Cái gì khác nhau trong đề?',
            [`${p}% so với ${r}% thẻ giả.`, 'Cột “Thẻ thật bị báo”.', 'P(giả | báo) phụ thuộc tỷ lệ nền.', 'Nơi A có nhiều thẻ thật hơn nên nhiều báo nhầm hơn, ít báo đúng hơn.', 'Nếu hai nơi có cùng tỷ lệ thẻ giả thì độ tin bằng nhau.', 'Đổi tỷ lệ nền của A thành của B rồi tính lại.', 'Đừng mang con số độ tin từ nơi này sang nơi khác.'])
        ]
      };
    }
  },
  {
    id: '2.1-S2-a', level: 'S2', context: 'giao dịch gian lận', structure: 'accuracy', skills: ['accuracy-trap', 'base-rate', 'reverse-condition'],
    sample: { N: 20000, p: 1, s: 80, f: 4 },
    draw: drawFrom({ N: [10000, 20000, 50000], p: [1, 2, 3], s: [70, 75, 80, 90], f: [3, 4, 5, 6] }),
    valid: (q) => { const m = tally(q); return whole(m) && m.tp / m.flag < 0.45 && apart([m.tp / m.flag, q.s / 100, (m.tp + m.tn) / q.N, 1 - q.p / 100, m.tp / q.N], 0.008); },
    build: (q) => {
      const m = tally(q); const { N, p, s, f } = q; const acc = (m.tp + m.tn) / N;
      return {
        prompt: `${DATA}${N} giao dịch, ${p}% gian lận. Mô hình bắt được ${s}% giao dịch gian lận và báo nhầm ${f}% giao dịch thật.`,
        fig: matrix(['Báo', 'Không báo'], ['Gian lận', 'Thật'], m),
        steps: [
          numQ('acc', 'K', 'Mô hình phân loại đúng bao nhiêu phần trăm giao dịch?', acc, '0.1 1.2', 'Đúng gồm: gian lận bị báo và thật không bị báo.',
            [`Đúng: ${m.tp} và ${m.tn}.`, 'Hai ô trên đường chéo.', 'Độ chính xác = số phân loại đúng / tổng.', `(${m.tp} + ${m.tn})/${N} = ${pc(acc)}`, 'Phần lớn đến từ giao dịch thật.'],
            { pct: true, wrongs: [['total-denominator', m.tp / N, 'Chỉ đếm gian lận bắt được', 'Giao dịch thật không bị báo cũng là đúng.'], ['reverse-condition', s / 100, `Trả lời ${s}%`, 'Đó chỉ là tỷ lệ đúng trong nhóm gian lận.']] }),
          numQ('ppv', 'K', 'Một giao dịch bị báo. Xác suất nó là gian lận?', m.tp / m.flag, '0.1 1.1 2.1', 'Chỉ xét cột “Báo”.',
            [`${m.tp} gian lận, ${m.fp} báo nhầm.`, 'Cột “Báo”.', 'Bayes bằng bảng đếm.', `${m.tp}/${m.flag} = ${pc(m.tp / m.flag)}`, 'Thấp hơn nhiều so với độ chính xác chung.'],
            { pct: true, wrongs: [['reverse-condition', s / 100, `Trả lời ${s}%`, 'Đó là P(báo | gian lận).'], ['accuracy-trap', acc, 'Lấy độ chính xác chung', 'Độ chính xác tính trên mọi giao dịch.']] }),
          pickQ('trap', 'T', `Một “mô hình” không bao giờ báo gì sẽ đúng ${100 - p}%. Rút ra điều gì?`, [['Độ chính xác không đủ để đánh giá khi gian lận hiếm', null, 'Đúng: phải xem thêm tỷ lệ bắt được và độ tin của cảnh báo.'], ['Nên dùng mô hình không báo gì', 'cost-ignored', 'Nó bỏ sót toàn bộ gian lận.'], [`Mô hình đúng ${pc(acc)} là rất đáng tin khi nó báo`, 'accuracy-trap', `Khi nó báo, chỉ đúng ${pc(m.tp / m.flag)}.`]],
            '0.1 0.2 1.1', 'Mô hình không báo gì bắt được bao nhiêu gian lận?',
            [`Không báo gì: đúng ${100 - p}%, bắt được 0.`, 'Hàng “Gian lận”.', 'Khi một nhóm rất hiếm, đoán nhóm đông luôn đúng nhiều.', 'Con số chung bị nhóm đông che lấp.', 'Nếu gian lận chiếm một nửa thì độ chính xác lại có ích.', 'Hỏi: trong nhóm hiếm, đúng bao nhiêu?', 'Bị báo chưa có nghĩa là gian lận; phải kiểm tra tiếp.'])
        ]
      };
    }
  },
  {
    id: '2.1-S2-b', level: 'S2', context: 'kiểm tra lại lần hai', structure: 'two-stage', skills: ['base-rate', 'false-alarm-missed', 'reverse-condition'],
    sample: { p: 10, s: 80, f: 10 },
    draw: drawFrom({ p: [5, 10, 20], s: [80, 90], f: [10, 20, 30] }),
    valid: ({ p, s, f }) => { const m = tally({ N: 1000, p, s, f }); const a = m.tp * s / 100; const b = m.fp * f / 100; return whole(m) && [a, b].every((v) => Math.abs(v - Math.round(v)) < 1e-9) && apart([m.tp / m.flag, a / (a + b), s / 100, s * s / 1e4], 0.012); },
    build: ({ p, s, f }) => {
      const m = tally({ N: 1000, p, s, f }); const a = Math.round(m.tp * s / 100); const b = Math.round(m.fp * f / 100);
      return {
        prompt: `${DATA}1.000 linh kiện, ${p}% hỏng. Máy đo báo ${s}% cái hỏng và báo nhầm ${f}% cái tốt. Cái nào bị báo thì đo lại lần hai, kết quả hai lần độc lập khi đã biết hỏng hay tốt.`,
        fig: T(['', 'Có', 'Bị báo lần 1', 'Bị báo cả hai lần'], [['Hỏng', m.yes, `=${m.tp}`, `=${a}`], ['Tốt', m.no, `=${m.fp}`, `=${b}`]]),
        steps: [
          numQ('once', 'K', 'Bị báo một lần. Xác suất thật sự hỏng?', m.tp / m.flag, 'c2', 'So cái hỏng với cái tốt trong cột đó.',
            [`${m.tp} cái hỏng, ${m.fp} cái tốt.`, 'Cột “Bị báo lần 1”.', 'Bayes bằng bảng đếm.', `${m.tp}/(${m.tp} + ${m.fp}) = ${pc(m.tp / m.flag)}`, `Cao hơn ${p}% ban đầu.`],
            { pct: true, wrongs: [['reverse-condition', s / 100, `Trả lời ${s}%`, 'Đó là P(báo | hỏng).'], ['total-denominator', m.tp / 1000, 'Chia cho 1.000', 'Chỉ xét cái bị báo.']] }),
          numQ('twice', 'K', 'Bị báo cả hai lần. Xác suất thật sự hỏng?', a / (a + b), 'c2 c3', 'Lấy cột trước nhân tiếp tỷ lệ báo.',
            [`Từ ${m.tp} và ${m.fp}, đo lại.`, 'Cột cuối.', 'Xác suất sau lần 1 là tỷ lệ nền của lần 2.', `${m.tp} × ${s}% = ${a}; ${m.fp} × ${f}% = ${b}; ${a}/${a + b} = ${pc(a / (a + b))}`, 'Phải cao hơn sau một lần.', 'Đo lại rất có ích khi lần hai không lặp lại đúng lỗi của lần một.'],
            { pct: true, wrongs: [['base-rate', m.tp / m.flag, 'Giữ kết quả sau lần 1', 'Lần đo thứ hai cho thêm bằng chứng.'], ['reverse-condition', s * s / 1e4, `Tính ${s}% × ${s}%`, 'Đó là P(báo hai lần | hỏng).'], ['false-alarm-missed', a / (a + m.fp), 'Quên lọc cái tốt ở lần hai', `Chỉ ${f}% cái tốt bị báo lại.`]] })
        ]
      };
    }
  },
  {
    id: '2.1-S2-c', level: 'S2', context: 'chỉnh độ nhạy chuông báo', structure: 'solve-fpr', skills: ['base-rate', 'false-alarm-missed', 'cost-ignored'],
    sample: { p: 4, s: 90, f: 15 },
    draw: drawFrom({ p: [2, 4, 5, 8, 10], s: [80, 85, 90, 95], f: [12, 15, 20, 25] }),
    valid: ({ p, s, f }) => { const m = tally({ N: 10000, p, s, f }); const need = m.tp / m.no; return whole(m) && need < f / 100 - 0.02 && apart([need, m.tp / 10000, f / 100, (100 - s) / 100, 0.5], 0.0012); },
    build: ({ p, s, f }) => {
      const m = tally({ N: 10000, p, s, f }); const need = m.tp / m.no;
      return {
        prompt: `${DATA}10.000 lần đo, ${p}% có cháy thật. Chuông kêu trong ${s}% lần cháy thật và kêu nhầm ${f}% lần còn lại. Muốn mỗi hai lần kêu có ít nhất một lần cháy thật.`,
        fig: matrix(['Kêu', 'Im'], ['Cháy', 'Không cháy'], m),
        steps: [
          numQ('now', 'K', 'Hiện nay, khi chuông kêu, xác suất cháy thật là bao nhiêu?', m.tp / m.flag, '0.1 1.1 2.1', 'Chỉ xét cột “Kêu”.',
            [`${m.tp} lần cháy, ${m.fp} lần kêu nhầm.`, 'Cột “Kêu”.', 'Cháy và kêu / mọi lần kêu.', `${m.tp}/${m.flag} = ${pc(m.tp / m.flag)}`, 'Dưới 50%.'],
            { pct: true, wrongs: [['reverse-condition', s / 100, `Trả lời ${s}%`, 'Đó là P(kêu | cháy).'], ['total-denominator', m.tp / 10000, 'Chia cho mọi lần đo', 'Chỉ xét lần kêu.']] }),
          numQ('need', 'K', 'Giữ tỷ lệ phát hiện, tỷ lệ kêu nhầm phải giảm còn nhiều nhất bao nhiêu?', need, '0.1 1.3', 'Số lần kêu nhầm không được vượt số lần cháy được phát hiện.',
            [`Cháy và kêu: ${m.tp}. Không cháy: ${m.no}.`, 'Ô “Cháy, kêu” so với tổng hàng dưới.', 'Đạt 50% khi số kêu nhầm bằng số kêu đúng.', `${m.tp}/${m.no} = ${pc(need)}`, `Kêu nhầm khi đó khoảng ${m.tp} lần.`, 'Cháy càng hiếm thì tỷ lệ kêu nhầm phải càng nhỏ.'],
            { pct: true, tol: 0.001, wrongs: [['base-rate', 0.5, 'Trả lời 50%', '50% là mục tiêu cho P(cháy | kêu), không phải tỷ lệ kêu nhầm.'], ['total-denominator', m.tp / 10000, 'Chia cho mọi lần đo', 'Tỷ lệ kêu nhầm tính trên các lần không cháy.'], ['false-alarm-missed', (100 - s) / 100, `Trả lời ${100 - s}%`, 'Đó là tỷ lệ bỏ sót cháy.']] })
        ]
      };
    }
  },
  {
    id: '2.1-S3-a', level: 'S3', transfer: true, context: 'chọn mô hình theo chi phí', structure: 'cost', skills: ['cost-ignored', 'accuracy-trap', 'base-rate'],
    sample: { p: 5, s1: 90, f1: 10, s2: 60, f2: 2, cn: 40, cp: 1 },
    draw: drawFrom({ p: [2, 4, 5], s1: [90, 95], f1: [8, 10, 12], s2: [50, 60, 70], f2: [1, 2, 3], cn: [30, 40, 50, 60], cp: [1, 2] }),
    valid: ({ p, s1, f1, s2, f2, cn, cp }) => { const a = tally({ N: 10000, p, s: s1, f: f1 }); const b = tally({ N: 10000, p, s: s2, f: f2 }); const ca = a.fn * cn + a.fp * cp; const cb = b.fn * cn + b.fp * cp; return whole(a) && whole(b) && ca < cb * 0.9 && b.fn + b.fp < a.fn + a.fp && ca !== a.fn + a.fp; },
    build: ({ p, s1, f1, s2, f2, cn, cp }) => {
      const a = tally({ N: 10000, p, s: s1, f: f1 }); const b = tally({ N: 10000, p, s: s2, f: f2 }); const ca = a.fn * cn + a.fp * cp; const cb = b.fn * cn + b.fp * cp;
      return {
        prompt: `${DATA}10.000 hồ sơ, ${p}% gian lận. Mô hình A bắt ${s1}%, báo nhầm ${f1}%. Mô hình B bắt ${s2}%, báo nhầm ${f2}%. Bỏ sót một hồ sơ gian lận mất ${cn} triệu; kiểm tra một báo nhầm tốn ${cp} triệu.`,
        fig: T(['Mô hình', 'Bỏ sót', 'Báo nhầm', 'Chi phí (triệu)'], [['A', `=${a.fn}`, `=${a.fp}`, `=${ca}`], ['B', `=${b.fn}`, `=${b.fp}`, `=${cb}`]]),
        steps: [
          numQ('costA', 'K', 'Chi phí do sai của mô hình A là bao nhiêu triệu?', ca, 'r0', 'Nhân từng loại sai với chi phí của nó.',
            [`A bỏ sót ${a.fn}, báo nhầm ${a.fp}.`, 'Hàng A.', 'Chi phí = bỏ sót × giá bỏ sót + báo nhầm × giá kiểm tra.', `${a.fn} × ${cn} + ${a.fp} × ${cp} = ${ca}`, 'Kiểm đơn vị: triệu.'],
            { unit: 'triệu', wrongs: [['cost-ignored', a.fn + a.fp, 'Chỉ đếm số lần sai', 'Hai loại sai có giá khác nhau.'], ['cost-ignored', a.fn * cn, 'Quên giá kiểm tra báo nhầm', 'Báo nhầm cũng tốn công.'], ['base-rate', (10000 * (100 - s1) / 100) * cn + a.fp * cp, 'Tính bỏ sót trên mọi hồ sơ', 'Chỉ hồ sơ gian lận mới có thể bị bỏ sót.']] }),
          numQ('costB', 'K', 'Còn mô hình B?', cb, 'r1', 'Làm tương tự.',
            [`B bỏ sót ${b.fn}, báo nhầm ${b.fp}.`, 'Hàng B.', 'Cùng công thức.', `${b.fn} × ${cn} + ${b.fp} × ${cp} = ${cb}`, 'So với A.'],
            { unit: 'triệu', wrongs: [['cost-ignored', b.fn + b.fp, 'Chỉ đếm số lần sai', 'Hai loại sai có giá khác nhau.'], ['cost-ignored', b.fn * cn, 'Quên giá báo nhầm', 'Báo nhầm cũng tốn công.']] }),
          pickQ('act', 'T', `B sai ít hơn (${b.fn + b.fp} so với ${a.fn + a.fp} hồ sơ). Nên chọn mô hình nào?`, [['A, vì tổng chi phí thấp hơn dù sai nhiều hơn', null, 'Đúng: các lỗi của A rẻ hơn.'], ['B, vì số lần sai ít hơn', 'cost-ignored', 'Bỏ sót đắt hơn báo nhầm rất nhiều.'], ['B, vì độ chính xác chung cao hơn', 'accuracy-trap', 'Độ chính xác coi mọi lỗi ngang giá.']],
            'c3', 'So cột cuối.',
            [`A tốn ${ca}, B tốn ${cb} triệu.`, 'Cột “Chi phí”.', 'Chọn theo chi phí kỳ vọng, không theo số lỗi.', `Một hồ sơ bỏ sót đắt bằng ${cn / cp} lần báo nhầm.`, 'Nếu kiểm tra báo nhầm đắt gần bằng bỏ sót thì B thắng.', 'Đổi giá bỏ sót rồi tính lại để xem khi nào quyết định đảo chiều.', 'Ghi rõ giả định về giá và tỷ lệ nền khi báo cáo.'])
        ]
      };
    }
  },
  {
    id: '2.1-S3-b', level: 'S3', transfer: true, context: 'đoán hộp bi', structure: 'three-hypotheses', skills: ['base-rate', 'reverse-condition', 'total-denominator'],
    sample: { a: 2, b: 5, c: 9, w: 60, v: 20 },
    draw: drawFrom({ a: [1, 2, 3], b: [4, 5, 6], c: [7, 8, 9], w: [50, 60], v: [20, 25, 30] }),
    valid: ({ a, b, c, w, v }) => { const u = 100 - w - v; const t = w * a + v * b + u * c; return u >= 10 && apart([u * c / t, c / 10, c / (a + b + c), u / 100, u * c / 1000], 0.02) && [a / 10, b / 10, w / 100, v / 100, w * a / 1000, v * b / 1000, t / 1000].every((x) => Math.abs(x - u * c / t) > 0.02) && u * c / t < 0.6 && v * b !== u * c; },
    build: ({ a, b, c, w, v }) => {
      const u = 100 - w - v; const parts = [w * a, v * b, u * c]; const t = parts[0] + parts[1] + parts[2];
      return {
        prompt: `${DATA}Ba loại hộp, mỗi hộp 10 bi. Hộp X có ${a} bi đỏ, hộp Y có ${b}, hộp Z có ${c}. Trong kho, X chiếm ${w}%, Y chiếm ${v}%, Z chiếm ${u}%. Lấy một hộp ngẫu nhiên, bốc một bi: bi đỏ.`,
        fig: B([['X và đỏ', parts[0] / 1000, true], ['Y và đỏ', parts[1] / 1000, true], ['Z và đỏ', parts[2] / 1000, true]]),
        steps: [
          numQ('red', 'K', 'Trước khi bốc, xác suất ra bi đỏ là bao nhiêu?', t / 1000, '0 1 2', 'Cộng ba cách để ra đỏ.',
            [`Đỏ: ${a}/10, ${b}/10, ${c}/10.`, 'Cả ba thanh.', 'Xác suất đầy đủ.', `${w}% × ${a * 10}% + ${v}% × ${b * 10}% + ${u}% × ${c * 10}% = ${pc(t / 1000)}`, `Nằm giữa ${a * 10}% và ${c * 10}%.`],
            { pct: true, wrongs: [['base-rate', (a + b + c) / 30, 'Coi ba loại hộp ngang nhau', 'Số hộp mỗi loại khác nhau.']] }),
          numQ('postZ', 'K', 'Đã ra bi đỏ. Xác suất đó là hộp Z?', parts[2] / t, '0 1 2', 'Lấy thanh Z chia cho cả ba thanh.',
            [`Z và đỏ: ${pc(parts[2] / 1000)}; đỏ: ${pc(t / 1000)}.`, 'Thanh Z trong tổng ba thanh.', 'Bayes: P(Z | đỏ) = P(Z)P(đỏ | Z) / P(đỏ).', `${pc(parts[2] / 1000)} / ${pc(t / 1000)} = ${pc(parts[2] / t)}`, `Tăng so với ${u}% ban đầu vì hộp Z nhiều bi đỏ.`],
            { pct: true, wrongs: [['reverse-condition', c / 10, `Trả lời ${c * 10}%`, 'Đó là P(đỏ | Z).'], ['base-rate', c / (a + b + c), 'Chỉ so số bi đỏ', 'Hộp Z hiếm hơn, phải nhân tỷ trọng.'], ['total-denominator', parts[2] / 1000, 'Quên chia cho P(đỏ)', 'Đã biết ra đỏ, mẫu số phải là P(đỏ).']] }),
          pickQ('act', 'T', 'Bạn phải đoán đây là loại hộp nào và được bốc thêm bi từ chính hộp đó trước khi chốt. Nên làm gì?', [['Bốc thêm một bi, vì chưa loại nào chắc chắn', null, 'Đúng: mỗi lần bốc cập nhật thêm.'], ['Chốt hộp Z ngay, vì Z nhiều bi đỏ nhất', 'reverse-condition', `Z chỉ có ${pc(parts[2] / t)} khả năng.`], ['Chốt hộp X, vì X có nhiều hộp nhất', 'base-rate', 'Bi đỏ đã làm khả năng của X giảm.']],
            '0 1 2', 'Có thanh nào chiếm gần hết không?',
            [`Sau khi ra đỏ: ${parts.map((v) => pc(v / t, 0)).join(', ')} cho X, Y, Z.`, 'Ba thanh còn sát nhau.', 'Bằng chứng mới biến xác suất sau thành xác suất trước.', 'Một bi đỏ chưa đủ tách ba loại hộp.', 'Nếu bi đỏ chỉ có trong hộp Z thì chốt được ngay.', 'Cộng ba xác suất: đủ 100%.', 'Bốc thêm chỉ đáng khi giá của nó thấp hơn giá đoán sai.'])
        ]
      };
    }
  },
  {
    id: '2.1-S3-c', level: 'S3', transfer: true, context: 'tiêu đề báo giật gân', structure: 'headline', skills: ['reverse-condition', 'base-rate', 'cost-ignored'],
    sample: { a: 60, b: 40, p: 3 },
    draw: drawFrom({ a: [50, 60, 70, 75, 80], b: [30, 40, 50, 60], p: [2, 3, 4, 5] }),
    valid: ({ a, b, p }) => a > b && apart([p * a / b / 100, a / 100, p / 100, p * a / 1e4], 0.004),
    build: ({ a, b, p }) => {
      const post = p * a / b / 100;
      return {
        prompt: `${DATA}Báo viết: “${a}% người bị mất ngủ uống cà phê buổi tối.” Trong toàn dân, ${b}% uống cà phê buổi tối và ${p}% bị mất ngủ.`,
        fig: F([['P(cà phê | mất ngủ)', `${a}%`], ['P(mất ngủ)', `${p}%`], ['P(cà phê)', `${b}%`], ['P(cà phê và mất ngủ)', `=${pc(p * a / 1e4)}`], ['P(mất ngủ | cà phê)', `=${pc(post)}`]]),
        steps: [
          numQ('joint', 'K', 'Bao nhiêu phần trăm dân số vừa mất ngủ vừa uống cà phê tối?', p * a / 1e4, '0 1 3', 'Nhân tỷ lệ mất ngủ với phần uống cà phê trong nhóm đó.',
            [`${p}% mất ngủ, ${a}% trong họ uống cà phê.`, 'Hai ô đầu ghép thành ô thứ tư.', 'P(A ∩ B) = P(A)P(B | A).', `${p}% × ${a}% = ${pc(p * a / 1e4)}`, `Nhỏ hơn ${p}%.`],
            { pct: true, tol: 0.0005, wrongs: [['base-rate', a / 100, `Trả lời ${a}%`, `${a}% chỉ tính trong người mất ngủ.`], ['total-denominator', b * p / 1e4, `Nhân ${b}% với ${p}%`, `Trong người mất ngủ, tỷ lệ uống cà phê là ${a}%, không phải ${b}%.`]] }),
          numQ('post', 'K', 'Trong người uống cà phê tối, bao nhiêu phần trăm mất ngủ?', post, '2 3 4', 'Chia cho nhóm uống cà phê.',
            [`Vừa mất ngủ vừa uống: ${pc(p * a / 1e4)}. Uống cà phê: ${b}%.`, 'Ô thứ tư chia ô thứ ba.', 'Bayes đảo chiều điều kiện.', `${pc(p * a / 1e4)} / ${b}% = ${pc(post)}`, `So với ${p}% của toàn dân.`],
            { pct: true, tol: 0.0008, wrongs: [['reverse-condition', a / 100, `Trả lời ${a}%`, 'Đó là chiều ngược lại.'], ['base-rate', p / 100, `Trả lời ${p}%`, 'Đó là tỷ lệ của toàn dân.']] }),
          pickQ('act', 'T', 'Bạn sửa tiêu đề thế nào cho đúng?', [[`Người uống cà phê tối mất ngủ ${pc(post, 1)}, toàn dân ${p}%`, null, 'Đúng: đúng chiều, có con số để so.'], [`Uống cà phê tối thì ${a}% bị mất ngủ`, 'reverse-condition', 'Đảo chiều điều kiện.'], ['Cà phê tối gây mất ngủ cho đa số người uống', 'base-rate', `Chỉ ${pc(post, 1)} người uống bị mất ngủ, và số liệu chưa chứng minh nguyên nhân.`]],
            '4 1', 'Nhóm nào đứng sau chữ “trong”?',
            [`${pc(post)} so với ${p}%.`, 'Ô cuối so với ô “P(mất ngủ)”.', 'Nêu rõ nhóm tham chiếu và con số nền.', `Rủi ro chỉ gấp ${String(Number((a / b).toFixed(2))).replace('.', ',')} lần, từ một mức rất thấp.`, `Nếu ${b}% đổi thành ${a}% thì cà phê không liên quan gì tới mất ngủ.`, 'Đổi ra số đếm trên 10.000 người.', 'Liên quan chưa phải nguyên nhân: người mất ngủ có thể uống cà phê vì mệt.'])
        ]
      };
    }
  },
  {
    id: '2.1-F-a', level: 'F', context: 'đổi phần trăm ra số người', structure: 'base-natural', skills: ['base-rate', 'unsure', 'total-denominator'],
    sample: { p: 5, s: 80 },
    draw: drawFrom({ p: [5, 10, 15, 20, 30], s: [40, 60, 70, 80, 90] }),
    valid: ({ p, s }) => p !== s && Number.isInteger(p * s / 10),
    build: ({ p, s }) => ({
      prompt: `${DATA}1.000 học sinh, ${p}% học bơi. Trong số học bơi, ${s}% đã biết bơi.`,
      fig: B([['Mọi học sinh', 1000], ['Học bơi', 10 * p], ['Học bơi và đã biết', p * s / 10, true]]),
      steps: [numQ('count', 'K', 'Có bao nhiêu bạn học bơi và đã biết bơi?', p * s / 10, '1 2', 'Đi từng bước: ai học bơi, rồi ai đã biết.',
        [`${p}% của 1.000, rồi ${s}% của nhóm đó.`, 'Thanh cuối nằm trong thanh giữa.', 'Phần của một phần thì nhân.', `1000 × ${p}% × ${s}% = ${p * s / 10}`, `Không vượt ${10 * p}.`, 'Đổi ra số người giúp tránh nhầm nhóm.'],
        { unit: 'bạn', wrongs: [['base-rate', 10 * s, `Lấy ${s}% của 1.000`, `${s}% chỉ tính trong bạn học bơi.`]] })]
    })
  },
  {
    id: '2.1-F-b', level: 'F', context: 'hộp thư có hai loại thư', structure: 'base-ratio', skills: ['false-alarm-missed', 'total-denominator', 'unsure'],
    sample: { a: 12, b: 28 },
    draw: drawFrom({ a: span(5, 30), b: span(8, 60) }),
    valid: ({ a, b }) => a !== b && apart([a / (a + b), a / b, a / 100, b / (a + b)], 0.02),
    build: ({ a, b }) => ({
      prompt: `${DATA}Khay “cần xem” có ${a} thư quan trọng và ${b} thư quảng cáo.`,
      fig: B([['Quan trọng', a], ['Quảng cáo', b]]),
      steps: [numQ('share', 'K', 'Lấy một thư trong khay. Xác suất là thư quan trọng?', a / (a + b), '0 1', 'Khay có tất cả bao nhiêu thư?',
        [`${a} quan trọng, ${b} quảng cáo.`, 'Thanh đầu so với cả hai thanh.', 'Phần cần tìm / tất cả trong khay.', `${a}/(${a} + ${b}) = ${pc(a / (a + b))}`, 'Hai phần cộng lại 100%.', 'Khay chính là nhóm “được báo” trong bài Bayes.'],
        { pct: true, wrongs: [['false-alarm-missed', a / b, `Chia ${a} cho ${b}`, 'Mẫu số gồm cả thư quan trọng.'], ['reverse-condition', b / (a + b), 'Tính thư quảng cáo', 'Đề hỏi thư quan trọng.']] })]
    })
  },
  {
    id: '2.1-F-c', level: 'F', context: 'hai chiều của một câu', structure: 'base-direction', skills: ['reverse-condition', 'total-denominator', 'unsure'],
    sample: { a: 18, b: 12, c: 42 },
    draw: drawFrom({ a: span(10, 30), b: span(5, 25), c: span(20, 60) }),
    valid: ({ a, b, c }) => apart([a / (a + b), a / (a + c), a / (a + b + c)], 0.03),
    build: ({ a, b, c }) => ({
      prompt: `${DATA}Bảng đếm học sinh theo hai việc: đeo kính và thích đọc sách.`,
      fig: T(['', 'Thích đọc', 'Không thích'], [['Đeo kính', a, b], ['Không kính', c, a + b]]),
      steps: [numQ('row', 'K', 'Trong các bạn đeo kính, bao nhiêu phần trăm thích đọc?', a / (a + b), 'r0', 'Chữ “trong” chỉ nhóm nào?',
        [`Đeo kính: ${a} thích, ${b} không.`, 'Chỉ hàng “Đeo kính”.', 'Mẫu số là nhóm đứng sau chữ “trong”.', `${a}/(${a} + ${b}) = ${pc(a / (a + b))}`, 'Hai ô của hàng cộng lại là mẫu số.', 'Đổi thành “trong các bạn thích đọc” thì phải dùng cột.'],
        { pct: true, wrongs: [['reverse-condition', a / (a + c), 'Chia cho cột “Thích đọc”', 'Đó là: trong bạn thích đọc, bao nhiêu đeo kính.'], ['total-denominator', a / (2 * a + 2 * b + c), 'Chia cho mọi học sinh', 'Chỉ xét bạn đeo kính.']] })]
    })
  }
];
export default templates;

const M = (tp, fn, fp, tn) => T(['', 'Báo', 'Không báo', 'Tổng'], [['Có', tp, fn, tp + fn], ['Không', fp, tn, fp + tn]]);
export const contrasts = {
  'base-rate': {
    title: 'Cùng máy đo, khác tỷ lệ nền', cases: [
      { name: 'Hiếm (1%)', fig: M(9, 1, 99, 891), hl: 'c1', text: '9/(9 + 99) ≈ 8,3%. Đa số cảnh báo là nhầm.' },
      { name: 'Phổ biến (50%)', fig: M(450, 50, 50, 450), hl: 'c1', text: '450/500 = 90%. Cùng máy đó, giờ rất đáng tin.' }],
    ask: 'Trước khi có kết quả, chuyện này hiếm hay phổ biến?'
  },
  'reverse-condition': {
    title: 'Đọc hàng và đọc cột', cases: [
      { name: 'Trong nhóm “Có”', fig: M(18, 2, 98, 882), hl: 'r0', text: '18/20 = 90% được báo.' },
      { name: 'Trong nhóm được báo', fig: M(18, 2, 98, 882), hl: 'c1', text: '18/116 ≈ 15,5% là “Có”.' }],
    ask: 'Điều đã biết là “có” hay là “được báo”?'
  },
  'cost-ignored': {
    title: 'Ít lỗi hơn chưa chắc rẻ hơn', cases: [
      { name: 'Đếm số lỗi', fig: T(['Mô hình', 'Bỏ sót', 'Báo nhầm'], [['1', 2, 60], ['2', 20, 10]]), hl: 'c1 c2', text: '62 lỗi so với 30 lỗi.' },
      { name: 'Tính chi phí', fig: B([['Mô hình 1', 260], ['Mô hình 2', 2010]]), hl: '0 1', text: 'Bỏ sót giá 100, báo nhầm giá 1: 260 so với 2.010.' }],
    ask: 'Hai loại sai có đắt như nhau không?'
  }
};
contrasts['false-alarm-missed'] = contrasts['base-rate'];
contrasts['total-denominator'] = contrasts['reverse-condition'];
contrasts['accuracy-trap'] = contrasts['base-rate'];
contrasts.default = contrasts['reverse-condition'];
