// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
import { describe, expect, it } from 'vitest';
import { choiceOrder } from './practice-state.js';
import { exerciseSpeech, htmlSpeech, spokenMath } from './speech-text.js';

describe('spokenMath', () => {
  it('reads times and division signs as words', () => {
    expect(spokenMath('6 × 3 = 18')).toBe('6 nhân 3 = 18');
    expect(spokenMath('18 : 3 = 6')).toBe('18 chia 3 = 6');
    expect(spokenMath('12 ÷ 4')).toBe('12 chia 4');
  });

  it('keeps a colon that is not a division', () => {
    expect(spokenMath('Ghi nhớ: 2 + 3 = 5')).toBe('Ghi nhớ: 2 + 3 = 5');
  });

  it('reads a grouped number whole', () => {
    expect(spokenMath('1\u202f000 g và 12 345 678')).toBe('1000 g và 12345678');
    expect(spokenMath('Có 3 000 đồng')).toBe('Có 3000 đồng');
  });

  it('reads centimetres and square centimetres as words', () => {
    expect(spokenMath('Cạnh 5 cm, diện tích 25 cm².')).toBe(
      'Cạnh 5 xăng-ti-mét, diện tích 25 xăng-ti-mét vuông.',
    );
    expect(spokenMath('8cm^2 và acm')).toBe('8xăng-ti-mét vuông và acm');
  });

  it('rests between list items instead of joining their numbers', () => {
    expect(spokenMath('Số bị chia là 10.\u206420 chia 2 = 10.\u2064')).toBe(
      'Số bị chia là 10. 20 chia 2 = 10.',
    );
    expect(spokenMath('bảng nhân 2\u2064Tính nhẩm: \u20643 + 4')).toBe(
      'bảng nhân 2. Tính nhẩm: 3 + 4',
    );
  });

  it('tidies the separators added between table cells', () => {
    expect(spokenMath('Đơn vị\u2063Dụng cụ\u2063\u2064 2,5 kg\u2063Cân\u2063\u2064')).toBe(
      'Đơn vị, Dụng cụ. 2,5 kg, Cân',
    );
  });
});

describe('spokenMath with dots', () => {
  it.each([
    ['Chọn dấu đúng: 7 ... 4', 'Chọn dấu đúng: 7 chỗ trống 4'],
    ['Em chọn dấu đúng: 790 ... 709.', 'Em chọn dấu đúng: 790 chỗ trống 709.'],
    ['68 − ... = 25', '68 − chỗ trống = 25'],
    ['3,8 + 4,57 = 4,57 + ...', '3,8 + 4,57 = 4,57 + chỗ trống'],
    ['Đi được ... . Hỏi tiếp', 'Đi được chỗ trống. Hỏi tiếp'],
    ['Việt: ... bông hoa?', 'Việt: chỗ trống bông hoa?'],
    ['rộng khoảng 60 … Đơn vị nào?', 'rộng khoảng 60 chỗ trống Đơn vị nào?'],
    ['18 : ... = 3', '18 chia chỗ trống = 3'],
    ['… cm, … cm', 'chỗ trống xăng-ti-mét, chỗ trống xăng-ti-mét'],
    ['60 − 9 > 5□', '60 − 9 > 5 ô trống'],
  ])('reads the blank in "%s"', (text, spoken) => {
    expect(spokenMath(text)).toBe(spoken);
  });

  it.each([
    ['Em đếm thêm 3: 3, 6, 9, ...', 'Em đếm thêm 3: 3, 6, 9'],
    ['30, 35, ... Số tiếp theo là số nào?', '30, 35. Số tiếp theo là số nào?'],
    ['một, hai, ..., tám, chín', 'một, hai, tám, chín'],
    ['là 2, 4, 6, ... đến 20', 'là 2, 4, 6, đến 20'],
    ['6, 12, ....', '6, 12'],
    ['0; 1; 2; …; 9', '0; 1; 2, 9'],
    ['100 : 7,5 = 13,33… (giây)', '100 chia 7,5 = 13,33, (giây)'],
    ['chục, trăm, nghìn...', 'chục, trăm, nghìn'],
  ])('only pauses where "%s" goes on', (text, spoken) => {
    expect(spokenMath(text)).toBe(spoken);
  });
});

describe('exerciseSpeech', () => {
  const rest = { hints: ['…'], solution: '…' };

  it('reads the options of a choice exercise in the order shown', () => {
    /** @type {import('./content-schema.js').ChoiceExercise} */
    const exercise = {
      type: 'choice',
      prompt: '14 : 2 = ?',
      options: ['6', '7', '12', '16'],
      answer: 1,
      ...rest,
    };
    const order = choiceOrder(exercise);
    const shown = order.map((i) => `${exercise.options[i]}.`).join(' ');
    expect(exerciseSpeech(exercise, order)).toBe(`14 chia 2 = ? ${shown}`);
    expect(exerciseSpeech(exercise, [3, 0, 2, 1])).toBe('14 chia 2 = ? 16. 6. 12. 7.');
  });

  it('names a sign that is the whole option', () => {
    expect(
      exerciseSpeech(
        {
          type: 'choice',
          prompt: 'Chọn dấu đúng: 7 ... 4',
          options: ['&gt;', '&lt;', '='],
          answer: 0,
          ...rest,
        },
        [2, 0, 1],
      ),
    ).toBe('Chọn dấu đúng: 7 chỗ trống 4. bằng. lớn hơn. bé hơn.');
  });

  it('tells an endless list from the same list that stops', () => {
    expect(
      exerciseSpeech(
        {
          type: 'choice',
          prompt: 'Đâu là dãy số tự nhiên?',
          options: ['0; 1; 2; ...', '0; 1; 2'],
          answer: 0,
          ...rest,
        },
        [0, 1],
      ),
    ).toBe('Đâu là dãy số tự nhiên? 0; 1; 2, vân vân. 0; 1; 2.');
  });

  it('speaks the text of a formula and not its drawing', () => {
    const half =
      '<span class="tex"><span class="sr-only">1/2</span><span aria-hidden="true"><b>1</b><b>2</b></span></span>';
    expect(
      exerciseSpeech(
        {
          type: 'multi',
          prompt: `Số nào bằng ${half}?`,
          options: [half, 'Một nửa.'],
          answers: [0, 1],
          ...rest,
        },
        [1, 0],
      ),
    ).toBe('Số nào bằng 1/2? Một nửa. 1/2.');
  });

  it('reads the items of an order exercise as arranged now', () => {
    expect(
      exerciseSpeech(
        {
          type: 'order',
          prompt: 'Em xếp từ bé đến lớn.',
          items: ['6 : 2', '10 : 2', '2 : 2'],
          answer: [2, 0, 1],
          ...rest,
        },
        [1, 0, 2],
      ),
    ).toBe('Em xếp từ bé đến lớn. 10 chia 2. 6 chia 2. 2 chia 2.');
  });

  it('reads both columns of a match exercise, the right one as shown', () => {
    expect(
      exerciseSpeech(
        {
          type: 'match',
          prompt: 'Em nối.',
          left: ['2 × 3', '2 × 5'],
          right: ['6', '10', '8'],
          pairs: [
            [0, 0],
            [1, 1],
          ],
          ...rest,
        },
        [1, 2, 0],
      ),
    ).toBe('Em nối. Bên trái: 2 nhân 3. 2 nhân 5. Bên phải: 10. 8. 6.');
  });

  it('never gives away how many pictures there are to count', () => {
    const spoken = exerciseSpeech({
      type: 'count',
      prompt: 'Em đếm số quả cam trong hình để chia đều cho 2 bạn.',
      picture: 'orange',
      answer: 8,
      choices: [6, 7, 8, 9, 10],
      ...rest,
    });
    expect(spoken).toBe('Em đếm số quả cam trong hình để chia đều cho 2 bạn.');
    expect(spoken).not.toContain('8');
  });

  it('reads only the question when the answer is typed', () => {
    expect(
      exerciseSpeech({ type: 'number', prompt: '18 : 2 = ?', answer: 9, unit: 'cm', ...rest }),
    ).toBe('18 chia 2 = ?');
  });
});

describe('htmlSpeech', () => {
  it('reads a rendered hint', () => {
    expect(htmlSpeech('Số 5□ &lt; 6 × 9, em đếm 5, 10, ...')).toBe(
      'Số 5 ô trống < 6 nhân 9, em đếm 5, 10',
    );
  });
});
