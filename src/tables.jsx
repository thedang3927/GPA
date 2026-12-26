import React, { useState } from 'react'
import {
  Network,
  CodeXml,
  BrainCircuit,
  Blocks,
  ShieldCheck,
  BookOpen,
  Database,
  Calculator,
  Languages,
  Pencil,
  Search,
  Download,
  ArrowUpDown,
  Plus,
  ChevronRight,
  Printer,
} from 'lucide-react'
import { termLabel, shortTerm, fmt, rank, sum } from './core'
import { csv } from './storage'
import { Select } from './Select'
function Subject({ c }) {
  const [Icon, color] = [
    [/Mạng/i, Network, 'blue'],
    [/trình|Python/i, CodeXml, 'purple'],
    [/Trí tuệ/i, BrainCircuit, 'mint'],
    [/phần mềm/i, Blocks, 'orange'],
    [/An toàn/i, ShieldCheck, 'blue'],
    [/dữ liệu/i, Database, 'purple'],
    [/Toán|giải tích|Đại số/i, Calculator, 'mint'],
    [/Anh/i, Languages, 'blue'],
  ]
    .find(([re]) => re.test(c.name))
    ?.slice(1) || [BookOpen, 'orange']
  return (
    <div className="subject">
      <i className={color}>
        <Icon size={18} />
      </i>
      <div>
        {c.name}
        <small>
          {c.code}
          {!c.excluded &&
            c.kind === 'regular' &&
            c.includeInTermGpa === false &&
            ' · Chỉ tính CPA'}
          {c.excluded && ' · Loại theo quy chế'}
          {c.kind !== 'regular' &&
            ' · ' +
              { skip: 'Bỏ qua', pass: 'Xét đạt', transfer: 'M/R' }[c.kind]}
          {c.blocked && ' · Điểm liệt'}
        </small>
      </div>
    </div>
  )
}
export function CourseTable({
  rows,
  open,
  history,
  compact = false,
  view = 'all',
}) {
  const show = (x) => view === 'all' || view === x
  if (!rows.length)
    return (
      <div className="empty">
        <BookOpen size={30} />
        Chưa có học phần phù hợp.
        <button className="link" onClick={() => open('course')}>
          <Plus size={16} /> Thêm môn học
        </button>
      </div>
    )
  return (
    <div className="scroller">
      <table>
        <thead>
          <tr>
            <th>Học phần</th>
            {!compact && <th>Học kỳ</th>}
            <th>Tín chỉ</th>
            {show('ten') && <th>Hệ 10</th>}
            {show('four') && <th>Hệ 4</th>}
            {show('letter') && <th>Điểm chữ</th>}
            <th>Trạng thái</th>
            <th aria-label="Sửa" />
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id} onClick={() => open('course', c)}>
              <td>
                <button
                  className="subjectButton"
                  aria-label={'Chi tiết ' + c.name}
                >
                  <Subject c={c} />
                </button>
              </td>
              {!compact && (
                <td>{shortTerm(history.find((t) => t.id === c.term))}</td>
              )}
              <td data-label="Tín chỉ">{c.credits}</td>
              {show('ten') && <td data-label="Hệ 10">{fmt(c.ten, 1)}</td>}
              {show('four') && (
                <td data-label="Hệ 4">
                  {fmt(c.four, Number.isInteger(c.four * 10) ? 1 : 2)}
                </td>
              )}
              {show('letter') && (
                <td data-label="Điểm chữ">
                  <b className={'grade g' + c.letter[0]}>{c.letter}</b>
                </td>
              )}
              <td>
                <span
                  className={
                    'status ' +
                    (c.passed === null ? 'wait' : c.passed ? 'ok' : 'fail')
                  }
                >
                  {c.passed === null
                    ? 'Chờ điểm'
                    : c.passed
                      ? 'Đạt'
                      : 'Không đạt'}
                </span>
              </td>
              <td>
                <button
                  className="icon"
                  aria-label={'Sửa ' + c.name}
                  onClick={(e) => {
                    e.stopPropagation()
                    open('course', c)
                  }}
                >
                  <Pencil size={15} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
const plain = (x) =>
  x
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
export function Scores({ history, t, open, choose, all, setAll, report }) {
  const [query, search] = useState(''),
    [status, filter] = useState(''),
    [view, set] = useState('all'),
    [sort, order] = useState('')
  const raw = all ? [...history].reverse().flatMap((h) => h.items) : t.items
  const rows = raw.filter(
    (c) =>
      plain(c.name + ' ' + c.code).includes(plain(query.trim())) &&
      (!status || String(c.passed) === status),
  )
  if (sort)
    rows.sort((a, b) =>
      sort === 'abc'
        ? a.name.localeCompare(b.name, 'vi')
        : sort === 'desc'
          ? (b.ten ?? -1) - (a.ten ?? -1)
          : (a.ten ?? 11) - (b.ten ?? 11),
    )
  const stats = all ? report.total : t.gpa
  return (
    <>
      <div className="toolbar">
        <Select
          aria-label="Học kỳ bảng điểm"
          value={all ? 'all' : t.id}
          onChange={(e) => {
            setAll(e.target.value === 'all')
            if (e.target.value !== 'all') choose(e.target.value)
          }}
        >
          <option value="all">Tất cả học kỳ</option>
          {[...history].reverse().map((h) => (
            <option value={h.id} key={h.id}>
              {termLabel(h)}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Chọn xem điểm"
          value={view}
          onChange={(e) => set(e.target.value)}
        >
          <option value="all">Tất cả thang điểm</option>
          <option value="ten">Hệ 10</option>
          <option value="four">Hệ 4</option>
          <option value="letter">Điểm chữ</option>
        </Select>
        <button
          className="btn push"
          disabled={!rows.length}
          onClick={() => csv(rows, history)}
        >
          <Download /> Xuất CSV
        </button>
        <button className="btn" onClick={() => window.print()}>
          <Printer /> In / PDF
        </button>
      </div>
      <div className="card summary">
        <b>
          {all ? 'CPA toàn khóa' : 'GPA học kỳ'} · {fmt(stats.four)}
        </b>
        <span>Trung bình hệ 10 · {fmt(stats.ten)}</span>
        <span>{stats.earned} tín chỉ đạt</span>
        <span>{stats.failed} môn chưa đạt</span>
      </div>
      <article className="card tablecard">
        <div className="toolbar tablehead">
          <div className="search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Tìm tên hoặc mã môn"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <Select
            aria-label="Trạng thái"
            value={status}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">Mọi trạng thái</option>
            <option value="true">Đạt</option>
            <option value="false">Không đạt</option>
            <option value="null">Chờ điểm</option>
          </Select>
          <Select
            icon={ArrowUpDown}
            aria-label="Sắp xếp"
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            <option value="">Mặc định</option>
            <option value="abc">Tên A–Z</option>
            <option value="desc">Điểm giảm dần</option>
            <option value="asc">Điểm tăng dần</option>
          </Select>
        </div>
        <div className="printonly">
          {all ? 'Tất cả kỳ' : termLabel(t)} · {rows.length} học phần được chọn{' '}
          {query}{' '}
          {status &&
            { true: 'Đạt', false: 'Không đạt', null: 'Chờ điểm' }[status]}
        </div>
        <CourseTable {...{ rows, history, open, view }} />
        <small className="foot">
          Hiển thị {rows.length} / {raw.length} học phần · Bộ lọc chỉ thay đổi
          danh sách và file xuất.
        </small>
      </article>
    </>
  )
}
export function Terms({ history, choose, go, open }) {
  return (
    <div className="termgrid">
      {[...history].reverse().map((t) => (
        <article className="card term" key={t.id}>
          <div className="split">
            <h2>{termLabel(t)}</h2>
            <button
              className="icon"
              aria-label="Sửa học kỳ"
              onClick={() => open('term', t)}
            >
              <Pencil size={16} />
            </button>
          </div>
          <small>
            {t.items.length} học phần · {sum(t.items, (c) => c.credits)} tín chỉ
            đăng ký
          </small>
          <div className="scores">
            {[
              ['GPA', t.gpa.four],
              ['CPA', t.cpa.four],
              ['Hệ 10', t.gpa.ten],
            ].map(([n, v]) => (
              <div key={n}>
                <small>{n}</small>
                <strong>{fmt(v)}</strong>
              </div>
            ))}
          </div>
          <div className="split">
            <b className="badge">{rank(t.gpa.four)}</b>
            <button
              className="link"
              onClick={() => {
                choose(t.id)
                go('scores')
              }}
            >
              Xem điểm <ChevronRight size={15} />
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}
