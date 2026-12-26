export const PTIT = [
  ['A+', 9, 4],
  ['A', 8.5, 3.7],
  ['B+', 8, 3.5],
  ['B', 7, 3],
  ['C+', 6.5, 2.5],
  ['C', 5.5, 2],
  ['D+', 5, 1.5],
  ['D', 4, 1],
  ['F', 0, 0],
]
const standard = {
  scale: PTIT,
  policy: 'best',
  includeF: false,
  zeroFail: false,
  passMin: 5,
  autoExclude: true,
  retakeLimit: null,
}
export const profiles = {
  ptit: {
    label: 'PTIT · QĐ 838 (2021)',
    url: 'https://daotao.ptit.edu.vn/wp-content/uploads/sites/3/2026/05/2021.-QD-838-Quy-dinh-DT-DH-theo-tin-chi.pdf',
    rules: { zeroFail: true, retakeLimit: 5 },
    note: 'Điểm thành phần bằng 0 bị tính F. Theo dõi tín chỉ phải học lại sau F.',
  },
  hust: {
    label: 'HUST · Quy chế 2021',
    url: 'https://ctt.hust.edu.vn/Upload/Nguyen%20Quoc%20Dat/files/DTDH_QDQC/Hoctap/QCDT-2021-upload.pdf',
    rules: {
      scale: [['A+', 9.5, 4], ['A', 8.5, 4], ...PTIT.slice(2)],
      includeF: true,
      retakeLimit: 5,
    },
    note: 'Nhập điểm quá trình và cuối kỳ ở hai dòng. Học phần thường yêu cầu mỗi điểm từ 3, đồ án tốt nghiệp từ 5. A và A+ cùng bằng 4.',
  },
  uet: {
    label: 'UET · Sổ tay 2019',
    url: 'https://uet.vnu.edu.vn/wp-content/uploads/2019/08/So-tay-hoc-vu-2019-%C4%91%C3%A3-chuy%E1%BB%83n-%C4%91%E1%BB%95i.pdf',
    rules: { policy: 'latest' },
    note: 'Mẫu lịch sử, học cải thiện lấy lần gần nhất. Kiểm tra quy định khóa của bạn.',
  },
  neu: {
    label: 'NEU · POHE Quản trị lữ hành',
    url: 'https://aep.neu.edu.vn/wp-content/uploads/2022/07/QUAN-TRI-DICH-VU-DU-LICH-VA-LU-HANH-CHUONG-TRINH-POHE-QUAN-TRI-LU-HANH.pdf',
    rules: {
      scale: [
        PTIT[0],
        ['A', 8.5, 4],
        ...PTIT.slice(2, 7),
        ['D', 4.5, 1],
        PTIT[8],
      ],
    },
    note: 'Thang điểm của chương trình POHE được dẫn nguồn. D từ 4,5. Kiểm tra cách tính học lại và điểm F.',
  },
  ftu: {
    label: 'FTU · Từ K60 (2021)',
    url: 'https://qldt.ftu.edu.vn/quy-che-dao-tao-trinh-do-dai-hoc-cua-truong-dai-hoc-ngoai-thuong-ap-dung-tu-k-60/6/',
    rules: {
      scale: [
        ['A', 8.5, 4],
        ['B', 7, 3],
        ['C', 5.5, 2],
        ['D', 4, 1],
        ['F', 0, 0],
      ],
    },
    note: 'Dùng thang A, B, C, D, F. CPA lấy điểm cao nhất của môn đạt.',
  },
  fpt: {
    label: 'FPT · Quy đổi tham khảo',
    url: 'https://daihoc.fpt.edu.vn/hoat-dong-nha-truong/tin-tuc-chung/quy-che-dao-tao-dai-hoc-chinh-quy/',
    rules: {
      scale: [
        ['A+', 9, 4],
        ['A', 8.5, 3.75],
        ['A-', 8, 3.5],
        ['B+', 7.5, 3.25],
        ['B', 7, 3],
        ['B-', 6.5, 2.75],
        ['C+', 6, 2.5],
        ['C', 5.5, 2.25],
        ['C-', 5, 2],
        ['F', 0, 0],
      ],
    },
    note: 'Hệ 10 là chính thức. Hệ 4, mục tiêu và danh hiệu chỉ tham khảo. Dùng điểm tổng kết đã xét điều kiện môn.',
  },
}
export function applyProfile(s, id) {
  if (!id) return { ...s, profile: '' }
  return {
    ...s,
    ...structuredClone({ ...standard, ...profiles[id].rules }),
    school: id.toUpperCase(),
    profile: id,
  }
}
export function excluded(c, s) {
  if (!s.autoExclude || c.forceInclude || c.kind !== 'regular') return false
  const name = c.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
    .replace(/[^a-z0-9]/g, '')
  return (
    /^(gdqp(an)?|gdtc|giaoducquocphong(va)?(anninh)?|giaoducthechat|thechat)(hocphan|phan)?([0-9]+|[ivx]+)?$/.test(
      name,
    ) ||
    (s.profile === 'ptit' && /^kynangmem\d*$/.test(name)) ||
    (s.profile === 'fpt' && /^(ojt|tienganhchuanbi\d*)$/.test(name))
  )
}
export function retakes(rows, s) {
  const failed = new Set(),
    repeated = new Map()
  for (const c of rows) {
    if (c.kind !== 'regular' || c.excluded) continue
    if (failed.has(c.code)) repeated.set(c.code, c.credits)
    if (c.letter === 'F') failed.add(c.code)
  }
  const credits = [...repeated.values()].reduce((a, b) => a + b, 0)
  return {
    credits,
    codes: [...repeated.keys()],
    over: !!s.retakeLimit && credits * 100 > s.retakeLimit * s.total,
  }
}
export function achievements(history) {
  const finished = history.filter(
    (t) =>
      t.items.some((c) => !c.excluded && c.kind === 'regular') &&
      t.items.every(
        (c) =>
          c.excluded ||
          ['skip', 'transfer'].includes(c.kind) ||
          c.passed !== null,
      ),
  )
  const scored = (t) => t.gpa.four != null
  const list = finished.filter(scored)
  const consecutive = (n, fn) =>
    list.find(
      (t, i) =>
        i >= n - 1 &&
        history.indexOf(t) - history.indexOf(list[i - n + 1]) === n - 1 &&
        fn(list.slice(i - n + 1, i + 1).map((x) => x.gpa.four)),
    )
  const group = (t, key) => t.gpa.counted.filter((c) => c.group === key)
  const strong = (t, k) => {
    const a = group(t, k)
    return (
      a.length >= 2 &&
      a.reduce((v, c) => v + c.four * c.credits, 0) >=
        3.6 * a.reduce((v, c) => v + c.credits, 0) - 1e-8
    )
  }
  return [
    ['Học bá', 'GPA từ 3,60', list.find((t) => t.gpa.four >= 3.6)],
    [
      'Perfect Semester',
      'Tất cả môn tính GPA đều đạt 4,00',
      list.find((t) => t.gpa.counted.every((c) => c.four === 4)),
    ],
    [
      'Cú lội ngược dòng',
      'GPA tăng từ 0,50 so với kỳ trước',
      consecutive(2, ([a, b]) => Math.round((b - a) * 100) >= 50),
    ],
    [
      'Chiến thần sinh tồn',
      'Qua tất cả môn xét kết quả trong kỳ',
      finished.find((t) => t.gpa.failed === 0),
    ],
    [
      'Sát nút',
      'CPA cuối kỳ bằng 3,19 hoặc 3,59',
      finished.find((t) => [3.19, 3.59].includes(t.cpa.four)),
    ],
    [
      'Trùm chuyên ngành',
      'Từ 2 môn chuyên ngành tính GPA, trung bình nhóm từ 3,60',
      list.find((t) => strong(t, 'major')),
    ],
    [
      'Kẻ hủy diệt đại cương',
      'Từ 2 môn đại cương tính GPA, trung bình nhóm từ 3,60',
      list.find((t) => strong(t, 'general')),
    ],
    [
      'Phong độ đỉnh cao',
      'GPA tăng qua 3 kỳ liên tiếp',
      consecutive(3, ([a, b, c]) => a < b && b < c),
    ],
    [
      'Máy cày tín chỉ',
      'Đạt từ 24 tín chỉ trong kỳ',
      finished.find((t) => t.gpa.earned >= 24),
    ],
    [
      'Bậc thầy ổn định',
      '4 kỳ liên tiếp có GPA từ 3,20',
      consecutive(4, (a) => a.every((v) => v >= 3.2)),
    ],
    [
      'Thoát hiểm',
      'Qua môn tính GPA với đúng 4,0 hệ 10',
      list.find((t) => t.gpa.counted.some((c) => c.passed && c.ten === 4)),
    ],
  ]
}

// These checks use the recorded courses, not decisions about probation or graduation.
export function academicAlerts(history, t, s) {
  if (s.profile !== 'ptit' || t.part === 3) return []
  const alerts = []
  const credits = (rows) => rows.reduce((n, c) => n + c.credits, 0)
  const unpaid = credits(t.cpa.used.filter((c) => !c.passed))
  if (unpaid > 24)
    alerts.push('Còn ' + unpaid + ' tín chỉ chưa đạt, vượt mốc 24.')
  const courses = t.items.filter(
    (c) => !c.excluded && ['regular', 'pass'].includes(c.kind),
  )
  if (credits(courses.filter((c) => c.passed === false)) * 2 > credits(courses))
    alerts.push('Số tín chỉ không đạt vượt 50% số đã đăng ký trong kỳ.')
  if (courses.some((c) => c.passed === null)) return alerts
  const minGpa = t === history[0] ? 0.8 : 1
  if (t.gpa.four != null && t.gpa.four < minGpa)
    alerts.push('GPA dưới ' + minGpa.toFixed(2) + ' theo thứ tự kỳ đã nhập.')
  const minCpa = [0, 1.2, 1.4, 1.6, 1.8][s.studyYear]
  if (
    t === history.at(-1) &&
    minCpa &&
    t.cpa.four != null &&
    t.cpa.four < minCpa
  )
    alerts.push('CPA dưới ' + minCpa.toFixed(2) + ' theo trình độ năm đã chọn.')
  return alerts
}
