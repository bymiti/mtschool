// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
import { describe, it, expect } from 'vitest';
import { looseRounding, optionsNamedByPlace, roundingUnit, unnamedPi } from './content-guards.js';

/**
 * @param {string} solution
 * @param {{ prompt?: string, hints?: string[] }} [rest]
 * @returns {import('./content-schema.js').Exercise}
 */
const multi = (solution, rest) => ({
  type: 'multi',
  prompt: 'Chọn tất cả các phát biểu đúng.',
  options: ['a', 'b', 'c', 'd'],
  answers: [0, 1, 2],
  hints: ['Xét từng phát biểu.'],
  solution,
  ...rest,
});

/**
 * @param {Partial<import('./content-schema.js').NumberExercise>} rest
 * @returns {import('./content-schema.js').Exercise}
 */
const number = (rest) => ({
  type: 'number',
  prompt: 'Tính độ dài (làm tròn đến hàng phần trăm).',
  answer: 2.83,
  hints: ['Dùng định lí Pythagore.'],
  solution: '$2\\sqrt{2} \\approx 2{,}83$.',
  ...rest,
});

describe('optionsNamedByPlace', () => {
  it.each([
    'Ba phát biểu đầu đúng. Phát biểu còn lại sai.',
    'Phát biểu cuối sai.',
    'Khẳng định thứ hai sai.',
    'Hai việc làm cuối gây ô nhiễm.',
    'Chỉ ở phản ứng thứ ba, sắt đổi số oxi hoá.',
    'Hai đẳng thức cuối luôn đúng.',
    'Ở bảng thứ hai, tỉ số không đổi.',
    'Ba tỉ lệ thức đầu tiên đúng.',
    'Đúng: khẳng định 2 và 3.',
    'Phương án 1: nội tiếp.',
    'Các phương án còn lại lần lượt là hình thoi, hình thang.',
    'Lựa chọn thứ 2 đúng.',
    'Có khẳng định thứ bảy sai.',
    'Phương án A đúng.',
    'Đáp án B.',
    'Phát biểu (2) sai.',
    'Ý thứ hai sai.',
  ])('flags "%s"', (text) => {
    expect(optionsNamedByPlace(multi(text))).toEqual([text]);
    expect(optionsNamedByPlace(multi('Xem lại lí thuyết.', { hints: [text] }))).toEqual([text]);
  });

  it.each([
    'Sai: "kim loại chỉ tái chế được một lần". Ba phát biểu còn lại đúng.',
    'Hai vectơ chung điểm đầu, chất đầu là acid, bộ ba thứ hai là UAA.',
    'Nguyên tắc đầu tư: không bỏ hết tiền vào một chỗ.',
    'Việc cuối tuần là ôn tập; nội dung cuối chương ở trang sau.',
    'Câu đúng nói về hai chữ số cuối.',
    'Khẳng định 25 chia hết cho 5 là đúng.',
    'Chọn phương án Anh đề xuất vì đáp án đúng là hình vuông.',
    'Đọc gợi ý đầu tiên và gợi ý 2.',
    'Chú ý 2 điều kiện; đáp án $A$ nằm trên đường tròn.',
  ])('leaves "%s" alone', (text) => {
    expect(optionsNamedByPlace(multi(text))).toEqual([]);
  });

  it('lets a prompt number the equations it shows, but not the options', () => {
    const system = 'Thay vào hệ thấy phương trình thứ ba sai. Kết luận nào đúng?';
    expect(optionsNamedByPlace(multi('Hệ chưa giải xong.', { prompt: system }))).toEqual([]);
    const placed = 'Vì sao phương án cuối sai?';
    expect(optionsNamedByPlace(multi('Vì mẫu bằng 0.', { prompt: placed }))).toEqual([placed]);
  });

  it('only looks at exercises whose options are shuffled', () => {
    expect(optionsNamedByPlace(number({ solution: 'Cộng hai phương trình đầu.' }))).toEqual([]);
  });
});

describe('roundingUnit', () => {
  it.each(
    /** @type {[string, number | null][]} */ ([
      ['Làm tròn đến hàng phần mười.', 0.1],
      ['làm tròn đến hàng phần trăm', 0.01],
      ['làm tròn kết quả đến hàng phần nghìn', 0.001],
      ['làm tròn đến hàng phần mười nghìn', 0.0001],
      ['làm tròn đến hàng đơn vị', 1],
      ['Làm tròn đến hàng chục.', 10],
      ['Làm tròn đến hàng chục nghìn.', 10000],
      ['làm tròn đến hàng triệu', 1e6],
      ['làm tròn đến hàng chục triệu', 1e7],
      ['làm tròn đến hàng trăm triệu', 1e8],
      ['làm tròn đến chữ số hàng phần trăm', 0.01],
      ['làm tròn đến hai chữ số sau dấu phẩy', 0.01],
      ['làm tròn đến chữ số thứ ba sau dấu phẩy', 0.001],
      ['làm tròn đến hàng phần mười của độ', 0.1],
      ['làm tròn đến chữ số thập phân thứ ba', 0.001],
      ['làm tròn đến hai chữ số thập phân', 0.01],
      ['lấy 3 chữ số thập phân', 0.001],
      ['Tính diện tích hình tròn.', null],
      ['Tìm chữ số thứ hai của số đó.', null],
      ['Khách hàng trăm tuổi đến hàng quán.', null],
    ]),
  )('reads "%s"', (prompt, unit) => {
    const got = roundingUnit(prompt);
    if (unit === null) expect(got).toBeNull();
    else expect(got).toBeCloseTo(unit, 12);
  });
});

describe('looseRounding', () => {
  it('flags a tolerance over half a unit of the digit asked for', () => {
    expect(looseRounding(number({ tolerance: 0.01 }))).toHaveLength(1);
    expect(looseRounding(number({ tolerance: 0.006 }))).toHaveLength(1);
    const whole = { prompt: 'Tính quãng đường (làm tròn đến hàng đơn vị).', answer: 72 };
    expect(looseRounding(number({ ...whole, tolerance: 1 }))).toHaveLength(1);
    expect(looseRounding(number({ ...whole, tolerance: 0.5 }))).toEqual([]);
  });

  it('accepts half a unit, no tolerance, and prompts that ask for no digit', () => {
    expect(looseRounding(number({ tolerance: 0.005 }))).toEqual([]);
    expect(looseRounding(number({}))).toEqual([]);
    expect(looseRounding(number({ prompt: 'Đo góc trên hình.', tolerance: 2 }))).toEqual([]);
  });
});

describe('unnamedPi', () => {
  const circle = {
    prompt: 'Tính diện tích hình quạt (làm tròn đến hàng phần trăm).',
    answer: 37.7,
    tolerance: 0.005,
    solution: '$S = 12\\pi \\approx 37{,}70$.',
  };

  it('flags a prompt that leaves the value of π open when 3,14 gives another answer', () => {
    expect(unnamedPi(number(circle))).toHaveLength(1);
    const inHint = { hints: ['$S = 12\\pi$.'], solution: '$S \\approx 37{,}70$.' };
    expect(unnamedPi(number({ ...circle, ...inHint }))).toHaveLength(1);
  });

  it.each([
    'Tính diện tích (dùng phím $\\pi$ của máy tính cầm tay, làm tròn đến hàng phần trăm).',
    'Tính diện tích, lấy $\\pi \\approx 3{,}14$ (làm tròn đến hàng phần trăm).',
    'Tính diện tích, lấy π ≈ 3,14 (làm tròn đến hàng phần trăm).',
  ])('accepts "%s"', (prompt) => {
    expect(unnamedPi(number({ ...circle, prompt }))).toEqual([]);
  });

  it('accepts an exercise where 3,14 rounds to the same answer, or π stays exact', () => {
    const arc = { ...circle, answer: 6.28, solution: '$l = 2\\pi \\approx 6{,}28$.' };
    expect(unnamedPi(number(arc))).toEqual([]);
    const exact = { prompt: 'Tìm $k$ để $S = k\\pi$.', answer: 12, solution: '$S = 12\\pi$.' };
    expect(unnamedPi(number(exact))).toEqual([]);
  });
});
