export { strands } from './strands.vi.js';

export const site = {
  title: 'mtschool',
  repo: 'https://github.com/bymiti/mtschool',
  tagline: 'Học tương tác cho học sinh lớp 1-12',
  description:
    'mtschool giúp học sinh lớp 1-12 học Toán, Khoa học tự nhiên, Vật lí, Hoá học, Sinh học và Tin học theo sách Kết nối tri thức với cuộc sống qua tương tác: kéo, thử nghiệm và minh hoạ trực quan.',
};

/** Hub pages: the home page, one page per class and one page per subject. */
export const home = {
  gradesTitle: 'Chọn lớp',
  subjectsTitle: 'Môn học',
  strandsTitle: 'Học theo mạch kiến thức',
  /** @param {number} chapters @param {number} lessons */
  gradeSummary: (chapters, lessons) => `${chapters} chương · ${lessons} bài`,
  /** The grades a subject covers. @param {number} from @param {number} to */
  gradeRange: (from, to) => `Lớp ${from}-${to}`,
};

/** The page of one class, `/lop-N/`. `grade` is the grade's label, "Lớp N". */
export const classPage = {
  /** @param {string} grade */
  title: (grade) => `Các môn học ${grade.toLowerCase()}`,
  /** @param {string} grade @param {string[]} subjects */
  description: (grade, subjects) =>
    `Bài học tương tác ${grade.toLowerCase()} theo sách Kết nối tri thức với cuộc sống: ${subjects.join(', ')}.`,
};

/** The page of one subject, `/<mon>/`, and the hubs under it. */
export const subjectPage = {
  /** @param {string} subject @param {number} from @param {number} to */
  title: (subject, from, to) => `${subject} lớp ${from}-${to}`,
  /** @param {string} subject @param {number} from @param {number} to */
  description: (subject, from, to) =>
    `Bài học ${subject} tương tác cho học sinh lớp ${from}-${to} theo sách Kết nối tri thức với cuộc sống.`,
  /** One grade of the subject. @param {string} subject @param {string} grade "Lớp N" */
  gradeTitle: (subject, grade) => `${subject} ${grade.toLowerCase()}`,
};

/** The algorithm lessons under `/tin-hoc/chuyen-sau/`, as the textbook pages name them. */
export const extension = {
  title: 'Chuyên sâu: thuật toán',
  blurb: 'Cấu trúc dữ liệu và thuật toán, chạy từng bước trên đầu vào em chọn.',
};

/** School levels on the home page, each with its grade range. */
export const levels = [
  { title: 'Tiểu học', from: 1, to: 5 },
  { title: 'Trung học cơ sở', from: 6, to: 9 },
  { title: 'Trung học phổ thông', from: 10, to: 12 },
];

/** @type {Record<string, string>} */
export const grades = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => [`lop-${i + 1}`, `Lớp ${i + 1}`]),
);

/** @type {Record<import('#lib/curriculum/index.js').LessonKind, string>} */
export const kinds = {
  theory: 'Lý thuyết',
  practice: 'Luyện tập',
  review: 'Ôn tập',
  activity: 'Hoạt động',
  'chuyen-de': 'Chuyên đề',
};
