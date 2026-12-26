import React, { useState } from 'react'
import {
  Save,
  Download,
  Upload,
  LogOut,
  Cloud,
  UserRound,
  RefreshCw,
  HardDrive,
  FlaskConical,
} from 'lucide-react'
import { RulesPanel } from './Awards'
import { PTIT, validate } from './core'
import { NumberField } from './forms'
import { db, configIssue, download } from './storage'
export function Settings({ data, mode, save, busy, open, theme, toggle }) {
  const [s, set] = useState(data.settings)
  const patch = (o) => set({ ...s, ...o })
  const [error, warn] = useState('')
  async function restore(e) {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try {
      if (f.size > 4000000) throw Error('Tệp quá lớn.')
      const payload = validate(JSON.parse(await f.text()))
      warn('')
      open('restore', payload)
    } catch (err) {
      warn('Không thể nhập tệp. ' + err.message)
    }
  }
  return (
    <div className="termgrid">
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          save({ ...data, settings: s }, 'Đã lưu cài đặt')
        }}
      >
        <RulesPanel {...{ data, s, patch }} />
        <h2>Hồ sơ học tập</h2>
        <label>
          Tên hiển thị
          <input
            required
            maxLength={60}
            value={s.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </label>
        <label>
          Trường / ngành
          <input
            maxLength={80}
            value={s.school}
            onChange={(e) => patch({ school: e.target.value })}
          />
        </label>
        <div className="two">
          <label>
            Tổng tín chỉ
            <NumberField
              required
              min={1}
              max={1000}
              step={1}
              value={s.total}
              onChange={(total) => patch({ total })}
            />
          </label>
          <label>
            Điểm đạt môn P
            <NumberField
              required
              value={s.passMin}
              onChange={(passMin) => patch({ passMin })}
            />
          </label>
        </div>
        <h2>Quy tắc tính điểm</h2>
        <label>
          Môn học lại khi tính CPA
          <select
            value={s.policy}
            onChange={(e) => patch({ policy: e.target.value })}
          >
            <option value="best">Giữ lần đạt có điểm cao nhất</option>
            <option value="latest">Lấy lần có điểm gần nhất</option>
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.includeF}
            onChange={(e) => patch({ includeF: e.target.checked })}
          />
          Tính cả điểm F vào CPA
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.zeroFail}
            onChange={(e) => patch({ zeroFail: e.target.checked })}
          />
          Không đạt khi có điểm thành phần bằng 0
        </label>
        <details>
          <summary>
            Thang quy đổi ·{' '}
            {JSON.stringify(s.scale) === JSON.stringify(PTIT)
              ? 'PTIT'
              : 'Tùy chỉnh'}
          </summary>
          <div className="scale">
            <b>Chữ</b>
            <b>Từ hệ 10</b>
            <b>Hệ 4</b>
            {s.scale.map(([l, a, b], i) => (
              <React.Fragment key={l}>
                <b>{l}</b>
                {[a, b].map((v, j) => (
                  <NumberField
                    key={j}
                    required
                    step={j ? 0.01 : 0.1}
                    max={j ? 4 : 10}
                    aria-label={l + (j ? ' hệ 4' : ' hệ 10')}
                    disabled={l === 'F'}
                    value={v}
                    onChange={(n) => {
                      const scale = structuredClone(s.scale)
                      scale[i][j + 1] = n
                      patch({ scale })
                    }}
                  />
                ))}
              </React.Fragment>
            ))}
          </div>
          <button
            className="link"
            type="button"
            onClick={() => patch({ scale: PTIT, profile: '' })}
          >
            Khôi phục thang PTIT
          </button>
        </details>
        <small>
          Thay đổi sẽ tính lại tất cả học kỳ trong bảng điểm đang mở.
        </small>
        <button className="btn primary" disabled={busy}>
          <Save /> Lưu cài đặt
        </button>
      </form>
      <div className="stack">
        <article className="card stack">
          <h2>Tài khoản và dữ liệu</h2>
          <p>
            {mode === 'demo'
              ? 'Bạn đang xem dữ liệu mẫu. Chuyển sang bảng điểm cá nhân trước khi nhập điểm thật.'
              : mode === 'cloud'
                ? 'Điểm được lưu trên Supabase theo tài khoản.'
                : 'Dữ liệu chỉ lưu trong trình duyệt này. Hãy sao lưu trước khi xóa dữ liệu trang.'}
          </p>
          <button className="btn" onClick={() => open('account')}>
            <UserRound />
            Quản lý tài khoản
          </button>
          <button
            className="btn"
            onClick={() =>
              download(
                JSON.stringify(data, null, 2),
                'DiemSo-' + mode + '.json',
                'application/json',
              )
            }
          >
            <Download /> Sao lưu JSON
          </button>
          <label className="btn file">
            <Upload />
            Khôi phục từ JSON
            <input
              type="file"
              onChange={restore}
              accept=".json,application/json"
            />
          </label>
          {error && <p className="bad">{error}</p>}
          {mode === 'demo' && (
            <button className="btn" onClick={() => open('reset')}>
              <RefreshCw />
              Tạo lại dữ liệu mẫu
            </button>
          )}
        </article>
        <article className="card stack">
          <h2>Giao diện</h2>
          <label className="check">
            <input
              type="checkbox"
              checked={theme === 'dark'}
              onChange={toggle}
            />
            Chế độ tối
          </label>
        </article>
      </div>
    </div>
  )
}
export function Account({ mode, user, switchMode, recovery, done }) {
  const [page, change] = useState(recovery ? 'update' : 'login')
  const [email, address] = useState(''),
    [pw, password] = useState(''),
    [busy, lock] = useState(false),
    [msg, say] = useState('')
  function go(p) {
    change(p)
    say('')
    password('')
  }
  async function submit(e) {
    e.preventDefault()
    lock(true)
    say('')
    try {
      const options = { emailRedirectTo: location.origin + '/' }
      const auth = db.auth
      const { error, data } =
        page === 'register'
          ? await auth.signUp({ email, password: pw, options })
          : page === 'forgot'
            ? await auth.resetPasswordForEmail(email, {
                redirectTo: location.origin + '/',
              })
            : page === 'update'
              ? await auth.updateUser({ password: pw })
              : await auth.signInWithPassword({ email, password: pw })
      if (error) throw error
      if (page === 'update') done('Đã cập nhật mật khẩu')
      if (page === 'forgot' || (page === 'register' && !data.session)) {
        go('login')
        say('Kiểm tra email và thư rác để tiếp tục nếu địa chỉ hợp lệ.')
      }
    } catch (err) {
      say(
        {
          invalid_credentials: 'Email hoặc mật khẩu không đúng.',
          email_not_confirmed: 'Bạn cần xác nhận email trước.',
          over_email_send_rate_limit:
            'Đã gửi quá nhiều email. Vui lòng thử lại sau.',
        }[err.code] || 'Không thực hiện được. ' + err.message,
      )
    } finally {
      lock(false)
    }
  }
  return (
    <div className="stack">
      {user ? (
        <>
          <div className="notice">
            <Cloud size={16} /> {user.email}
          </div>
          {page !== 'update' && (
            <>
              <button className="btn" onClick={() => go('update')}>
                Đổi mật khẩu
              </button>
              <button
                className="btn"
                onClick={async () => {
                  const { error } = await db.auth.signOut({ scope: 'local' })
                  if (error) say(error.message)
                }}
              >
                <LogOut />
                Đăng xuất
              </button>
            </>
          )}
        </>
      ) : (
        <>
          {mode !== 'local' && (
            <button className="btn" onClick={() => switchMode('local')}>
              <HardDrive />
              Dùng bảng điểm cá nhân trên máy
            </button>
          )}
          {mode !== 'demo' && (
            <button className="btn" onClick={() => switchMode('demo')}>
              <FlaskConical />
              Xem dữ liệu mẫu
            </button>
          )}
          {!db ? (
            <div className="notice">
              {configIssue
                ? 'Cấu hình Supabase không hợp lệ.'
                : 'Đang dùng chế độ lưu trên máy.'}{' '}
              Để bật tài khoản và đồng bộ, hãy cấu hình Supabase theo README
              trong mã nguồn.
            </div>
          ) : (
            <small>
              Đăng nhập để lưu trên đám mây. Bảng điểm trên máy được giữ riêng.
              Dùng sao lưu và khôi phục JSON để chuyển điểm.
            </small>
          )}
        </>
      )}
      {db && (!user || page === 'update') && (
        <form className="stack" onSubmit={submit}>
          {['register', 'login'].includes(page) && (
            <div className="tabs">
              {['login', 'register'].map((k, i) => (
                <button
                  key={k}
                  type="button"
                  className={k === page ? 'on' : ''}
                  onClick={() => go(k)}
                >
                  {i ? 'Đăng ký' : 'Đăng nhập'}
                </button>
              ))}
            </div>
          )}
          {page !== 'update' && (
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => address(e.target.value)}
              />
            </label>
          )}
          {page !== 'forgot' && (
            <label>
              {page === 'update' ? 'Mật khẩu mới' : 'Mật khẩu'}
              <input
                type="password"
                required
                minLength={page === 'login' ? 1 : 8}
                autoComplete={
                  page === 'login' ? 'current-password' : 'new-password'
                }
                placeholder="Tối thiểu 8 ký tự"
                value={pw}
                onChange={(e) => password(e.target.value)}
              />
            </label>
          )}
          <button className="btn primary" disabled={busy}>
            {
              {
                login: 'Đăng nhập',
                register: 'Tạo tài khoản',
                forgot: 'Gửi link đặt lại mật khẩu',
                update: 'Lưu mật khẩu',
              }[page]
            }
          </button>
          {page !== 'update' && (
            <button
              type="button"
              className="link"
              onClick={() => go(page === 'login' ? 'forgot' : 'login')}
            >
              {page === 'login' ? 'Quên mật khẩu?' : 'Quay lại đăng nhập'}
            </button>
          )}
        </form>
      )}
      {msg && <p role="alert">{msg}</p>}
    </div>
  )
}
export function Help({ s }) {
  return (
    <div className="stack">
      <h3>Bắt đầu nhập điểm</h3>
      <p>
        Nhấn vào hồ sơ để chọn bảng điểm cá nhân hoặc đăng nhập. Vào Học kỳ để
        sửa năm, thêm kỳ mới, rồi chọn Thêm môn học. Dùng lại đúng mã nếu học
        cải thiện.
      </p>
      <h3>GPA và CPA khác nhau thế nào?</h3>
      <p>
        GPA là trung bình học kỳ, gồm cả F. CPA tính từ kỳ đầu đến hết kỳ đang
        chọn, mỗi mã môn chỉ lấy một lần. Hiện đang lấy{' '}
        {s.policy === 'best' ? 'điểm đạt cao nhất' : 'lần gần nhất có điểm'} và{' '}
        {s.includeF ? 'tính' : 'loại'} điểm F khi tính CPA.
      </p>
      <div className="notice">
        Điểm trung bình = Tổng (điểm × tín chỉ) / Tổng tín chỉ được tính.
      </div>
      <p>
        Điểm thành phần nhân với tỷ trọng rồi cộng lại, làm tròn một chữ số. Ví
        dụ 9 × 10% + 8 × 20% + 7,3 × 70% = 7,61 → 7,6. Hệ 10 trung bình dùng
        điểm số gốc đã làm tròn, hệ 4 dùng điểm quy đổi.
      </p>
      <div className="scale">
        <b>Chữ</b>
        <b>Từ hệ 10</b>
        <b>Hệ 4</b>
        {s.scale.map(([l, min, p]) => (
          <React.Fragment key={l}>
            <b>{l}</b>
            <span>{min}</span>
            <span>{p}</span>
          </React.Fragment>
        ))}
      </div>
      <p>
        Xếp loại tham khảo theo hệ 4. Xuất sắc từ 3,60 · Giỏi từ 3,20 · Khá từ
        2,50 · Trung bình từ 2,00 · Yếu từ 1,00 · Kém dưới 1,00.
      </p>
      <h3>Trường hợp đặc biệt</h3>
      <p>
        Môn P đạt từ {s.passMin} chỉ cộng tín chỉ. M/R dùng điểm tương đương,
        chỉ tính tích lũy. Chọn “Bỏ qua” với môn ngoài chương trình. Môn thiếu
        điểm chưa được tính. Biểu đồ phân bố chỉ gồm các môn tham gia tính trung
        bình.
      </p>
      <p>
        Đây là công cụ ước tính độc lập. Hãy đối chiếu quy định của khóa học,
        nhất là kỳ hè, môn miễn và học lại.
      </p>
    </div>
  )
}
