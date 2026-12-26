import React from 'react'
import {
  Crown,
  Gem,
  TrendingUp,
  ShieldCheck,
  Target,
  Brain,
  BookOpen,
  Flame,
  Layers,
  Medal,
  LifeBuoy,
  LockKeyhole,
} from 'lucide-react'
import {
  academicAlerts,
  achievements,
  retakes,
  profiles,
  applyProfile,
  excluded,
} from './rules'
import { fmt, termLabel, report, validate } from './core'
import './awards.css'
const icons = [
  Crown,
  Gem,
  TrendingUp,
  ShieldCheck,
  Target,
  Brain,
  BookOpen,
  Flame,
  Layers,
  Medal,
  LifeBuoy,
]
export function Awards({ history, go }) {
  const badges = achievements(history)
  const n = badges.filter((b) => b[2]).length
  return (
    <>
      <section className="card awardIntro">
        <div>
          <h2>
            Đã mở khóa {n} / {badges.length} danh hiệu
          </h2>
          <progress max={badges.length} value={n} />
          <small>
            Tính theo các kỳ đã nhập đủ điểm. Mỗi huy hiệu ghi kỳ đầu tiên đạt
            được và cập nhật khi sửa bảng điểm. Các mốc dùng hệ 4.
          </small>
        </div>
        <button className="btn" onClick={() => go('scores')}>
          Xem bảng điểm
        </button>
      </section>
      <div className="awards">
        {badges.map(([title, desc, term], i) => {
          const Icon = icons[i]
          return (
            <article
              key={title}
              className={'card award ' + (term ? 'won' : 'locked')}
            >
              <div className="split">
                <i
                  className={
                    term ? ['mint', 'purple', 'orange', 'blue'][i % 4] : ''
                  }
                >
                  <Icon />
                </i>
                {term ? (
                  <b>{termLabel(term)}</b>
                ) : (
                  <small>
                    <LockKeyhole size={13} /> Chưa đạt
                  </small>
                )}
              </div>
              <h2>{title}</h2>
              <p>{desc}</p>
            </article>
          )
        })}
      </div>
      <small>
        Để xét huy hiệu theo nhóm, mở từng học phần trong Bảng điểm và chọn Nhóm
        học phần.
      </small>
    </>
  )
}
export function RulesPanel({ data, s, patch }) {
  const active = profiles[s.profile]
  let preview
  try {
    preview = report(validate({ ...data, settings: s }))
  } catch {}
  const skipped = data.courses.filter((c) => excluded(c, s))
  return (
    <>
      <h2>Quy chế đào tạo</h2>
      <label>
        Mẫu theo trường
        <select
          value={s.profile || ''}
          onChange={(e) => patch(applyProfile(s, e.target.value))}
        >
          <option value="">Tùy chỉnh · giữ thông số hiện tại</option>
          {Object.entries(profiles).map(([id, p]) => (
            <option key={id} value={id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      {active && (
        <div className="notice">
          {active.note}{' '}
          <a href={active.url} target="_blank" rel="noreferrer">
            Xem nguồn ↗
          </a>
        </div>
      )}
      <label>
        Khóa / phiên bản áp dụng
        <input
          maxLength={30}
          placeholder="Ví dụ B25 · đối chiếu quy chế của khóa"
          value={s.cohort || ''}
          onChange={(e) => patch({ cohort: e.target.value })}
        />
      </label>
      <small>
        Khóa là ghi chú cho mẫu bạn chọn. Kiểm tra quy định của chương trình
        trước khi lưu. Điểm môn làm tròn 1 chữ số, trung bình 2 chữ số.
      </small>
      <label className="check">
        <input
          type="checkbox"
          checked={!!s.autoExclude}
          onChange={(e) => patch({ autoExclude: e.target.checked })}
        />
        Tự loại GDTC và GDQP theo tên môn
      </label>
      {s.autoExclude && (
        <small>
          {s.profile === 'ptit'
            ? 'Áp dụng cả Kỹ năng mềm. '
            : s.profile === 'fpt'
              ? 'Áp dụng cả OJT và Tiếng Anh chuẩn bị. '
              : ''}
          Đã nhận diện {skipped.length} lượt học
          {skipped.length
            ? ' · ' + [...new Set(skipped.map((x) => x.name))].join(', ')
            : ''}
          . Có thể bật lại trong từng môn.
        </small>
      )}
      {s.profile === 'ptit' && (
        <label>
          Trình độ năm ở kỳ mới nhất
          <select
            value={s.studyYear || 0}
            onChange={(e) => patch({ studyYear: Number(e.target.value) })}
          >
            <option value="0">Chưa xác định · bỏ qua cảnh báo CPA</option>
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>
                Năm {y}
                {y === 4 ? ' trở đi' : ''}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Ngưỡng học lại do F (%) · để trống để tắt
        <input
          type="number"
          min="0.01"
          max="100"
          step=".01"
          value={s.retakeLimit ?? ''}
          placeholder="Ví dụ 5"
          onChange={(e) =>
            patch({
              retakeLimit:
                e.target.value === '' ? null : Number(e.target.value),
            })
          }
        />
      </label>
      {preview && (
        <div className="notice">
          CPA dự kiến sau khi lưu <strong>{fmt(preview.total.four)}</strong> ·{' '}
          {preview.total.earned} tín chỉ đạt
          <small>
            Áp dụng cho tất cả học kỳ. Tổng tín chỉ chương trình do bạn nhập.
          </small>
        </div>
      )}
    </>
  )
}
export function StudyNotice({ history, t, s, go }) {
  const alerts = academicAlerts(history, t, s)
  const until = history.slice(0, history.indexOf(t) + 1)
  const rows = until.flatMap((h) => h.items)
  const repeat = retakes(rows, s)
  const failed = t.gpa.used.filter((c) => !c.passed)
  const pending = t.items.some(
    (c) => c.passed === null && !c.excluded && c.kind === 'regular',
  )
  const showRate = !!s.retakeLimit
  if (!alerts.length && !showRate && !failed.length && s.profile !== 'fpt')
    return null
  return (
    <section className="card studyNote">
      <div className="split">
        <h2>Theo dõi học vụ</h2>
        <button className="link" onClick={() => go('settings')}>
          Quy chế
        </button>
      </div>
      {s.profile === 'fpt' && (
        <p>
          FPT · Trung bình hệ 10 của kỳ {fmt(t.gpa.ten)} · Tích lũy{' '}
          {fmt(t.cpa.ten)}. Các chỉ số hệ 4 và xếp loại chỉ tham khảo.
        </p>
      )}
      {alerts.map((a) => (
        <p className="bad" key={a}>
          {a}
        </p>
      ))}
      {failed.length > 0 && (
        <p className="bad">
          Chưa đạt trong kỳ · {failed.map((c) => c.name).join(', ')}
        </p>
      )}
      {showRate && (
        <>
          <p>
            Học lại sau F ·{' '}
            <b>
              {repeat.credits}/{s.total} tín chỉ (
              {fmt((repeat.credits * 100) / s.total)}%)
            </b>{' '}
            · Ngưỡng {s.retakeLimit}%
          </p>
          <progress
            max={(s.total * s.retakeLimit) / 100}
            value={repeat.credits}
          />
          {repeat.over && (
            <b className="bad">
              Đã vượt ngưỡng theo dõi. Nếu tốt nghiệp loại Giỏi hoặc Xuất sắc,
              hãy kiểm tra nguy cơ giảm một bậc theo quy chế của khóa.
            </b>
          )}
          <small>
            Tính đến hết kỳ đang xem, mỗi mã môn có F rồi học lại tính một lần,
            kể cả lần đang chờ điểm. {repeat.codes.join(', ')}{' '}
            {pending ? 'Kỳ này còn môn chờ điểm.' : ''}
          </small>
        </>
      )}
    </section>
  )
}
