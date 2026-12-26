import { PTIT, profiles, excluded } from './rules.js'
export { PTIT }
export const kinds = {
  regular: 'Tính GPA và CPA',
  pass: 'Đạt / không đạt (P)',
  transfer: 'Công nhận (M/R) · chỉ tính CPA',
  skip: 'Ngoài chương trình · bỏ qua',
}
export const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
export const fmt = (n, d = 2) => (n == null ? '—' : n.toFixed(d))
export const round = (x, d = 2) => Math.round((x + 1e-9) * 10 ** d) / 10 ** d
export const rank = (x) =>
  x == null
    ? 'Chưa có điểm'
    : x >= 3.6
      ? 'Xuất sắc'
      : x >= 3.2
        ? 'Giỏi'
        : x >= 2.5
          ? 'Khá'
          : x >= 2
            ? 'Trung bình'
            : x >= 1
              ? 'Yếu'
              : 'Kém'
export const sum = (list, fn) => list.reduce((a, c) => a + fn(c), 0)
export const yearLabel = (t) => t.year + ' – ' + (t.year + 1)
export const shortTerm = (t) =>
  (t.part === 3 ? 'Hè' : 'HK' + t.part) +
  ' · ' +
  String(t.year).slice(2) +
  '–' +
  String(t.year + 1).slice(2)
export const termLabel = (t) =>
  (t.part === 3 ? 'Kỳ hè' : 'Học kỳ ' + t.part) + ', ' + yearLabel(t)
export const ordered = (data) =>
  [...data.terms].sort((a, b) => a.year - b.year || a.part - b.part)
export const defaults = () => ({
  name: 'Sinh viên',
  school: 'PTIT',
  total: 145,
  goal: 3.6,
  policy: 'best',
  includeF: false,
  zeroFail: true,
  passMin: 5,
  scale: structuredClone(PTIT),
})
export function empty() {
  const d = new Date(),
    m = d.getMonth() + 1
  return {
    version: 1,
    settings: defaults(),
    terms: [
      {
        id: uid(),
        year: d.getFullYear() - (m < 8 ? 1 : 0),
        part: m >= 8 || m === 1 ? 1 : m < 6 ? 2 : 3,
      },
    ],
    courses: [],
  }
}
export const parts = () => [
  ['Chuyên cần', 10, null],
  ['Giữa kỳ', 20, null],
  ['Cuối kỳ', 70, null],
]
export const fresh = (term) => ({
  id: uid(),
  name: '',
  term,
  code: '',
  credits: 3,
  kind: 'regular',
  group: '',
  forceInclude: false,
  thesis: false,
  includeInTermGpa: true,
  mode: 'direct',
  score: null,
  parts: parts(),
  note: '',
})
export function demo() {
  const data = empty()
  data.settings.name = 'Minh Anh'
  data.terms = [1, 2, 1, 2, 1].map((part, i) => ({
    id: 't' + i,
    part,
    year: 2024 + Math.floor(i / 2),
  }))
  const names = [
    [
      'Giải tích 1',
      'Đại số',
      'Tin học cơ sở 1',
      'Tiếng Anh 1',
      'Vật lý 1',
      'Triết học Mác – Lênin',
    ],
    [
      'Giải tích 2',
      'Toán rời rạc 1',
      'Ngôn ngữ lập trình C++',
      'Tiếng Anh 2',
      'Vật lý 2',
      'Kinh tế chính trị',
    ],
    [
      'Xác suất thống kê',
      'Toán rời rạc 2',
      'Cấu trúc dữ liệu và giải thuật',
      'Kiến trúc máy tính',
      'Tiếng Anh 3',
      'Chủ nghĩa xã hội khoa học',
    ],
    [
      'Hệ điều hành',
      'Lập trình hướng đối tượng',
      'Cơ sở dữ liệu',
      'Kỹ thuật số',
      'Tiếng Anh 4',
      'Lịch sử Đảng',
    ],
    [
      'Mạng máy tính',
      'Lập trình Python',
      'Trí tuệ nhân tạo',
      'Công nghệ phần mềm',
      'An toàn thông tin',
      'Tư tưởng Hồ Chí Minh',
    ],
  ]
  const grades = [
    [7.2, 6.8, 8, 7.3, 5.9, 7.6],
    [8.6, 7.4, 9.1, 8.3, 6.7, 8],
    [6.9, 7.4, 8.6, 7.8, 8.4, 6.3],
    [8.2, 9.3, 8.8, 7.2, 8.3, 7.6],
    [8.7, 9.2, 8.4, 7.8, 9, 8.2],
  ]
  data.courses = names.flatMap((list, i) =>
    list.map((name, j) => ({
      ...fresh('t' + i),
      name,
      credits: j === 5 ? 2 : 3,
      code: ['INT', 'BAS', 'INT', 'INT', 'INT', 'BAS'][j] + (1301 + i * 10 + j),
      score: grades[i][j],
    })),
  )
  return data
}
export function grade(c, s) {
  const component = c.mode === 'parts'
  if (component ? c.parts.some((p) => p[2] == null) : c.score == null)
    return { ...c, ten: null, four: null, letter: '—', passed: null }
  const ten = round(
    component ? sum(c.parts, (p) => p[1] * p[2]) / 100 : c.score,
    1,
  )
  const hust = s.profile === 'hust' && c.kind === 'regular'
  const blocked =
    (component &&
      c.parts.some(
        (p) =>
          (s.zeroFail && p[2] === 0) || (hust && p[2] < (c.thesis ? 5 : 3)),
      )) ||
    (hust && c.thesis && ten < 5.5)
  const [letter, , four] = blocked
    ? ['F', 0, 0]
    : s.scale.find((r) => ten >= r[1])
  const passOnly = c.kind === 'pass'
  const passed = !blocked && (passOnly ? ten >= s.passMin : letter !== 'F')
  return {
    ...c,
    ten,
    blocked,
    passed,
    letter: passOnly ? (passed ? 'P' : 'F') : letter,
    four: passOnly ? null : four,
  }
}
export function summary(rows, s, cumulative = false) {
  let used = rows.filter(
    (c) =>
      !c.excluded &&
      c.kind !== 'skip' &&
      c.passed != null &&
      (cumulative || c.kind !== 'transfer'),
  )
  if (cumulative) {
    const map = new Map()
    for (const c of used) {
      const old = map.get(c.code)
      if (
        !old ||
        s.policy === 'latest' ||
        Number(c.passed) > Number(old.passed) ||
        (old.passed === c.passed && c.ten >= old.ten)
      )
        map.set(c.code, c)
    }
    used = [...map.values()]
  }
  const counted = used.filter(
    (c) =>
      c.four != null &&
      (cumulative || c.includeInTermGpa !== false) &&
      (!cumulative || s.includeF || c.passed),
  )
  const credits = sum(counted, (c) => c.credits)
  const points = round(
    sum(counted, (c) => c.credits * c.four),
    4,
  )
  const average = (key) =>
    credits ? round(sum(counted, (c) => c.credits * c[key]) / credits) : null
  const passed = used.filter((c) => c.passed),
    failed = used.filter((c) => !c.passed)
  return {
    credits,
    points,
    four: average('four'),
    ten: average('ten'),
    earned: sum(passed, (c) => c.credits),
    passed: passed.length,
    failed: failed.length,
    counted,
    used,
  }
}
export function report(data) {
  const terms = ordered(data),
    s = data.settings
  const rows = terms.flatMap((t) =>
    data.courses
      .filter((c) => c.term === t.id)
      .map((c) => ({ ...grade(c, s), excluded: excluded(c, s) })),
  )
  const all = []
  const history = terms.map((t) => {
    const items = rows.filter((c) => c.term === t.id)
    all.push(...items)
    return { ...t, items, gpa: summary(items, s), cpa: summary(all, s, true) }
  })
  return { history, rows, total: summary(rows, s, true) }
}
export function requiredExam(course, s, letter) {
  const list = structuredClone(course.parts)
  if (list.slice(0, -1).some((p) => p[2] == null)) return null
  for (let i = 0; i <= 100; i++) {
    list.at(-1)[2] = i / 10
    const g = grade({ ...course, mode: 'parts', parts: list }, s)
    if (
      g.passed &&
      s.scale.findIndex((r) => r[0] === g.letter) <=
        s.scale.findIndex((r) => r[0] === letter)
    )
      return i / 10
  }
  return Infinity
}
export function forecast(stats, goal, n) {
  const need = (goal * (stats.credits + n) - stats.points) / n
  return {
    need: Math.max(0, Math.ceil(need * 100 - 1e-7) / 100),
    max: round((stats.points + 4 * n) / (stats.credits + n)),
  }
}
const num = (x, min, max) => Number.isFinite(x) && x >= min && x <= max
const int = (x, min, max) => Number.isInteger(x) && num(x, min, max)
const str = (v, max, blank = false) =>
  typeof v === 'string' && (blank || v.trim().length > 0) && v.length <= max
const score = (v) => v === null || num(v, 0, 10)
export function validParts(p) {
  return (
    Array.isArray(p) &&
    p.length >= 2 &&
    p.length <= 10 &&
    p.every(
      (r) =>
        Array.isArray(r) && str(r[0], 40) && int(r[1], 1, 100) && score(r[2]),
    ) &&
    sum(p, (r) => r[1]) === 100
  )
}
export function validate(d) {
  const check = (
    b,
    msg = 'Dữ liệu không hợp lệ. Hãy kiểm tra tệp sao lưu.',
  ) => {
    if (!b) throw Error(msg)
  }
  check(
    d?.version === 1 &&
      d.settings &&
      Array.isArray(d.terms) &&
      Array.isArray(d.courses),
  )
  const s = d.settings
  check(
    (!s.profile ||
      (typeof s.profile === 'string' && Object.hasOwn(profiles, s.profile))) &&
      (s.studyYear == null || int(s.studyYear, 0, 4)) &&
      (s.cohort == null || str(s.cohort, 30, true)) &&
      (s.retakeLimit == null || num(s.retakeLimit, 0, 100)) &&
      (s.autoExclude == null || typeof s.autoExclude === 'boolean') &&
      str(s.name, 60) &&
      str(s.school, 80, true) &&
      int(s.total, 1, 1000) &&
      num(s.goal, 0, 4) &&
      ['best', 'latest'].includes(s.policy) &&
      typeof s.zeroFail === 'boolean' &&
      typeof s.includeF === 'boolean' &&
      num(s.passMin, 0, 10),
    'Kiểm tra lại thông tin cá nhân, tín chỉ và mục tiêu.',
  )
  check(
    Array.isArray(s.scale) &&
      Object.values(profiles).some(
        (p) =>
          (p.rules.scale || PTIT).map((r) => r[0]).join('/') ===
          s.scale.map((r) => r?.[0]).join('/'),
      ) &&
      s.scale.every(
        (r, i, a) =>
          Array.isArray(r) &&
          typeof r[0] === 'string' &&
          !r[0].includes('/') &&
          num(r[1], 0, 10) &&
          num(r[2], 0, 4) &&
          (!i || (r[1] < a[i - 1][1] && r[2] <= a[i - 1][2])) &&
          (i !== s.scale.length - 1 || (!r[1] && !r[2])),
      ),
    'Ngưỡng hệ 10 phải giảm dần từ A+ đến F. Điểm hệ 4 không được tăng.',
  )
  check(
    d.terms.length > 0 && d.terms.length <= 120 && d.courses.length <= 2000,
    'Cần từ 1 đến 120 học kỳ và tối đa 2.000 học phần.',
  )
  const ids = new Set(),
    dates = new Set(),
    codes = new Map()
  for (const t of d.terms) {
    check(
      str(t.id, 64) &&
        !ids.has(t.id) &&
        int(t.year, 1990, 2200) &&
        int(t.part, 1, 3),
    )
    check(!dates.has(t.year * 10 + t.part), 'Học kỳ này đã tồn tại.')
    ids.add(t.id)
    dates.add(t.year * 10 + t.part)
  }
  const terms = new Set(ids),
    pairs = new Set()
  for (const c of d.courses) {
    check(
      (c.group == null ||
        ['', 'major', 'general', 'basic'].includes(c.group)) &&
        [c.forceInclude, c.thesis, c.includeInTermGpa].every(
          (v) => v == null || typeof v === 'boolean',
        ) &&
        str(c.id, 64) &&
        !ids.has(c.id) &&
        terms.has(c.term) &&
        str(c.name, 120) &&
        str(c.code, 30) &&
        c.code === c.code.trim().toUpperCase() &&
        str(c.note, 500, true) &&
        int(c.credits, 1, 40) &&
        typeof c.kind === 'string' &&
        Object.hasOwn(kinds, c.kind) &&
        ['direct', 'parts'].includes(c.mode) &&
        score(c.score),
      'Kiểm tra tên, mã môn, số tín chỉ và điểm.',
    )
    check(
      validParts(c.parts),
      'Mỗi thành phần cần có tên, trọng số dương và tổng trọng số phải bằng 100%.',
    )
    const key = JSON.stringify([c.term, c.code])
    check(!pairs.has(key), 'Mã môn đã tồn tại trong học kỳ này.')
    const spec = [c.credits, c.kind === 'transfer' ? 'regular' : c.kind].join(
      '/',
    )
    check(
      !codes.has(c.code) || codes.get(c.code) === spec,
      'Các lần học cùng mã cần có cùng số tín chỉ và cách tính điểm.',
    )
    ids.add(c.id)
    pairs.add(key)
    codes.set(c.code, spec)
  }
  check(JSON.stringify(d).length < 800000, 'Dung lượng vượt giới hạn lưu trữ.')
  return d
}
