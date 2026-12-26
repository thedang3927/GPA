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
  const latest = preview?.history.at(-1)
  const alerts = latest ? academicAlerts(preview.history, latest, s) : []
  const repeat = preview && retakes(preview.rows, s)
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
          {s.profile === 'fpt' && <small>Trung bình tích lũy hệ 10 · {fmt(preview.total.ten)}</small>}
          {alerts.map((message) => (
            <p key={message} className="bad">{termLabel(latest)} · {message}</p>
          ))}
          {repeat.over && (
            <p className="bad">
              Học lại sau F · {repeat.credits}/{s.total} tín chỉ, vượt ngưỡng {s.retakeLimit}%.
              Kiểm tra quy chế xếp loại tốt nghiệp của khóa.
            </p>
          )}
          <small>
            Áp dụng cho tất cả học kỳ. Tổng tín chỉ chương trình do bạn nhập.
          </small>
        </div>
      )}
    </>
  )
}
