/** Bài 1.1 · Không gian mẫu và cây. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, R, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, span, apart, pc, n4 } from './steps.js';

export const errors = {
  'leaf-count': { dim: 'C', label: 'Đếm lá, coi mọi lá nặng như nhau' },
  'branch-only': { dim: 'C', label: 'Lấy tỷ lệ trong nhánh, quên nhân trọng số nhánh' },
  'path-add': { dim: 'K', label: 'Cộng dọc nhánh thay vì nhân' },
  'missing-leaf': { dim: 'K', label: 'Bỏ sót hoặc đếm thừa kết quả của Ω' },
  'stop-rule': { dim: 'C', label: 'Quên quy tắc dừng khi liệt kê Ω', root: 'missing-leaf' },
  'rate-vs-share': { dim: 'T', label: 'Coi nhánh có tỷ lệ cao là nhánh góp nhiều nhất', root: 'branch-only' }
};
const DATA = 'Dữ liệu giả lập. ';
/** Một chữ số thập phân cho câu “gấp … lần”. */
const num1 = (v) => String(Number(v.toFixed(1))).replace('.', ',');
const pw = (v) => `=${n4(v)}`;

const templates = [
  {
    id: '1.1-S1-a', level: 'S1', context: 'giao món ăn', structure: 'tree-two', skills: ['branch-only', 'path-add', 'leaf-count'],
    sample: { w: 60, a: 15, b: 5 },
    draw: drawFrom({ w: [20, 30, 40, 60, 70, 80], a: [5, 10, 15, 20, 25, 30], b: [5, 10, 15, 20, 25, 30] }),
    valid: ({ w, a, b }) => a !== b && apart([w * a / 1e4, a / 100, (w + a) / 100, (w * a + (100 - w) * b) / 1e4, 0.5, (a + b) / 200], 0.008),
    build: ({ w, a, b }) => {
      const x = w * a / 1e4; const y = (100 - w) * b / 1e4;
      return {
        prompt: `${DATA}Quán có ${w}% đơn giao tận nơi, trong đó ${a}% bị trễ. ${100 - w}% đơn còn lại khách đến lấy, trong đó ${b}% bị trễ. Chọn ngẫu nhiên một đơn.`,
        fig: R([['Giao', `${w}%`, [['Trễ', `${a}%`, pw(x)], ['Đúng giờ', `${100 - a}%`, pw(w / 100 - x)]]], ['Đến lấy', `${100 - w}%`, [['Trễ', `${b}%`, pw(y)], ['Đúng giờ', `${100 - b}%`, pw((100 - w) / 100 - y)]]]]),
        steps: [
          numQ('leaf', 'K', 'Xác suất đơn vừa giao tận nơi vừa trễ là bao nhiêu?', x, '0.0', 'Đi từ gốc tới lá: nhân hai số gặp trên đường.',
            [`Nhánh giao chiếm ${w}%, trong nhánh đó ${a}% trễ.`, 'Một lá duy nhất được tô: Giao rồi Trễ.', 'Dọc một đường đi thì nhân.', `${w}% × ${a}% = ${pc(x)}`, `Lá không thể nặng hơn nhánh chứa nó (${w}%).`],
            { pct: true, wrongs: [['branch-only', a / 100, `Trả lời ${a}%`, `${a}% chỉ tính trong các đơn giao. Lá này còn phải nhân với phần đơn giao.`], ['path-add', (w + a) / 100, `Cộng ${w}% và ${a}%`, 'Cộng dọc nhánh cho số lớn hơn cả nhánh, vô lý với một phần của nhánh.'], ['leaf-count', 0.25, 'Lấy 1 lá trên 4 lá', 'Bốn lá không nặng bằng nhau.']] }),
          numQ('total', 'K', 'Xác suất một đơn bất kỳ bị trễ?', x + y, '0.0 1.0', 'Hai lá “Trễ” không thể cùng xảy ra với một đơn.',
            [`Hai cách để trễ: giao rồi trễ, đến lấy rồi trễ.`, 'Hai lá “Trễ” được tô.', 'Các lá rời nhau thì cộng.', `${pc(x)} + ${pc(y)} = ${pc(x + y)}`, `Kết quả phải nằm giữa ${Math.min(a, b)}% và ${Math.max(a, b)}%.`, `Cứ 1.000 đơn thì khoảng ${Math.round((x + y) * 1000)} đơn trễ.`],
            { pct: true, wrongs: [['leaf-count', 0.5, 'Lấy 2 lá trên 4 lá', 'Đếm lá chỉ đúng khi các lá đồng khả năng.'], ['branch-only', (a + b) / 100, `Cộng ${a}% và ${b}%`, 'Hai tỷ lệ này có mẫu số khác nhau, phải nhân trọng số nhánh trước.'], ['missing-leaf', x, 'Chỉ tính đơn giao', 'Đơn đến lấy cũng có thể trễ.']],
              split: [numQ('leaf2', 'K', 'Lá “Đến lấy rồi trễ” nặng bao nhiêu?', y, '1.0', 'Nhân dọc nhánh thứ hai.', [`${100 - w}% đơn đến lấy, ${b}% trong đó trễ.`, 'Lá “Trễ” của nhánh dưới.', 'Dọc một đường đi thì nhân.', `${100 - w}% × ${b}% = ${pc(y)}`, `Nhỏ hơn ${100 - w}%.`], { pct: true, wrongs: [['branch-only', b / 100, `Trả lời ${b}%`, 'Chưa nhân trọng số nhánh.']] })] })
        ]
      };
    }
  },
  {
    id: '1.1-S1-b', level: 'S1', context: 'trò chơi đồng xu và thẻ số', structure: 'tree-uneven', skills: ['leaf-count', 'missing-leaf', 'path-add'],
    sample: { m: 5, c: 2 },
    draw: drawFrom({ m: span(3, 10), c: span(1, 7) }),
    valid: ({ m, c }) => c < m && apart([c / (2 * m), c / (m + 1), c / m, 0.5], 0.01),
    build: ({ m, c }) => ({
      prompt: `${DATA}Tung một đồng xu cân đối. Ra ngửa thì dừng. Ra sấp thì rút một thẻ trong ${m} thẻ đánh số 1 đến ${m}. Biến cố A: rút được thẻ có số từ 1 đến ${c}.`,
      fig: R([['Ngửa', '1/2', [['dừng', '', '=0,5']]], ['Sấp', '1/2', [[`${c} thẻ thuộc A`, `mỗi thẻ 1/${m}`, pw(c / (2 * m))], [`${m - c} thẻ khác`, `mỗi thẻ 1/${m}`, pw((m - c) / (2 * m))]]]]),
      steps: [
        numQ('size', 'K', 'Phép thử này có bao nhiêu kết quả cuối khác nhau?', m + 1, '0.0 1.0 1.1', 'Ngửa thì không rút thẻ.',
          [`Ngửa: dừng ngay. Sấp: ${m} thẻ.`, 'Một lá ở nhánh trên, các thẻ ở nhánh dưới.', 'Ω gồm mọi kết quả cuối, mỗi kết quả liệt kê đúng một lần.', `1 + ${m} = ${m + 1}`, 'Mỗi lần chơi chỉ rơi vào đúng một kết quả.'],
          { unit: 'kết quả', wrongs: [['missing-leaf', m, 'Quên trường hợp ngửa', 'Ra ngửa rồi dừng cũng là một kết quả.'], ['stop-rule', 2 * m, `Tính 2 × ${m}`, 'Ra ngửa thì không rút thẻ, nên không nhân cho cả hai mặt.']] }),
        numQ('prob', 'K', 'Xác suất của A là bao nhiêu?', c / (2 * m), '1.0', 'Mỗi thẻ ở nhánh sấp nặng 1/2 nhân 1/m.',
          [`A cần ra sấp rồi rút một trong ${c} thẻ.`, `Nhóm ${c} thẻ ở nhánh sấp.`, 'Nhân dọc nhánh, rồi cộng các lá thuộc A.', `1/2 × ${c}/${m} = ${pc(c / (2 * m))}`, 'A nằm trong nhánh sấp nên không vượt 50%.'],
          { pct: true, wrongs: [['leaf-count', c / (m + 1), `Lấy ${c} trên ${m + 1} kết quả`, `Kết quả “ngửa” nặng 1/2, gấp ${m} lần một thẻ. Không đếm được.`], ['branch-only', c / m, `Trả lời ${c}/${m}`, 'Chưa nhân xác suất ra sấp.']] }),
        pickQ('why', 'C', `Vì sao không lấy ${c}/${m + 1}?`, [['Vì các kết quả không đồng khả năng', null, 'Đúng: “ngửa” nặng 1/2, mỗi thẻ nhẹ hơn nhiều.'], ['Vì liệt kê thiếu kết quả', 'missing-leaf', `Đủ ${m + 1} kết quả rồi; chỗ sai là trọng số.`], ['Vì phải cộng 1/2 với xác suất rút thẻ', 'path-add', 'Dọc một nhánh thì nhân, không cộng.']],
          '0.0 1.0 1.1', 'So trọng số của “ngửa” với một thẻ.',
          [`Ngửa: 1/2. Mỗi thẻ: 1/${2 * m}.`, 'Lá trên cùng nặng hơn hẳn từng thẻ.', 'Đếm số kết quả chỉ dùng được khi chúng đồng khả năng.', `“Ngửa” nặng gấp ${m} lần một thẻ, nên một lá không thể đại diện cho một phần bằng nhau.`, `Nếu bốc thẳng một trong ${m + 1} thẻ giống nhau thì đếm lại đúng.`, 'Cộng mọi trọng số: phải bằng 1.', 'Liệt kê đủ Ω mới là bước đầu; còn phải gắn trọng số.'])
      ]
    })
  },
  {
    id: '1.1-S1-c', level: 'S1', context: 'máy bán trà sữa', structure: 'omega-grid', skills: ['missing-leaf', 'path-add', 'leaf-count'],
    sample: { a: 4, b: 5, c: 2 },
    draw: drawFrom({ a: span(3, 8), b: span(3, 7), c: span(2, 5) }),
    valid: ({ a, b, c }) => c < b && a !== b && apart([c / (a * b), 1 / a, c / b, c / (a + b)], 0.008),
    build: ({ a, b, c }) => ({
      prompt: `${DATA}Máy chọn ngẫu nhiên, đồng khả năng, một trong ${a} loại trà và một trong ${b} mức đường. Bạn chỉ thích trà ô long với ${c} mức đường thấp nhất.`,
      fig: T(['Loại trà', ...Array.from({ length: b }, (_, j) => `Đường ${j + 1}`)], Array.from({ length: a }, (_, i) => [i ? `Trà ${i + 1}` : 'Ô long', ...Array.from({ length: b }, () => '•')])),
      start: '',
      steps: [
        numQ('size', 'K', 'Không gian mẫu có bao nhiêu kết quả?', a * b, Array.from({ length: a }, (_, i) => `r${i}`).join(' '), 'Mỗi kết quả là một cặp (trà, đường).',
          [`${a} loại trà, ${b} mức đường.`, 'Cả bảng: mỗi ô là một cặp.', 'Hai lựa chọn liên tiếp thì nhân số cách.', `${a} × ${b} = ${a * b}`, 'Đếm thử một hàng rồi nhân số hàng.'],
          { unit: 'kết quả', wrongs: [['path-add', a + b, `Cộng ${a} + ${b}`, 'Đó là số nút bấm, không phải số ly khác nhau.'], ['missing-leaf', a * (b - 1), 'Bỏ sót một cột', 'Mỗi loại trà ghép được với mọi mức đường.']] }),
        numQ('prob', 'K', 'Xác suất máy ra đúng ly bạn thích?', c / (a * b), Array.from({ length: c }, (_, j) => `0.${j + 1}`).join(' '), 'Đếm ô thuận lợi trên tổng số ô.',
          [`Thuận lợi: hàng ô long, ${c} cột đầu.`, `${c} ô ở hàng đầu.`, 'Mọi ô đồng khả năng nên xác suất = số ô thuận lợi / số ô.', `${c}/${a * b} = ${pc(c / (a * b))}`, `Phải nhỏ hơn 1/${a}, vì chỉ là một phần của hàng ô long.`, 'Ở đây được đếm ô vì đề cho biết các cặp đồng khả năng.'],
          { pct: true, wrongs: [['missing-leaf', 1 / a, 'Lấy cả hàng ô long', `Hàng đó có ${b} ô, bạn chỉ thích ${c} ô.`], ['branch-only', c / b, `Trả lời ${c}/${b}`, 'Đó là xác suất khi đã biết ra ô long.'], ['path-add', c / (a + b), `Chia cho ${a + b}`, 'Số kết quả là tích, không phải tổng.']] })
      ]
    })
  },
  {
    id: '1.1-S2-a', level: 'S2', context: 'phân luồng ticket kỹ thuật', structure: 'tree-three', skills: ['rate-vs-share', 'branch-only', 'missing-leaf'],
    sample: { a: 60, b: 30, x: 10, y: 15, z: 25 },
    draw: drawFrom({ a: [50, 55, 60, 65], b: [20, 25, 30], x: [8, 10, 12, 15], y: [10, 12, 15, 18], z: [20, 25, 30, 35] }),
    valid: ({ a, b, x, y, z }) => { const c = 100 - a - b; return c >= 10 && z > y && a * x > b * y + 50 && a * x > c * z + 50 && apart([(a * x + b * y + c * z) / 1e4, (x + y + z) / 300, a * x / 1e4], 0.008); },
    build: ({ a, b, x, y, z }) => {
      const c = 100 - a - b; const part = [a * x, b * y, c * z].map((v) => v / 1e4); const all = part[0] + part[1] + part[2];
      return {
        prompt: `${DATA}Ticket chia ba luồng: tài khoản ${a}%, thanh toán ${b}%, hạ tầng ${c}%. Tỷ lệ phải chuyển lên cấp hai lần lượt là ${x}%, ${y}%, ${z}%.`,
        fig: R([['Tài khoản', `${a}%`, [['chuyển cấp', `${x}%`, pw(part[0])]]], ['Thanh toán', `${b}%`, [['chuyển cấp', `${y}%`, pw(part[1])]]], ['Hạ tầng', `${c}%`, [['chuyển cấp', `${z}%`, pw(part[2])]]]]),
        steps: [
          numQ('first', 'K', 'Trong mọi ticket, bao nhiêu phần trăm vừa là tài khoản vừa phải chuyển cấp?', part[0], '0.0', 'Nhân trọng số luồng với tỷ lệ chuyển cấp.',
            [`Luồng tài khoản chiếm ${a}%, ${x}% trong đó chuyển cấp.`, 'Lá đầu tiên.', 'Dọc nhánh thì nhân.', `${a}% × ${x}% = ${pc(part[0])}`, `Nhỏ hơn ${x}%.`],
            { pct: true, wrongs: [['branch-only', x / 100, `Trả lời ${x}%`, 'Đó là tỷ lệ trong riêng luồng tài khoản.'], ['path-add', (a + x) / 100, `Cộng ${a}% và ${x}%`, 'Dọc nhánh thì nhân.']] }),
          numQ('total', 'K', 'Tỷ lệ ticket phải chuyển cấp nói chung?', all, '0.0 1.0 2.0', 'Cộng ba lá “chuyển cấp”.',
            ['Ba luồng rời nhau và phủ hết.', 'Ba lá đều được tô.', 'Nhân từng nhánh rồi cộng.', `${part.map((v) => pc(v)).join(' + ')} = ${pc(all)}`, `Nằm giữa ${x}% và ${z}%.`],
            { pct: true, wrongs: [['leaf-count', (x + y + z) / 300, 'Lấy trung bình ba tỷ lệ', 'Ba luồng không đông bằng nhau.'], ['missing-leaf', part[0] + part[1], 'Bỏ sót luồng hạ tầng', 'Luồng nhỏ vẫn đóng góp.']] }),
          pickQ('most', 'T', 'Luồng nào tạo ra nhiều ticket chuyển cấp nhất?', [['Tài khoản, vì tích trọng số và tỷ lệ lớn nhất', null, 'Đúng: phải so tích, không so riêng tỷ lệ.'], [`Hạ tầng, vì tỷ lệ ${z}% cao nhất`, 'rate-vs-share', `Hạ tầng chỉ chiếm ${c}% ticket.`], ['Cả ba như nhau, vì mỗi luồng có một lá', 'leaf-count', 'Ba lá có trọng số khác nhau.']],
            '0.0 1.0 2.0', 'So ba lá, không so ba tỷ lệ.',
            [`Ba lá: ${part.map((v) => pc(v)).join('; ')}.`, 'Lá trên cùng nặng nhất dù tỷ lệ của nó thấp nhất.', 'Đóng góp = trọng số nhánh × tỷ lệ trong nhánh.', `Tài khoản đông gấp ${num1(a / c)} lần hạ tầng nên lấn át tỷ lệ thấp.`, `Nếu hạ tầng chiếm ${a}% thì thứ tự sẽ đảo lại.`, 'Nhân thử với 1.000 ticket để ra số đếm.', 'Muốn giảm nhiều ticket chuyển cấp nhất, bắt đầu từ luồng tài khoản.'])
        ]
      };
    }
  },
  {
    id: '1.1-S2-b', level: 'S2', context: 'kiểm hồ sơ hai vòng', structure: 'tree-stop', skills: ['stop-rule', 'missing-leaf', 'path-add'],
    sample: { x: 20, y: 30 },
    draw: drawFrom({ x: span(10, 60, 5), y: span(10, 60, 5) }),
    valid: ({ x, y }) => x !== y && apart([(x + y) / 100 - x * y / 1e4, (x + y) / 100, x * y / 1e4, y / 100, (100 - x) * y / 1e4, x / 100], 0.01),
    build: ({ x, y }) => {
      const late = (100 - x) * y / 1e4; const out = x / 100 + late;
      return {
        prompt: `${DATA}Hồ sơ qua vòng 1 trước, bị loại ${x}%. Chỉ hồ sơ qua vòng 1 mới vào vòng 2, tại đó ${y}% bị loại.`,
        fig: R([['Loại vòng 1', `${x}%`, [['dừng', '', pw(x / 100)]]], ['Qua vòng 1', `${100 - x}%`, [['Loại vòng 2', `${y}%`, pw(late)], ['Đậu', `${100 - y}%`, pw(1 - out)]]]]),
        steps: [
          numQ('size', 'K', 'Có bao nhiêu kết quả cuối khác nhau cho một hồ sơ?', 3, '0.0 1.0 1.1', 'Hồ sơ bị loại ở vòng 1 không đi tiếp.',
            ['Vòng 1 loại thì dừng.', 'Đếm số lá ở cuối các đường đi.', 'Quy tắc dừng quyết định Ω: nhánh đã dừng không tách tiếp.', '1 + 2 = 3', 'Kể ra: loại vòng 1; loại vòng 2; đậu.'],
            { unit: 'kết quả', wrongs: [['stop-rule', 4, 'Tính 2 × 2', 'Hồ sơ loại ở vòng 1 không có vòng 2.'], ['missing-leaf', 2, 'Chỉ đếm đậu và loại', 'Loại ở vòng 1 và loại ở vòng 2 là hai kết quả khác nhau.']] }),
          numQ('second', 'K', 'Xác suất một hồ sơ bị loại đúng ở vòng 2?', late, '1.0', 'Phải qua vòng 1 trước.',
            [`${100 - x}% qua vòng 1, ${y}% trong đó bị loại.`, 'Lá “Loại vòng 2”.', 'Dọc nhánh thì nhân.', `${100 - x}% × ${y}% = ${pc(late)}`, `Nhỏ hơn ${y}% vì không phải ai cũng vào vòng 2.`],
            { pct: true, wrongs: [['branch-only', y / 100, `Trả lời ${y}%`, 'Đó là tỷ lệ trong những hồ sơ đã vào vòng 2.'], ['stop-rule', x * y / 1e4, `Nhân ${x}% với ${y}%`, 'Hồ sơ loại ở vòng 1 không vào vòng 2.']] }),
          numQ('out', 'K', 'Xác suất bị loại nói chung?', out, '0.0 1.0', 'Cộng hai lá “loại”.',
            ['Loại có hai cách: ở vòng 1 hoặc ở vòng 2.', 'Hai lá “loại”.', 'Các lá rời nhau thì cộng.', `${x}% + ${pc(late)} = ${pc(out)}`, `Phần đậu là ${pc(1 - out)}; cộng lại đủ 100%.`, `Hai tỷ lệ ${x}% và ${y}% không cộng thẳng được vì vòng 2 chỉ xét người còn lại.`],
            { pct: true, wrongs: [['path-add', (x + y) / 100, `Cộng ${x}% và ${y}%`, `${y}% không tính trên mọi hồ sơ.`], ['missing-leaf', late, 'Quên phần loại ở vòng 1', 'Vòng 1 cũng loại hồ sơ.']] })
        ]
      };
    }
  },
  {
    id: '1.1-S2-c', level: 'S2', context: 'dự báo chuyến bay', structure: 'omega-complete', skills: ['missing-leaf', 'leaf-count', 'rate-vs-share'],
    sample: { a: 55, b: 20, c: 15 },
    draw: drawFrom({ a: span(35, 70, 5), b: span(10, 30, 5), c: span(5, 20, 5) }),
    valid: ({ a, b, c }) => a + b + c <= 95 && b !== c && new Set([a, b, c, 100 - a - b - c, b + 100 - a - b - c]).size === 5 && apart([(100 - a - c) / 100, 0.5, b / 100, (b + c) / 100], 0.01),
    build: ({ a, b, c }) => {
      const d = 100 - a - b - c;
      return {
        prompt: `${DATA}Một chuyến bay có đúng bốn kết cục rời nhau: đúng giờ ${a}%, trễ dưới một giờ ${b}%, trễ trên một giờ ${c}%, và bị hủy.`,
        fig: B([['Đúng giờ', a / 100], ['Trễ dưới 1 giờ', b / 100], ['Trễ trên 1 giờ', c / 100], ['Bị hủy', d / 100, true]]),
        steps: [
          numQ('rest', 'K', 'Xác suất chuyến bay bị hủy?', d / 100, '3', 'Bốn kết cục phủ hết Ω.',
            [`Ba kết cục đầu cộng lại ${a + b + c}%.`, 'Thanh cuối là phần còn thiếu để đủ 1.', 'Tổng xác suất mọi kết cục của Ω bằng 1.', `100% − ${a}% − ${b}% − ${c}% = ${d}%`, 'Cộng cả bốn thanh: đủ 100%.'],
            { pct: true, wrongs: [['leaf-count', 0.25, 'Lấy 1 trên 4 kết cục', 'Bốn kết cục không đồng khả năng.'], ['missing-leaf', (100 - a) / 100, 'Chỉ trừ phần đúng giờ', 'Trễ và hủy là các kết cục khác nhau.']] }),
          numQ('event', 'K', 'Xác suất chuyến bay bị hủy hoặc trễ dưới một giờ?', (b + d) / 100, '1 3', 'Hai kết cục rời nhau.',
            [`Trễ dưới một giờ ${b}%, hủy ${d}%.`, 'Hai thanh được tô.', 'Biến cố là một tập kết cục; cộng trọng số của chúng.', `${b}% + ${d}% = ${b + d}%`, 'Phải lớn hơn từng phần.'],
            { pct: true, wrongs: [['leaf-count', 0.5, 'Lấy 2 trên 4 kết cục', 'Phải cộng trọng số, không đếm kết cục.'], ['missing-leaf', (b + c + d) / 100, 'Gộp cả trễ trên một giờ', 'Biến cố không nhắc tới kết cục đó.']] }),
          pickQ('pair', 'C', 'Có thể thêm kết cục “trễ” vào danh sách bốn kết cục trên không?', [['Không, vì nó chồng lên hai kết cục đã có', null, 'Đúng: Ω cần các kết cục rời nhau.'], ['Có, càng nhiều kết cục càng đầy đủ', 'missing-leaf', 'Thêm kết cục chồng nhau khiến một chuyến bay bị tính hai lần.'], ['Có, nếu chia đều lại xác suất', 'leaf-count', 'Không có lý do nào để chia đều.']],
            '1 2', 'Một chuyến trễ 30 phút sẽ nằm ở mấy ô?',
            ['“Trễ” gồm cả trễ dưới và trên một giờ.', 'Hai thanh giữa đã phủ mọi chuyến trễ.', 'Các kết cục của Ω phải phủ hết và rời nhau.', 'Chuyến trễ 30 phút sẽ được đếm ở cả “trễ” và “trễ dưới một giờ”.', 'Nếu bỏ hai mức trễ rồi thay bằng một kết cục “trễ” thì lại hợp lệ.', 'Cộng thử: tổng sẽ vượt 100%.', 'Trước khi cộng xác suất, kiểm hai điều: đủ và rời nhau.'])
        ]
      };
    }
  },
  {
    id: '1.1-S3-a', level: 'S3', transfer: true, context: 'kiểm linh kiện tới khi đạt', structure: 'stop-until', skills: ['stop-rule', 'missing-leaf', 'leaf-count'],
    sample: { p: 70 },
    draw: drawFrom({ p: span(40, 90, 5) }),
    valid: ({ p }) => p >= 40 && p <= 90 && p !== 50,
    build: ({ p }) => {
      const q = 100 - p; const two = q * p / 1e4; const none = (q / 100) ** 3;
      return {
        prompt: `${DATA}Lấy linh kiện ra kiểm, mỗi cái đạt với xác suất ${p}%, các lần độc lập. Gặp cái đạt thì dừng; tối đa kiểm ba cái. Đ là đạt, H là hỏng.`,
        fig: T(['Kết quả', 'Cách tính', 'Xác suất'], [['Đ', `${p}%`, `=${pc(p / 100)}`], ['HĐ', `${q}% × ${p}%`, `=${pc(two)}`], ['HHĐ', `${q}% × ${q}% × ${p}%`, `=${pc(q * q * p / 1e6)}`], ['HHH', `${q}% × ${q}% × ${q}%`, `=${pc(none)}`]]),
        steps: [
          pickQ('omega', 'C', 'Không gian mẫu nào đúng với quy trình này?', [['{Đ, HĐ, HHĐ, HHH}', null, 'Đúng: dừng ở cái đạt đầu tiên, hoặc hết ba cái.'], ['{ĐĐĐ, ĐĐH, …, HHH} gồm 8 kết quả', 'stop-rule', 'Đã đạt ở lần đầu thì không kiểm tiếp nên không có ĐĐH.'], ['{Đ, HĐ, HHĐ}', 'missing-leaf', 'Cả ba cái đều hỏng cũng có thể xảy ra.']],
            '0.0 1.0 2.0 3.0', 'Sau mỗi chữ Đ còn kiểm nữa không?',
            ['Gặp Đ thì dừng, nhiều nhất ba lần.', 'Cột đầu của bảng, mỗi hàng một kết quả.', 'Ω phải theo đúng quy tắc dừng, đủ và rời nhau.', 'Chuỗi nào có Đ thì Đ đứng cuối. Không có Đ thì dài ba.', 'Nếu quy trình luôn kiểm đủ ba cái, Ω mới có 8 kết quả.', 'Thử kể một lần kiểm thật: rơi vào đúng một dòng.']),
          numQ('two', 'K', 'Xác suất dừng sau đúng hai cái?', two, '1.1 1.2', 'Cái đầu hỏng rồi cái sau đạt.',
            [`Hỏng ${q}%, đạt ${p}%.`, 'Dòng HĐ.', 'Độc lập nên nhân dọc đường đi.', `${q}% × ${p}% = ${pc(two)}`, `Nhỏ hơn ${p}%.`],
            { pct: true, wrongs: [['leaf-count', 0.25, 'Lấy 1 trên 4 kết quả', 'Bốn dòng có trọng số khác nhau.'], ['stop-rule', p * p / 1e4, `Tính ${p}% × ${p}%`, 'Nếu cái đầu đạt thì đã dừng.'], ['path-add', 1, 'Cộng hai xác suất', 'Dọc nhánh thì nhân.']] }),
          numQ('none', 'K', 'Xác suất kiểm đủ ba cái mà không có cái nào đạt?', none, '3.1 3.2', 'Ba lần hỏng liên tiếp.',
            [`Mỗi lần hỏng ${q}%.`, 'Dòng HHH.', 'Độc lập nên nhân ba lần.', `${q}% × ${q}% × ${q}% = ${pc(none)}`, 'Cộng bốn dòng: đủ 100%.'],
            { pct: true, wrongs: [['path-add', 3 * q / 100, `Tính 3 × ${q}%`, 'Ba lần cùng hỏng thì nhân, không cộng.'], ['branch-only', q / 100, `Trả lời ${q}%`, 'Đó mới là một lần hỏng.']] }),
          pickQ('act', 'T', `Xưởng chỉ dừng máy khi gặp HHH, có xác suất ${pc(none)} lúc máy bình thường. Đọc con số này thế nào?`, [['Đó là tỷ lệ dừng máy nhầm khi máy vẫn bình thường', null, 'Đúng: tính với giả định mỗi cái đạt theo tỷ lệ bình thường.'], ['Đó là xác suất máy đang hỏng', 'branch-only', 'Con số được tính với giả định máy bình thường, không nói về máy hỏng.'], ['Quy tắc dừng một phần tư số lần, vì HHH là một trong bốn kết quả', 'leaf-count', 'Bốn kết quả không đồng khả năng.']],
            '3.2', 'Con số được tính với giả định nào?',
            [`P(HHH) = ${pc(none)} khi mỗi cái đạt ${p}%.`, 'Chỉ dòng cuối được tô.', 'Xác suất luôn gắn với mô hình đã giả định.', 'Mô hình là máy bình thường, nên đây là báo động nhầm.', 'Nếu các lần kiểm phụ thuộc nhau, ví dụ cùng lô lỗi, con số này không còn đúng.', 'Đọc lại đề: tỷ lệ đạt được cho trước.', 'Muốn ít dừng nhầm hơn thì kiểm thêm cái thứ tư trước khi dừng.'])
        ]
      };
    }
  },
  {
    id: '1.1-S3-b', level: 'S3', transfer: true, context: 'chatbot chuyển cho người thật', structure: 'tree-decision', skills: ['rate-vs-share', 'branch-only', 'path-add'],
    sample: { w: 80, a: 20, b: 50 },
    draw: drawFrom({ w: [70, 75, 80, 85, 90], a: [10, 12, 16, 20, 24], b: [30, 40, 50, 60] }),
    valid: ({ w, a, b }) => w * a > (100 - w) * b * 1.15 && b > a && apart([w * a / 2e4, (100 - w) * b / 2e4, a / 200, b / 200], 0.008),
    build: ({ w, a, b }) => {
      const x = w * a / 1e4; const y = (100 - w) * b / 1e4;
      return {
        prompt: `${DATA}${w}% câu hỏi là câu quen, bot phải chuyển người thật ${a}%. ${100 - w}% là câu lạ, bot phải chuyển ${b}%. Đội chỉ đủ sức giảm một nửa tỷ lệ chuyển ở một loại.`,
        fig: B([['Câu quen: chuyển', x, true], ['Câu lạ: chuyển', y, true], ['Giảm nếu sửa câu quen', x / 2, true], ['Giảm nếu sửa câu lạ', y / 2, true]]),
        steps: [
          numQ('cutA', 'K', 'Sửa câu quen giảm được bao nhiêu điểm phần trăm trên mọi câu hỏi?', x / 2, '0 2', 'Tính lá “quen và chuyển”, rồi lấy một nửa.',
            [`Câu quen ${w}%, chuyển ${a}%.`, 'Thanh đầu và phần giảm của nó.', 'Đóng góp = trọng số × tỷ lệ; giảm nửa tỷ lệ là giảm nửa đóng góp.', `${w}% × ${a}% / 2 = ${pc(x / 2)}`, `Không thể lớn hơn ${a / 2}%.`],
            { pct: true, wrongs: [['branch-only', a / 200, `Trả lời ${a / 2}%`, 'Đó là mức giảm trong riêng câu quen.'], ['rate-vs-share', x, 'Lấy cả đóng góp', 'Chỉ giảm được một nửa.']] }),
          numQ('cutB', 'K', 'Sửa câu lạ giảm được bao nhiêu?', y / 2, '1 3', 'Làm tương tự với câu lạ.',
            [`Câu lạ ${100 - w}%, chuyển ${b}%.`, 'Thanh thứ hai và phần giảm của nó.', 'Đóng góp = trọng số × tỷ lệ.', `${100 - w}% × ${b}% / 2 = ${pc(y / 2)}`, `Không thể lớn hơn ${100 - w}%.`],
            { pct: true, wrongs: [['branch-only', b / 200, `Trả lời ${b / 2}%`, 'Chưa nhân trọng số của câu lạ.'], ['rate-vs-share', y, 'Lấy cả đóng góp', 'Chỉ giảm được một nửa.']] }),
          pickQ('act', 'T', 'Nếu chi phí hai phương án như nhau, nên sửa loại nào trước?', [['Câu quen, vì giảm được nhiều lượt chuyển hơn trên tổng số', null, 'Đúng: so mức giảm trên cùng một mẫu số.'], [`Câu lạ, vì tỷ lệ chuyển ${b}% cao hơn`, 'rate-vs-share', `Câu lạ chỉ chiếm ${100 - w}% nên tổng giảm ít hơn.`], [`Câu quen, vì ${w}% nghĩa là phần lớn câu quen bị chuyển`, 'branch-only', `${w}% là phần câu quen trong mọi câu hỏi, không phải tỷ lệ bị chuyển.`]],
            '2 3', 'So hai mức giảm, không so hai tỷ lệ.',
            [`Giảm ${pc(x / 2)} so với ${pc(y / 2)}.`, 'Hai thanh cuối cùng thang đo.', 'So lợi ích trên cùng một tổng thể.', 'Câu quen đông nên mức giảm nhỏ trong nhánh vẫn thành nhiều lượt.', 'Nếu sửa câu quen tốn gấp nhiều lần, so giảm trên mỗi đồng chi phí có thể đảo kết luận.', 'Nhân cả hai với 10.000 câu hỏi để kiểm.', 'Kết luận dựa vào giả định hai chi phí bằng nhau.'])
        ]
      };
    }
  },
  {
    id: '1.1-S3-c', level: 'S3', transfer: true, context: 'vòng quay hội chợ', structure: 'leaf-claim', skills: ['leaf-count', 'missing-leaf', 'rate-vs-share'],
    sample: { a: 30, b: 40, c: 20, d: 150 },
    draw: drawFrom({ a: span(10, 60, 10), b: span(10, 60, 10), c: span(10, 60, 10), d: span(100, 200, 10) }),
    valid: ({ a, b, c, d }) => a + b + c + d < 350 && new Set([a, b, c]).size === 3 && (a + b + c) / 360 < 0.45 && apart([(a + b + c) / 360, (a + b) / 360, 0.6], 0.02),
    build: ({ a, b, c, d }) => {
      const win = a + b + c; const p = win / 360;
      return {
        prompt: `${DATA}Vòng quay có năm ô: ba ô trúng rộng ${a}°, ${b}°, ${c}°; hai ô trượt rộng ${d}° và ${360 - win - d}°. Chủ gian hàng nói: “Ba trên năm ô trúng, cơ hội 60%.”`,
        fig: B([['Trúng 1 (độ)', a], ['Trúng 2 (độ)', b], ['Trúng 3 (độ)', c], ['Trượt 1 (độ)', d], ['Trượt 2 (độ)', 360 - win - d]]),
        steps: [
          numQ('deg', 'K', 'Ba ô trúng chiếm tất cả bao nhiêu độ?', win, '0 1 2', 'Cộng bề rộng ba ô trúng.',
            ['Ba ô trúng rời nhau.', 'Ba thanh đầu.', 'Trọng số của biến cố là tổng trọng số các ô thuộc nó.', `${a} + ${b} + ${c} = ${win}`, 'Phải nhỏ hơn 360°.'],
            { unit: 'độ', wrongs: [['leaf-count', 3, 'Đếm số ô', 'Câu hỏi cần bề rộng, không phải số ô.'], ['missing-leaf', a + b, 'Bỏ sót một ô trúng', 'Có ba ô trúng.']] }),
          numQ('prob', 'K', 'Xác suất trúng thật sự là bao nhiêu?', p, '0 1 2 3 4', 'Kim dừng ở góc nào cũng như nhau trên 360°.',
            [`Ô trúng rộng ${win}° trên 360°.`, 'So ba thanh trúng với cả năm thanh.', 'Kim dừng đều trên vòng tròn nên xác suất tỷ lệ với bề rộng.', `${win}/360 = ${pc(p)}`, 'Nhỏ hơn một nửa, vì ô trượt rộng hơn nửa vòng.'],
            { pct: true, wrongs: [['leaf-count', 0.6, 'Lấy 3/5', 'Năm ô rộng khác nhau.'], ['missing-leaf', (a + b) / 360, 'Bỏ sót một ô trúng', 'Có ba ô trúng.']] }),
          pickQ('claim', 'T', 'Lời quảng cáo của chủ gian hàng sai ở đâu?', [['Dùng số ô trong khi các ô rộng khác nhau', null, 'Đúng: 3/5 chỉ đúng với năm ô bằng nhau.'], ['Đếm thiếu ô trúng', 'missing-leaf', 'Đúng là có ba ô trúng.'], ['Không sai, vì về lâu dài mỗi ô ra như nhau', 'leaf-count', 'Về lâu dài tần suất tiến về bề rộng, không về mức chia đều.']],
            '0 1 2 3 4', 'Giả định nào phải đúng để dùng 3/5?',
            ['Có ba ô trúng trong năm ô.', 'Hai thanh “trượt” dài hơn hẳn.', 'Đếm ô chỉ thay được xác suất khi các ô đồng khả năng.', `Bề rộng thật cho ${pc(p)}, không phải 60%.`, 'Nếu cả năm ô rộng 72° thì lời quảng cáo đúng.', 'Đổi 60% ra độ: cần 216° ô trúng.', `Chơi 100 lượt thì trông đợi khoảng ${Math.round(p * 100)} lần trúng, không phải 60.`])
        ]
      };
    }
  },
  {
    id: '1.1-F-a', level: 'F', context: 'phần của một phần', structure: 'base-multiply', skills: ['branch-only', 'path-add', 'rate-vs-share'],
    sample: { a: 50, b: 20 },
    draw: drawFrom({ a: [20, 25, 40, 50, 60, 75, 80], b: [10, 20, 30, 40, 50] }),
    valid: ({ a, b }) => a !== b && a * b % 100 === 0 && apart([a * b / 100, b, a, a + b], 1.5),
    build: ({ a, b }) => ({
      prompt: `${DATA}Trường có 100 bạn ở ký túc xá hoặc ở ngoài. ${a} bạn ở ký túc xá, và ${b}% số bạn ở ký túc xá đi xe đạp.`,
      fig: B([['Cả trường', 100], ['Ở ký túc xá', a], ['Ở ký túc xá, đi xe đạp', a * b / 100, true]]),
      steps: [numQ('part', 'K', 'Có bao nhiêu bạn ở ký túc xá đi xe đạp?', a * b / 100, '1 2', `Lấy ${b}% của ${a}, không phải của 100.`,
        [`${a} bạn, ${b}% trong số đó.`, 'Thanh cuối nằm trọn trong thanh “Ở ký túc xá”.', '“Phần trăm của” nghĩa là nhân.', `${a} × ${b}% = ${a * b / 100}`, `Phải nhỏ hơn ${a}.`, 'Phần của một phần thì nhân; đó là cách tính trọng số một lá.'],
        { unit: 'bạn', wrongs: [['branch-only', b, `Trả lời ${b}`, `${b}% tính trên ${a} bạn, không phải trên 100.`], ['path-add', a + b, `Cộng ${a} và ${b}`, 'Kết quả lớn hơn cả nhóm ký túc xá.']] })]
    })
  },
  {
    id: '1.1-F-b', level: 'F', context: 'phần còn lại của một ngày', structure: 'base-complement', skills: ['missing-leaf', 'leaf-count', 'unsure'],
    sample: { a: 40, b: 35 },
    draw: drawFrom({ a: span(20, 60, 5), b: span(10, 35, 5) }),
    valid: ({ a, b }) => a + b < 95 && new Set([a, b, 100 - a - b]).size === 3 && Math.abs(100 - a - b - 100 / 3) > 1,
    build: ({ a, b }) => ({
      prompt: `${DATA}Trời ngày mai có ba khả năng rời nhau: nắng ${a}%, nhiều mây ${b}%, còn lại là mưa.`,
      fig: B([['Nắng', a / 100], ['Nhiều mây', b / 100], ['Mưa', (100 - a - b) / 100, true]]),
      steps: [numQ('rest', 'K', 'Xác suất mưa là bao nhiêu?', (100 - a - b) / 100, '2', 'Ba khả năng cộng lại đủ 100%.',
        [`Nắng ${a}%, nhiều mây ${b}%.`, 'Thanh cuối bù cho đủ 1.', 'Mọi khả năng của Ω cộng lại bằng 1.', `100% − ${a}% − ${b}% = ${100 - a - b}%`, 'Cộng ba số: đủ 100%.', 'Tổng khác 1 là dấu hiệu thiếu hoặc trùng kết quả.'],
        { pct: true, wrongs: [['leaf-count', 1 / 3, 'Chia đều cho ba khả năng', 'Ba khả năng không ngang nhau.'], ['missing-leaf', (100 - a) / 100, 'Quên trừ nhiều mây', 'Nhiều mây cũng là một khả năng.']] })]
    })
  },
  {
    id: '1.1-F-c', level: 'F', context: 'gửi lại yêu cầu', structure: 'base-list', skills: ['stop-rule', 'missing-leaf', 'path-add'],
    sample: { n: 4 },
    draw: drawFrom({ n: span(3, 9) }),
    valid: ({ n }) => n >= 3,
    build: ({ n }) => ({
      prompt: `${DATA}Ứng dụng gửi một yêu cầu tới máy chủ: thành công thì dừng, thất bại thì gửi lại, tối đa ${n} lần gửi.`,
      fig: F([['Lần 1', 'thành công: dừng; thất bại: gửi lại'], [`Lần 2 đến ${n - 1}`, 'thành công: dừng; thất bại: gửi lại'], [`Lần ${n}`, 'thành công hay thất bại đều dừng']]),
      steps: [numQ('size', 'K', 'Có bao nhiêu kết quả cuối khác nhau?', n + 1, '0 1 2', 'Kể theo lần gửi thành công đầu tiên, rồi thêm trường hợp không lần nào thành công.',
        [`Thành công ở lần 1, 2, …, ${n}, hoặc không lần nào.`, 'Mỗi ô có một cách dừng; ô cuối có hai.', 'Đã dừng thì không tách tiếp.', `${n} + 1 = ${n + 1}`, 'Mỗi phiên gửi khớp đúng một kết quả.', 'Quy tắc dừng làm Ω nhỏ đi nhiều.'],
        { unit: 'kết quả', wrongs: [['missing-leaf', n, 'Quên trường hợp thất bại hết', 'Thất bại mọi lần cũng là một kết quả.'], ['stop-rule', 2 ** n, 'Tính 2 lũy thừa số lần', 'Thành công rồi thì không gửi nữa.']] })]
    })
  }
];

export default templates;

const CASE = (p, q) => R([['Nhánh 1', p, [['có', '10%', '']]], ['Nhánh 2', q, [['có', '30%', '']]]]);
export const contrasts = {
  'leaf-count': {
    title: 'Cùng số lá, khác trọng số', cases: [
      { name: 'Ô bằng nhau', fig: B([['Trúng', 90], ['Trượt 1', 90], ['Trượt 2', 90], ['Trượt 3', 90]]), hl: '0', text: 'Bốn ô rộng bằng nhau: 1/4 = 25%.' },
      { name: 'Ô khác nhau', fig: B([['Trúng', 30], ['Trượt 1', 110], ['Trượt 2', 110], ['Trượt 3', 110]]), hl: '0', text: 'Vẫn một trên bốn ô, nhưng chỉ 30/360 ≈ 8,3%.' }],
    ask: 'Các kết quả có nặng bằng nhau không? Chưa biết thì chưa được đếm.'
  },
  'branch-only': {
    title: 'Tỷ lệ trong nhánh và trọng số của lá', cases: [
      { name: 'Trong nhánh 2', fig: CASE('90%', '10%'), hl: '1.0', text: 'Trong nhánh 2, tỷ lệ “có” là 30%.' },
      { name: 'Trên tất cả', fig: CASE('90%', '10%'), hl: '1 1.0', text: 'Lá nhánh 2 chỉ nặng 10% × 30% = 3%. Lá nhánh 1 nặng 9%.' }],
    ask: 'Con số này tính trên nhánh hay trên tất cả?'
  },
  'missing-leaf': {
    title: 'Dừng sớm và đi hết', cases: [
      { name: 'Luôn tung hai lần', fig: T(['Lần 1', 'Lần 2'], [['S', 'S'], ['S', 'N'], ['N', 'S'], ['N', 'N']]), hl: 'r0 r1 r2 r3', text: 'Bốn kết quả.' },
      { name: 'Ra S thì dừng', fig: T(['Lần 1', 'Lần 2'], [['S', 'dừng'], ['N', 'S'], ['N', 'N']]), hl: 'r0 r1 r2', text: 'Chỉ còn ba kết quả, và chúng không đồng khả năng.' }],
    ask: 'Nhánh nào đã dừng? Đừng tách tiếp ở đó.'
  }
};
contrasts['path-add'] = contrasts['branch-only'];
contrasts['rate-vs-share'] = contrasts['branch-only'];
contrasts['stop-rule'] = contrasts['missing-leaf'];
contrasts.default = contrasts['leaf-count'];
