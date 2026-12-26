import test from 'node:test'
import assert from 'node:assert/strict'
import {
  PTIT,
  defaults,
  fresh,
  grade,
  requiredExam,
  forecast,
  validate,
  summary,
  rank,
  report,
  demo,
  empty,
} from '../src/core.js'
const s = defaults()
const row = (code, score, credits = 3, kind = 'regular') =>
  grade({ ...fresh('1'), name: code, code, score, credits, kind }, s)
test('9 ngưỡng PTIT và làm tròn điểm', () => {
  for (const [l, min, v] of PTIT) {
    const g = row('A', min)
    assert.equal(g.letter, l)
    assert.equal(g.four, v)
  }
  assert.equal(row('1', 8.45).letter, 'A')
  assert.equal(row('1', 8.44).letter, 'B+')
  assert.equal(row('1', 10).letter, 'A+')
})
const weighted = {
  ...fresh('1'),
  mode: 'parts',
  parts: [
    ['CC', 10, 9],
    ['GK', 20, 8],
    ['CK', 70, 7.3],
  ],
}
test('Trọng số 10 / 20 / 70, điểm thiếu và 0', () => {
  const g = grade(weighted, s)
  assert.deepEqual([g.ten, g.four, g.letter], [7.6, 3, 'B'])
  const zero = {
    ...weighted,
    parts: [
      ['CC', 10, 0],
      ['CK', 90, 10],
    ],
  }
  assert.equal(grade(zero, s).letter, 'F')
  assert.equal(grade(zero, { ...s, zeroFail: false }).letter, 'A+')
  assert.equal(row('1', null).passed, null)
  assert.equal(row('1', 0).passed, false)
})
test('Điểm cuối kỳ tối thiểu có tính làm tròn', () => {
  assert.equal(requiredExam(weighted, s, 'A'), 8.5)
  assert.equal(
    requiredExam(
      {
        ...weighted,
        parts: [
          ['A', 50, 2],
          ['B', 50, null],
        ],
      },
      s,
      'A',
    ),
    Infinity,
  )
  assert.equal(requiredExam(fresh('1'), s, 'B'), null)
})
test('Trung bình có trọng số, điểm F và môn chờ', () => {
  const rows = [row('A', 9), row('B', 7, 2), row('C', 1, 1), row('D', null)]
  assert.equal(summary(rows, s).four, 3)
  assert.equal(summary(rows, s, true).four, 3.6)
  assert.equal(summary(rows, { ...s, includeF: true }, true).four, 3)
  assert.equal(summary(rows, s, true).earned, 5)
  assert.equal(summary([], s).four, null)
  assert.equal(summary([row('F', 0)], s).four, 0)
})
test('Học lại không tính trùng tín chỉ, lấy cao nhất hoặc gần nhất', () => {
  const rows = [row('A', 9), row('A', 8), row('A', null)]
  assert.equal(summary(rows, s, true).four, 4)
  assert.equal(summary(rows, s, true).earned, 3)
  assert.equal(summary(rows, { ...s, policy: 'latest' }, true).four, 3.5)
})
test('Môn P, công nhận và ngoài chương trình', () => {
  const rows = [
    row('P', 5, 2, 'pass'),
    row('P2', 4.9, 2, 'pass'),
    row('TC', 8, 2, 'transfer'),
    row('GD', 10, 5, 'skip'),
  ]
  const a = summary(rows, s),
    b = summary(rows, s, true)
  assert.deepEqual([a.earned, a.four, a.failed], [2, null, 1])
  assert.deepEqual([b.earned, b.four, b.credits], [4, 3.5, 2])
})
test('Sắp xếp kỳ theo năm và cập nhật CPA', () => {
  const d = demo()
  d.terms.reverse()
  const r = report(validate(d))
  assert.equal(r.history.at(-1).gpa.four, 3.62)
  assert.equal(r.total.four, 3.26)
  assert.equal(r.total.earned, 85)
  assert.equal(report(empty()).total.four, null)
})
test('Kiểm tra bản sao, tín chỉ, trùng mã, trọng số, năm học', () => {
  const d = demo()
  assert.throws(
    () =>
      validate({
        ...d,
        courses: [...d.courses, { ...d.courses[0], id: 'new' }],
      }),
    /Mã môn/,
  )
  for (const patch of [
    { credits: -1 },
    { score: 11 },
    {
      parts: [
        ['A', 20, 3],
        ['B', 70, 9],
      ],
    },
    { term: 'unknown' },
  ]) {
    assert.throws(() =>
      validate({ ...d, courses: [{ ...d.courses[0], ...patch }] }),
    )
  }
  assert.throws(() => validate({ ...d, terms: [] }))
  assert.throws(() => validate({}))
})
test('Dự báo CPA và xếp loại', () => {
  const a = summary([row('A', 7, 3)], s, true)
  assert.deepEqual(forecast(a, 3.5, 3), { need: 4, max: 3.5 })
  assert.equal(rank(3.6), 'Xuất sắc')
  assert.equal(rank(3.2), 'Giỏi')
  assert.equal(rank(1.99), 'Yếu')
})

import {
  achievements,
  applyProfile,
  retakes,
  profiles,
  academicAlerts,
} from '../src/rules.js'
test('Mẫu trường, ngưỡng và thang 4 có hai số lẻ', () => {
  for (const id of Object.keys(profiles)) {
    const d = demo()
    d.settings = applyProfile(d.settings, id)
    validate(JSON.parse(JSON.stringify(d)))
    assert.equal(report(d).history.length, 5)
  }
  const convert = (id, n) =>
    grade({ ...fresh('x'), score: n }, applyProfile(s, id))
  assert.equal(convert('ftu', 8.1).letter, 'B')
  assert.equal(convert('neu', 4.4).letter, 'F')
  assert.equal(convert('hust', 9.1).letter, 'A')
  assert.equal(convert('fpt', 8.7).four, 3.75)
  assert.equal(convert('uet', 8.7).four, 3.7)
})
test('Tự loại, ghi đè, danh hiệu khi chờ điểm', () => {
  const d = empty()
  const add = (name, score) =>
    d.courses.push({
      ...fresh(d.terms[0].id),
      name,
      code: name.toUpperCase(),
      score,
      group: 'major',
    })
  add('GDTC 1', 4)
  add('DSA', 9)
  add('AI', null)
  d.settings = applyProfile(d.settings, 'ptit')
  assert.equal(achievements(report(d).history).filter((x) => x[2]).length, 0)
  d.courses[2].score = 10
  const result = report(validate(d))
  assert.equal(result.total.earned, 6)
  assert.ok(achievements(result.history)[5][2])
  assert.ok(achievements(result.history)[1][2])
  d.courses[0].forceInclude = true
  assert.equal(report(d).total.earned, 9)
})
test('Cải thiện sau khi đạt và học lại sau F, đúng ngưỡng 5%', () => {
  const a = row('A', 2),
    b = row('A', 9),
    c = row('B', 6),
    d = row('B', 9)
  const opts = { total: 60, retakeLimit: 5 }
  assert.deepEqual(retakes([a, b, b, c, d], opts), {
    credits: 3,
    codes: ['A'],
    over: false,
  })
  assert.equal(retakes([a, b], { ...opts, total: 59 }).over, true)
  const data = demo()
  data.settings = applyProfile(data.settings, 'ptit')
  data.courses.forEach((c) => (c.score = 1))
  const { history } = report(data)
  assert.ok(academicAlerts(history, history[0], data.settings).length >= 2)
})
