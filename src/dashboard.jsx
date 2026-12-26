import React, { useId, useRef, useState, useLayoutEffect } from 'react'
import {
  ArrowUpRight,
  ArrowDownRight,
  GraduationCap,
  Layers3,
  BookOpenCheck,
  ChartNoAxesCombined,
  ArrowRight,
} from 'lucide-react'
import { fmt, shortTerm, rank } from './core'
import { CourseTable } from './tables'
import { Select } from './Select'
import { StudyNotice } from './Awards'
function Diff({ a, b }) {
  if (a == null || b == null) return <small>Chưa có kỳ đối chiếu</small>
  const delta = a - b,
    Icon = delta < 0 ? ArrowDownRight : ArrowUpRight
  return (
    <div className="diff">
      <b className={delta < 0 ? 'neg' : ''}>
        {delta !== 0 && <Icon size={15} />}
        {fmt(Math.abs(delta))}
      </b>{' '}
      so với kỳ trước
    </div>
  )
}
function Metrics({ t, prev, s }) {
  const { gpa, cpa, items } = t
  const pct = Math.round((100 * cpa.earned) / s.total)
  const total = items.filter(
    (c) => !c.excluded && !['skip', 'transfer'].includes(c.kind),
  ).length
  return (
    <section className="metrics">
      <article className="card hero">
        <svg
          viewBox="0 0 230 145"
          preserveAspectRatio="none"
          className="waves"
          aria-hidden="true"
        >
          {Array.from({ length: 22 }, (_, i) => (
            <path
              key={i}
              d={`M ${-85 + i * 6} 160 C 160 ${86 + i * 6} 126 ${166 - i * 7} 267 ${16 + i * 3}`}
              fill="none"
              stroke="white"
              strokeWidth=".75"
            />
          ))}
        </svg>
        <div className="label">
          <i>
            <ChartNoAxesCombined />
          </i>
          GPA học kỳ
        </div>
        <div className="value">
          {fmt(gpa.four)} <span>/ 4.00</span>
        </div>
        <Diff a={gpa.four} b={prev?.gpa.four} />
      </article>
      <article className="card">
        <div className="label">
          <i className="purple">
            <GraduationCap />
          </i>
          CPA tích lũy
        </div>
        <div className="value">
          {fmt(cpa.four)} <span>/ 4.00</span>
        </div>
        <div className="diff">
          Xếp loại <b className="purple">{rank(cpa.four)}</b>
        </div>
      </article>
      <article className="card">
        <div className="label">
          <i className="blue">
            <Layers3 />
          </i>
          Tín chỉ tích lũy
        </div>
        <div className="value">
          {cpa.earned} <span>/ {s.total}</span>
        </div>
        <div className="progress">
          <div>
            <div style={{ width: Math.min(pct, 100) + '%' }} />
          </div>
          {pct}%
        </div>
      </article>
      <article className="card">
        <div className="label">
          <i className="orange">
            <BookOpenCheck />
          </i>
          Môn đã đạt
        </div>
        <div className="value">
          {gpa.passed} <span>/ {total}</span>
        </div>
        <small>
          {gpa.failed
            ? gpa.failed + ' môn chưa đạt'
            : total && gpa.passed === total
              ? 'Đã đạt tất cả môn học'
              : total - gpa.used.length + ' môn chờ điểm'}
        </small>
      </article>
    </section>
  )
}
function curve(points) {
  let d = ''
  for (let i = 0; i < points.length; i++) {
    const p = points[i],
      a = points[i - 1]
    if (!a) d += 'M' + p
    else {
      const dx = (p[0] - a[0]) * 0.42
      d += ' C' + [a[0] + dx, a[1], p[0] - dx, p[1], ...p]
    }
  }
  return d
}
function Trend({ history, choose }) {
  const [key, set] = useState('four'),
    [active, hover] = useState(null)
  const id = useId(),
    ref = useRef(),
    [w, width] = useState(520)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) =>
      width(Math.max(230, e.contentRect.width)),
    )
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const terms = history.slice(w < 450 ? -4 : -7)
  const values = terms
    .flatMap((t) => [t.gpa[key], t.cpa[key]])
    .filter((x) => x != null)
  const top = key === 'four' ? 4 : 10
  const low =
    key === 'four'
      ? Math.min(2, Math.floor(Math.min(...values)))
      : Math.min(6, Math.floor(Math.min(...values) / 2) * 2)
  const x = (i) =>
    terms.length === 1 ? w / 2 : 36 + (i * (w - 72)) / (terms.length - 1)
  const y = (v) => 165 - (145 * (v - low)) / (top - low)
  const colors = ['var(--green)', 'var(--violet)']
  return (
    <article className="card trend">
      <div className="split">
        <h2>Xu hướng điểm</h2>
        <Select
          value={key}
          onChange={(e) => set(e.target.value)}
          aria-label="Thang điểm biểu đồ"
        >
          <option value="four">Hệ 4</option>
          <option value="ten">Hệ 10</option>
        </Select>
      </div>
      <div className="legend">
        {['GPA học kỳ', 'CPA tích lũy'].map((v, i) => (
          <span key={v}>
            <em style={{ background: colors[i] }} />
            {v}
          </span>
        ))}
      </div>
      <div ref={ref} className="plot" onMouseLeave={() => hover(null)}>
        {values.length === 0 ? (
          <div className="empty">Thêm điểm để xem biểu đồ.</div>
        ) : (
          <>
            <svg
              viewBox={`0 0 ${w} 204`}
              width="100%"
              height="204"
              role="img"
              aria-label="Diễn biến điểm qua các học kỳ"
            >
              <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--green)"
                    stopOpacity=".16"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--green)"
                    stopOpacity=".005"
                  />
                </linearGradient>
              </defs>
              {Array.from({ length: 5 }, (_, i) => {
                const v = top - ((top - low) * i) / 4
                return (
                  <g key={i}>
                    <text x="0" y={y(v) + 4}>
                      {fmt(v, 1)}
                    </text>
                    <path
                      d={`M 30 ${y(v)} H ${w - 8}`}
                      stroke="var(--grid)"
                      strokeDasharray="4 4"
                    />
                  </g>
                )
              })}
              {['gpa', 'cpa'].map((k, j) => {
                const pts = terms
                  .map((t, i) =>
                    t[k][key] != null ? [x(i), y(t[k][key])] : null,
                  )
                  .filter(Boolean)
                return (
                  pts.length > 0 && (
                    <g key={k}>
                      {j === 0 && (
                        <path
                          fill={`url(#${id})`}
                          d={
                            curve(pts) +
                            ' L' +
                            [pts.at(-1)[0], 165] +
                            ' L' +
                            [pts[0][0], 165] +
                            ' Z'
                          }
                        />
                      )}
                      <path
                        fill="none"
                        d={curve(pts)}
                        stroke={colors[j]}
                        strokeWidth={2.7}
                      />
                      {pts.map(([cx, cy]) => (
                        <circle
                          key={cx}
                          cx={cx}
                          cy={cy}
                          r="4.3"
                          stroke={colors[j]}
                          strokeWidth="2.4"
                          fill="var(--card)"
                        />
                      ))}
                    </g>
                  )
                )
              })}
              {terms.map((t, i) => (
                <g key={t.id}>
                  <text x={x(i)} y="193" textAnchor="middle">
                    {w < 395
                      ? shortTerm(t).split('–')[0]
                      : shortTerm(t).replace(' · ', '/')}
                  </text>
                </g>
              ))}
            </svg>
            {terms.map((t, i) => (
              <button
                key={t.id}
                className="hit"
                style={{
                  left: x(i),
                  width: Math.min(70, (w - 72) / terms.length),
                }}
                onMouseEnter={() => hover(t.id)}
                onFocus={() => hover(t.id)}
                onBlur={() => hover(null)}
                onClick={() => {
                  hover(null)
                  choose(t.id)
                }}
                aria-label={
                  shortTerm(t) +
                  ' GPA ' +
                  fmt(t.gpa[key]) +
                  ' CPA ' +
                  fmt(t.cpa[key])
                }
              >
                {active === t.id && (
                  <span
                    style={{
                      left: Math.max(62 - x(i), Math.min(0, w - x(i) - 62)),
                    }}
                  >
                    {shortTerm(t)}
                    <br />
                    GPA {fmt(t.gpa[key])}
                    <br />
                    CPA {fmt(t.cpa[key])}
                  </span>
                )}
              </button>
            ))}
          </>
        )}
      </div>
    </article>
  )
}
function Distribution({ t, s }) {
  const [scope, set] = useState('cpa')
  const rows = t[scope].counted
  const groups = ['A', 'B', 'C', 'D', 'F']
    .map((l, i) => ({
      name: s.scale
        .filter((r) => r[0].startsWith(l))
        .map((r) => r[0])
        .join(' / '),
      color: ['#0ba884', '#8874ed', '#55a1fc', '#f8b64b', '#ef737b'][i],
      n: rows.filter((c) => c.letter.startsWith(l)).length,
    }))
    .filter((g) => g.name)
  let start = 0
  return (
    <article className="card dist">
      <div className="split">
        <h2>Phân bố điểm</h2>
        <Select
          aria-label="Phạm vi phân bố"
          value={scope}
          onChange={(e) => set(e.target.value)}
        >
          <option value="cpa">Tích lũy</option>
          <option value="gpa">Học kỳ</option>
        </Select>
      </div>
      <div className="ringarea">
        <div className="ring">
          <svg viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r="67"
              fill="none"
              stroke="var(--grid)"
              strokeWidth="21"
            />
            {groups.map((g) => {
              const len = (g.n / rows.length) * 100,
                offset = start
              start += len
              return (
                !!g.n && (
                  <circle
                    key={g.name}
                    cx="80"
                    cy="80"
                    r="67"
                    pathLength="100"
                    fill="none"
                    stroke={g.color}
                    strokeWidth="22"
                    strokeDasharray={
                      Math.max(len - (len === 100 ? 0 : 0.65), 0.1) + ' 100'
                    }
                    strokeDashoffset={-offset}
                    transform="rotate(-90 80 80)"
                  />
                )
              )
            })}
          </svg>
          <div>
            <strong>{rows.length}</strong>
            <small>Môn học</small>
          </div>
        </div>
        <div className="groups">
          {groups.map((g) => (
            <div key={g.name}>
              <em style={{ background: g.color }} />
              {g.name}
              <b>{g.n}</b>
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}
export function Dashboard({ history, t, s, choose, open, go }) {
  return (
    <>
      <Metrics t={t} prev={history[history.indexOf(t) - 1]} s={s} />
      <StudyNotice {...{ history, t, s, go }} />
      <section className="charts">
        <Trend
          history={history.slice(0, history.indexOf(t) + 1)}
          choose={choose}
        />
        <Distribution t={t} s={s} />
      </section>
      <article className="card tablecard compact">
        <div className="split tablehead">
          <h2>
            Kết quả học phần <span className="counter">{t.items.length}</span>
          </h2>
          <button className="link" onClick={() => go('scores')}>
            Xem tất cả <ArrowRight size={16} />
          </button>
        </div>
        <CourseTable rows={t.items} open={open} history={history} compact />
      </article>
    </>
  )
}
