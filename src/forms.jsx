import { excluded } from './rules'
import React, { useState, useRef, useEffect } from 'react'
import { X, Plus, Trash2, Check, Save } from 'lucide-react'
import {
  termLabel,
  fresh,
  parts,
  uid,
  kinds,
  grade,
  validParts,
  requiredExam,
  fmt,
  sum,
  forecast,
  rank,
} from './core'
export function Modal({ title, close, children, busy }) {
  const el = useRef()
  useEffect(() => {
    const node = el.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      ref={el}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
      aria-label={title}
    >
      <div className="split dialoghead">
        <h2>{title}</h2>
        <button
          className="icon"
          onClick={close}
          disabled={busy}
          aria-label="Đóng"
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export const num = (e) =>
  e.target.value === '' ? null : Number(e.target.value)
export function NumberField({
  value,
  onChange,
  min = 0,
  max = 10,
  step = 0.1,
  ...props
}) {
  return (
    <input
      type="number"
      inputMode={step === 1 ? 'numeric' : 'decimal'}
      {...{ min, max, step }}
      value={value ?? ''}
      placeholder="—"
      onChange={(e) => onChange(num(e))}
      {...props}
    />
  )
}
export function Parts({ list, set }) {
  const change = (i, j, v) =>
    set(list.map((r, k) => (k === i ? r.map((x, l) => (l === j ? v : x)) : r)))
  const total = sum(list, (r) => r[1])
  return (
    <div className="parts">
      <div className="partrow">
        <small>Thành phần</small>
        <small>Tỷ trọng %</small>
        <small>Điểm / 10</small>
      </div>
      {list.map((row, i) => (
        <div className="partrow" key={i}>
          <input
            required
            maxLength={40}
            aria-label={'Thành phần ' + (i + 1)}
            value={row[0]}
            onChange={(e) => change(i, 0, e.target.value)}
          />
          <NumberField
            required
            min={1}
            max={100}
            step={1}
            value={row[1]}
            aria-label={'Tỷ trọng ' + (i + 1)}
            onChange={(v) => change(i, 1, v)}
          />
          <NumberField
            value={row[2]}
            aria-label={'Điểm ' + (i + 1)}
            onChange={(v) => change(i, 2, v)}
          />
          <button
            className="icon"
            type="button"
            disabled={list.length <= 2}
            onClick={() => set(list.filter((_, k) => k !== i))}
            aria-label="Xóa thành phần"
          >
            <X size={15} />
          </button>
        </div>
      ))}
      <div className="split">
        <button
          type="button"
          className="link"
          disabled={list.length >= 10}
          onClick={() =>
            set([...list.slice(0, -1), ['Bài tập', 10, null], list.at(-1)])
          }
        >
          <Plus size={14} />
          Thêm thành phần
        </button>
        <b className={total !== 100 ? 'bad' : ''}>Tổng {total}%</b>
      </div>
    </div>
  )
}
function Result({ c, s }) {
  if (
    (c.mode === 'parts' && !validParts(c.parts)) ||
    (c.mode === 'direct' && c.score != null && (c.score < 0 || c.score > 10))
  )
    return (
      <div className="notice bad">
        Điểm từ 0 đến 10. Tổng trọng số phải bằng 100%.
      </div>
    )
  const g = grade(c, s)
  return (
    <div className="notice">
      {g.passed == null ? (
        'Chờ điểm · Môn chưa đủ điểm sẽ chưa được tính.'
      ) : (
        <>
          <strong>
            {fmt(g.ten, 1)} / 10　·　{g.letter}
            {g.four != null &&
              '　·　' +
                fmt(g.four, Number.isInteger(g.four * 10) ? 1 : 2) +
                ' / 4'}
          </strong>
          <br />
          {g.blocked
            ? 'Không đạt do quy tắc điểm liệt hoặc ngưỡng đồ án.'
            : g.passed
              ? 'Đạt'
              : 'Không đạt'}
        </>
      )}
    </div>
  )
}
export function CourseForm({
  data,
  t,
  history,
  item,
  save,
  close,
  busy,
  remove,
}) {
  const [c, set] = useState(() =>
    item
      ? Object.fromEntries(Object.keys(fresh(t.id)).map((k) => [k, item[k]]))
      : fresh(t.id),
  )
  const patch = (p) => set({ ...c, ...p })
  async function submit(e) {
    e.preventDefault()
    const entry = {
      ...c,
      code: new FormData(e.currentTarget)
        .get('courseCode')
        .trim()
        .toUpperCase(),
      name: c.name.trim(),
      parts: c.mode === 'parts' ? c.parts : parts(),
      score: c.mode === 'direct' ? c.score : null,
    }
    const courses = item
      ? data.courses.map((x) => (x.id === entry.id ? entry : x))
      : [...data.courses, entry]
    await save({ ...data, courses }, 'Đã lưu học phần', entry.term)
  }
  const match = data.courses.find(
    (x) => x.code === c.code.trim().toUpperCase() && x.id !== c.id,
  )
  return (
    <form onSubmit={submit} className="stack">
      <label>
        Tên học phần
        <input
          autoFocus
          required
          maxLength="120"
          value={c.name}
          placeholder="Ví dụ: Mạng máy tính"
          onChange={(e) => patch({ name: e.target.value })}
        />
      </label>
      <div className="two">
        <label>
          Mã học phần
          <input
            required
            maxLength={30}
            placeholder="INT1433"
            name="courseCode"
            defaultValue={c.code}
            spellCheck={false}
            autoComplete="off"
            onBlur={(e) => patch({ code: e.target.value.trim().toUpperCase() })}
          />
        </label>
        <label>
          Số tín chỉ
          <NumberField
            required
            min={1}
            max={40}
            step={1}
            value={c.credits}
            onChange={(credits) => patch({ credits })}
          />
        </label>
      </div>
      {match && (
        <small>
          Trùng mã với {match.name}. Nếu khác kỳ, hệ thống sẽ tính như học lại.
        </small>
      )}
      <div className="two">
        <label>
          Học kỳ
          <select
            value={c.term}
            onChange={(e) => patch({ term: e.target.value })}
          >
            {[...history].reverse().map((h) => (
              <option key={h.id} value={h.id}>
                {termLabel(h)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Cách tính
          <select
            value={c.kind}
            onChange={(e) => patch({ kind: e.target.value })}
          >
            {Object.entries(kinds).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Nhóm học phần
        <select
          value={c.group || ''}
          onChange={(e) => patch({ group: e.target.value })}
        >
          <option value="">Chưa phân nhóm</option>
          <option value="major">Chuyên ngành</option>
          <option value="general">Đại cương</option>
          <option value="basic">Khoa học cơ bản</option>
        </select>
      </label>
      {data.settings.profile === 'hust' && c.kind === 'regular' && (
        <label className="check">
          <input
            type="checkbox"
            checked={!!c.thesis}
            onChange={(e) => patch({ thesis: e.target.checked })}
          />
          Đồ án / khóa luận tốt nghiệp
        </label>
      )}
      {excluded({ ...c, forceInclude: false }, data.settings) && (
        <label className="check">
          <input
            type="checkbox"
            checked={!!c.forceInclude}
            onChange={(e) => patch({ forceInclude: e.target.checked })}
          />
          Tính môn được tự động loại theo quy chế
        </label>
      )}
      {c.kind === 'regular' && !excluded(c, data.settings) && (
        <label className="check">
          <input
            type="checkbox"
            checked={c.includeInTermGpa !== false}
            onChange={(e) => patch({ includeInTermGpa: e.target.checked })}
          />
          Tính vào GPA học kỳ
        </label>
      )}
      {c.kind === 'regular' &&
        !excluded(c, data.settings) &&
        c.includeInTermGpa === false && (
          <small>Môn này vẫn được xét khi tính CPA tích lũy.</small>
        )}
      <div className="tabs">
        {[
          ['direct', 'Điểm tổng kết'],
          ['parts', 'Điểm thành phần'],
        ].map(([k, v]) => (
          <button
            type="button"
            key={k}
            className={k === c.mode ? 'on' : ''}
            onClick={() => patch({ mode: k })}
          >
            {v}
          </button>
        ))}
      </div>
      {c.mode === 'parts' ? (
        <Parts list={c.parts} set={(parts) => patch({ parts })} />
      ) : (
        <label>
          Điểm hệ 10 · Có thể để trống
          <NumberField value={c.score} onChange={(score) => patch({ score })} />
        </label>
      )}
      <Result c={c} s={data.settings} />
      <label>
        Ghi chú
        <input
          placeholder="Tùy chọn"
          maxLength="500"
          value={c.note}
          onChange={(e) => patch({ note: e.target.value })}
        />
      </label>
      <Actions {...{ item, remove, busy, close }} />
    </form>
  )
}
function Actions({ item, remove, busy, close }) {
  return (
    <div className="actions">
      {item && (
        <button
          type="button"
          className="icon bad"
          aria-label="Xóa"
          disabled={busy}
          onClick={remove}
        >
          <Trash2 size={18} />
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        className="btn push"
        onClick={close}
      >
        Hủy
      </button>
      <button className="btn primary" disabled={busy}>
        <Check />
        Lưu thay đổi
      </button>
    </div>
  )
}
export function TermForm({ data, item, save, remove, busy, close, history }) {
  const last = history.at(-1)
  const [t, set] = useState(
    item
      ? { id: item.id, year: item.year, part: item.part }
      : {
          id: uid(),
          year: last.year + (last.part === 1 ? 0 : 1),
          part: last.part === 1 ? 2 : 1,
        },
  )
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault()
        save(
          {
            ...data,
            terms: item
              ? data.terms.map((h) => (h.id === item.id ? t : h))
              : [...data.terms, t],
          },
          'Đã lưu học kỳ',
          t.id,
        )
      }}
    >
      <label>
        Năm bắt đầu
        <NumberField
          step={1}
          min={1990}
          max={2200}
          required
          value={t.year}
          onChange={(year) => set({ ...t, year })}
        />
      </label>
      <label>
        Học kỳ
        <select value={t.part} onChange={(e) => set({ ...t, part: num(e) })}>
          <option value="1">Học kỳ 1</option>
          <option value="2">Học kỳ 2</option>
          <option value="3">Kỳ hè</option>
        </select>
      </label>
      {t.year && <div className="notice">{termLabel(t)}</div>}
      <Actions {...{ item, remove, busy, close }} />
    </form>
  )
}
export function Quick({ data, report }) {
  const s = data.settings
  const [list, set] = useState(parts),
    [letter, aim] = useState('A'),
    [choice, pick] = useState('')
  const c = { ...fresh(''), mode: 'parts', parts: list }
  const need = validParts(list) ? requiredExam(c, s, letter) : null
  const previous = report.rows.filter(
    (x) => x.mode === 'parts' && x.kind === 'regular',
  )
  return (
    <div className="termgrid">
      <article className="card stack">
        <h2>Tính điểm học phần</h2>
        {previous.length > 0 && (
          <label>
            Lấy điểm từ bảng điểm
            <select
              value={choice}
              onChange={(e) => {
                pick(e.target.value)
                set(
                  previous.find((x) => x.id === e.target.value)?.parts ||
                    parts(),
                )
              }}
            >
              <option value="">Tự nhập</option>
              {previous.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name} ·{' '}
                  {termLabel(report.history.find((h) => h.id === x.term))}
                </option>
              ))}
            </select>
          </label>
        )}
        <Parts list={list} set={set} />
        <Result c={c} s={s} />
        <small>Các phép thử ở đây không thay đổi bảng điểm đã lưu.</small>
        <button
          className="link"
          onClick={() => {
            pick('')
            set(parts())
          }}
        >
          Nhập lại
        </button>
      </article>
      <article className="card stack">
        <h2>Cuối kỳ cần bao nhiêu điểm?</h2>
        <p>
          Nhập điểm các dòng trước. Hệ thống sẽ tìm điểm tối thiểu cho dòng cuối
          cùng, theo bước 0,1.
        </p>
        <label>
          Điểm chữ mong muốn
          <select value={letter} onChange={(e) => aim(e.target.value)}>
            {s.scale.slice(0, -1).map(([l, min]) => (
              <option key={l} value={l}>
                {l} · từ {fmt(min, 1)}
              </option>
            ))}
          </select>
        </label>
        <div className="notice">
          {need === null ? (
            'Điền đủ các điểm phía trước và kiểm tra trọng số.'
          ) : need === Infinity ? (
            'Không thể đạt mức này với các điểm đã nhập.'
          ) : (
            <>
              {list.at(-1)[0]} cần ít nhất <strong>{fmt(need, 1)} / 10</strong>
            </>
          )}
        </div>
        <small>
          {s.zeroFail
            ? 'Có điểm thành phần bằng 0 sẽ bị tính là không đạt. '
            : ''}
          Điểm học phần được làm tròn đến một chữ số thập phân.
        </small>
      </article>
    </div>
  )
}
export function Goals({ data, report, save, busy }) {
  const s = data.settings
  const [manual, setManual] = useState(false)
  const [past, setPast] = useState(report.total.four ?? 0),
    [oldCredits, setOldCredits] = useState(report.total.credits)
  const stats = manual
    ? {
        four: past,
        points: past * oldCredits,
        credits: oldCredits,
        earned: oldCredits,
      }
    : report.total
  const [goal, target] = useState(s.goal),
    [n, count] = useState(Math.max(1, s.total - stats.earned))
  const ok =
    (!manual ||
      (past != null &&
        past >= 0 &&
        past <= 4 &&
        Number.isInteger(oldCredits) &&
        oldCredits >= 0 &&
        oldCredits <= 1000)) &&
    goal != null &&
    goal >= 0 &&
    goal <= 4 &&
    Number.isInteger(n) &&
    n >= 1 &&
    n <= 1000
  const { need, max } = ok ? forecast(stats, goal, n) : {}
  return (
    <div className="termgrid">
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          save({ ...data, settings: { ...s, goal } }, 'Đã lưu mục tiêu')
        }}
      >
        <h2>Kế hoạch tích lũy</h2>
        <div className="tabs">
          <button
            type="button"
            className={!manual ? 'on' : ''}
            onClick={() => setManual(false)}
          >
            Từ bảng điểm
          </button>
          <button
            type="button"
            className={manual ? 'on' : ''}
            onClick={() => setManual(true)}
          >
            Nhập CPA có sẵn
          </button>
        </div>
        {manual ? (
          <div className="two">
            <label>
              CPA hiện tại
              <NumberField
                required
                value={past}
                max={4}
                step={0.01}
                onChange={setPast}
              />
            </label>
            <label>
              Tín chỉ tính CPA
              <NumberField
                required
                value={oldCredits}
                max={1000}
                step={1}
                onChange={setOldCredits}
              />
            </label>
          </div>
        ) : (
          <div className="scores">
            <div>
              <small>CPA hiện tại</small>
              <strong>{fmt(stats.four)}</strong>
            </div>
            <div>
              <small>Tín chỉ đạt</small>
              <strong>
                {stats.earned} / {s.total}
              </strong>
            </div>
          </div>
        )}
        <label>
          CPA mục tiêu
          <NumberField
            required
            value={goal}
            max={4}
            step={0.01}
            onChange={target}
          />
        </label>
        <label>
          Tín chỉ mới sẽ tính vào CPA
          <NumberField
            required
            value={n}
            min={1}
            step={1}
            max={1000}
            onChange={count}
          />
        </label>
        <button className="btn primary" disabled={busy || !ok}>
          <Save /> Lưu CPA mục tiêu
        </button>
      </form>
      <article className="card stack">
        <h2>Dự báo kết quả</h2>
        {!ok ? (
          <p>Kiểm tra lại mục tiêu và số tín chỉ.</p>
        ) : (
          <>
            <div className="notice">
              Để đạt CPA {fmt(goal)} ({rank(goal)}) với {n} tín chỉ mới, bạn cần
              điểm trung bình tối thiểu
              <strong className="big">{fmt(need)} / 4.00</strong>
              {need > 4 && (
                <b className="bad">
                  Vượt thang điểm 4. Hãy điều chỉnh mục tiêu hoặc thử học cải
                  thiện.
                </b>
              )}
            </div>
            <p>
              Nếu đạt 4,00 cho tất cả tín chỉ mới, CPA dự kiến là{' '}
              <b>{fmt(max)}</b>.
            </p>
            <small>
              {manual &&
                'CPA nhập tay dùng để tính thử và có thể đã làm tròn. '}
              Đang dùng {stats.credits} tín chỉ đã tính CPA. Dự báo giả định các
              tín chỉ mới đều đạt và không thay thế môn cũ. Điều chỉnh số tín
              chỉ nếu có môn chỉ xét đạt.
            </small>
          </>
        )}
      </article>
    </div>
  )
}
