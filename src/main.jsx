import React, { useState, useEffect, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  Trophy,
  Table2,
  CalendarDays,
  Target,
  Calculator,
  Settings2,
  HelpCircle,
  Plus,
  Menu,
  X,
  FlaskConical,
  CloudCheck,
  HardDrive,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  LogIn,
} from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/latin-500.css'
import '@fontsource/be-vietnam-pro/vietnamese-500.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import '@fontsource/be-vietnam-pro/latin-700.css'
import '@fontsource/be-vietnam-pro/vietnamese-700.css'
import './style.css'
import { demo, report, termLabel } from './core'
import { db, readLocal, readCloud, saveBook } from './storage'
import { Dashboard } from './dashboard'
import { Select } from './Select'
import { Scores, Terms } from './tables'
import { Modal, CourseForm, TermForm, Quick, Goals } from './forms'
import { Account, Settings, Help } from './account'

import { Awards } from './Awards'
const pages = {
  awards: [
    Trophy,
    'Thành tựu',
    'Thành tựu học tập',
    'Bộ sưu tập danh hiệu qua các học kỳ.',
  ],
  home: [
    LayoutDashboard,
    'Tổng quan',
    'Tổng quan học tập',
    'Theo dõi kết quả và tiến độ học tập của bạn.',
  ],
  scores: [
    Table2,
    'Bảng điểm',
    'Bảng điểm',
    'Chọn một học phần để xem chi tiết hoặc sửa điểm.',
  ],
  terms: [
    CalendarDays,
    'Học kỳ',
    'Quản lý học kỳ',
    'Theo dõi kết quả từng học kỳ từ mới nhất đến cũ nhất.',
  ],
  quick: [
    Calculator,
    'Máy tính điểm',
    'Máy tính điểm',
    'Tính điểm tổng kết và điểm thi cần đạt.',
  ],
  goals: [
    Target,
    'Mục tiêu CPA',
    'Mục tiêu CPA',
    'Ước tính điểm cần đạt cho các tín chỉ tiếp theo.',
  ],
  settings: [
    Settings2,
    'Cài đặt',
    'Cài đặt',
    'Quản lý hồ sơ, quy tắc tính điểm và bản sao lưu.',
  ],
}
const hashPage = () =>
  Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'home'
function App() {
  const [session, setSession] = useState(db ? undefined : null),
    [recovery, recover] = useState(false)
  const [source, setSource] = useState('local')
  const user = session?.user,
    mode = user ? 'cloud' : source
  useEffect(() => {
    if (!db) return
    const { data } = db.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') recover(true)
      if (!next) recover(false)
      setSession(next)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  function switchMode(m) {
    setSource(m)
    location.hash = 'home'
  }
  if (session === undefined)
    return <p className="loading">Đang kiểm tra tài khoản…</p>
  return (
    <Workspace
      key={user?.id || mode}
      {...{ mode, user, switchMode, recovery, recover }}
    />
  )
}
function Workspace({ mode, user, switchMode, recovery, recover }) {
  const [book, update] = useState(null),
    [failed, fail] = useState(''),
    [busy, lock] = useState(false)
  const [page, nav] = useState(hashPage),
    [side, menu] = useState(false),
    [modal, show] = useState(null)
  const [toast, notify] = useState(''),
    [error, warn] = useState(''),
    [all, setAll] = useState(
      () =>
        localStorage.getItem('diemso.scope.' + (user?.id || mode)) !== 'term',
    )
  useEffect(() => {
    localStorage.setItem(
      'diemso.scope.' + (user?.id || mode),
      all ? 'all' : 'term',
    )
  }, [all])
  const [theme, paint] = useState(
    () => localStorage.getItem('diemso.theme') || 'light',
  )
  const key = 'diemso.term.' + (user?.id || mode)
  const [term, setTerm] = useState(() => localStorage.getItem(key))
  const data = book?.payload,
    r = useMemo(() => data && report(data), [data])
  const t = r && (r.history.find((h) => h.id === term) || r.history.at(-1))
  const choose = (id) => {
    setTerm(id)
    localStorage.setItem(key, id)
  }
  const close = () => {
    show(null)
    warn('')
    recover(false)
  }
  function open(kind, item) {
    menu(false)
    warn('')
    show({ kind, item })
  }
  useEffect(() => {
    if (recovery) open('account')
  }, [recovery])
  useEffect(() => {
    let live = true
    async function load() {
      try {
        const b = user ? await readCloud(user.id) : readLocal(mode)
        if (live) update(b)
      } catch (err) {
        if (live) fail(err.message)
      }
    }
    load()
    return () => {
      live = false
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('diemso.theme', theme)
  }, [theme])
  const toggle = () => paint(theme === 'dark' ? 'light' : 'dark')
  useEffect(() => {
    const event = () => {
      nav(hashPage())
      menu(false)
      warn('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', event)
    return () => window.removeEventListener('hashchange', event)
  }, [])
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => notify(''), 3000)
      return () => clearTimeout(id)
    }
  }, [toast])
  const go = (k) => {
    if (k === 'scores') setAll(false)
    location.hash = k
    menu(false)
    warn('')
  }
  async function save(next, message, id) {
    if (busy) return
    lock(true)
    warn('')
    try {
      const b = await saveBook(mode, user?.id, book.revision, next)
      update(b)
      if (id) choose(id)
      close()
      notify(mode === 'demo' ? 'Đã lưu vào bảng mẫu' : message)
    } catch (err) {
      warn(err.message || 'Không thể lưu thay đổi.')
    } finally {
      lock(false)
    }
  }
  if (failed)
    return (
      <div className="loading stack">
        <h2>Chưa mở được bảng điểm</h2>
        <p>{failed}</p>
        <button className="btn" onClick={() => location.reload()}>
          Thử lại
        </button>
        {user && (
          <button
            className="btn"
            onClick={() => db.auth.signOut({ scope: 'local' })}
          >
            Đăng xuất
          </button>
        )}
      </div>
    )
  if (!data) return <p className="loading">Đang mở bảng điểm…</p>
  const s = data.settings
  const props = {
    data,
    history: r.history,
    report: r,
    t,
    s,
    choose,
    open,
    go,
    save,
    close,
    busy,
    all,
    setAll,
    theme,
    toggle,
    mode,
  }
  const { item, kind } = modal || {}
  const titles = {
    account: 'Tài khoản',
    course: item ? 'Chi tiết học phần' : 'Thêm môn học',
    term: item ? 'Chỉnh sửa học kỳ' : 'Thêm học kỳ',
    help: 'Hướng dẫn sử dụng',
    delCourse: 'Xóa học phần?',
    delTerm: 'Xóa học kỳ?',
    restore: 'Khôi phục bảng điểm?',
    reset: 'Đặt lại dữ liệu mẫu?',
  }
  const link = (k) => {
    const [Icon, label] = pages[k]
    return (
      <button
        key={k}
        className={'nav ' + (page === k ? 'active' : '')}
        onClick={() => {
          go(k)
          if (k === 'scores') setAll(true)
        }}
      >
        <Icon />
        {label}
      </button>
    )
  }
  const Status =
    mode === 'demo' ? FlaskConical : mode === 'cloud' ? CloudCheck : HardDrive
  const Page = {
    home: Dashboard,
    scores: Scores,
    terms: Terms,
    quick: Quick,
    awards: Awards,
    goals: Goals,
    settings: Settings,
  }[page]
  const canDelete =
    kind !== 'delTerm' || (!item.items.length && data.terms.length > 1)
  return (
    <>
      <header className="mobile">
        <button
          className="icon"
          aria-label="Mở menu"
          onClick={() => menu(true)}
        >
          <Menu />
        </button>
        <Brand />
        <button
          className="avatar"
          aria-label="Mở tài khoản"
          onClick={() => open('account')}
        >
          {s.name[0]}
        </button>
      </header>
      {side && (
        <button
          className="backdrop"
          aria-label="Đóng menu"
          onClick={() => menu(false)}
        />
      )}
      <aside className={side ? 'visible' : ''}>
        <div className="split">
          <Brand />
          <button className="mobile icon" onClick={() => menu(false)}>
            <X />
          </button>
        </div>
        <nav>
          <h4>Học tập</h4>
          {['home', 'scores', 'terms', 'awards'].map(link)}
          <h4>Công cụ</h4>
          {['quick', 'goals'].map(link)}
        </nav>
        <div className="bottom">
          <div className="modebox">
            <b>
              <Status size={17} />
              {mode === 'demo'
                ? 'Dữ liệu mẫu'
                : mode === 'local'
                  ? 'Lưu trên máy'
                  : busy
                    ? 'Đang lưu…'
                    : 'Supabase'}
            </b>
            <p>
              {mode === 'demo'
                ? 'Thử các tính năng với bảng điểm minh họa.'
                : mode === 'local'
                  ? 'Chỉ có trên trình duyệt này.'
                  : 'Lưu riêng theo tài khoản.'}
            </p>
            <button
              className="link"
              onClick={() =>
                mode === 'demo' ? switchMode('local') : open('account')
              }
            >
              {mode === 'demo'
                ? 'Dùng điểm của tôi'
                : mode === 'local' && db
                  ? 'Đăng nhập'
                  : 'Tài khoản'}{' '}
              <ArrowRight size={14} />
            </button>
          </div>
          {mode === 'demo' && db && (
            <button className="nav" onClick={() => open('account')}>
              <LogIn />
              Đăng nhập
            </button>
          )}
          {link('settings')}
          <button className="nav" onClick={() => open('help')}>
            <HelpCircle />
            Hướng dẫn
          </button>
          <button
            className="profile"
            aria-label="Tài khoản"
            onClick={() => open('account')}
          >
            <span className="avatar">
              {s.name
                .trim()
                .split(/\s+/)
                .slice(-2)
                .map((x) => x[0])
                .join('')
                .toUpperCase()}
            </span>
            <span>
              <b>{s.name}</b>
              <small>{user?.email || s.school || 'Cá nhân'}</small>
            </span>
            <ChevronDown size={16} />
          </button>
        </div>
      </aside>
      <main>
        <div className="wrap">
          <div className="pagehead">
            <div>
              <h1>{pages[page][2]}</h1>
              <p>{pages[page][3]}</p>
            </div>
            <div className="toolbar">
              {page === 'home' && (
                <Select
                  icon={CalendarDays}
                  value={t.id}
                  onChange={(e) => choose(e.target.value)}
                  aria-label="Chọn học kỳ"
                >
                  {[...r.history].reverse().map((h) => (
                    <option key={h.id} value={h.id}>
                      {termLabel(h)}
                    </option>
                  ))}
                </Select>
              )}
              {['home', 'scores', 'terms'].includes(page) && (
                <button
                  className="btn primary"
                  onClick={() => open(page === 'terms' ? 'term' : 'course')}
                >
                  <Plus />
                  {page === 'terms' ? 'Thêm học kỳ' : 'Thêm môn học'}
                </button>
              )}
            </div>
          </div>
          {mode === 'demo' && (
            <button
              className="mobile demobar"
              onClick={() => switchMode('local')}
            >
              Dữ liệu mẫu · Dùng điểm của tôi <ArrowRight size={15} />
            </button>
          )}
          {!modal && error && (
            <div className="notice bad" role="alert">
              {error}
            </div>
          )}
          <Page
            key={page + (page === 'settings' ? book.revision : '')}
            {...props}
          />
        </div>
      </main>
      {modal && (
        <Modal title={titles[kind]} close={close} busy={busy}>
          {kind === 'account' && (
            <Account
              {...{ mode, user, switchMode, recovery }}
              done={(msg) => {
                close()
                notify(msg)
              }}
            />
          )}
          {kind === 'help' && <Help s={s} />}
          {kind === 'course' && (
            <CourseForm
              {...props}
              item={item}
              remove={() => open('delCourse', item)}
            />
          )}
          {kind === 'term' && (
            <TermForm
              {...props}
              item={item}
              remove={() => open('delTerm', item)}
            />
          )}
          {['delTerm', 'delCourse', 'restore', 'reset'].includes(kind) && (
            <div className="stack">
              <p>
                {kind === 'restore'
                  ? 'Thay thế toàn bộ bảng điểm đang mở bằng ' +
                    item.terms.length +
                    ' học kỳ và ' +
                    item.courses.length +
                    ' môn từ tệp?'
                  : kind === 'reset'
                    ? 'Tất cả thay đổi trong bảng mẫu sẽ bị xóa.'
                    : kind === 'delCourse'
                      ? 'Xóa ' + item.name + ' khỏi bảng điểm?'
                      : canDelete
                        ? 'Xóa ' + termLabel(item) + '?'
                        : 'Chỉ có thể xóa học kỳ trống và cần giữ ít nhất một kỳ.'}
              </p>
              <div className="actions">
                <button className="btn" onClick={close} disabled={busy}>
                  Hủy
                </button>
                {canDelete && (
                  <button
                    className="btn danger"
                    disabled={busy}
                    onClick={() =>
                      save(
                        kind === 'restore'
                          ? item
                          : kind === 'reset'
                            ? demo()
                            : kind === 'delCourse'
                              ? {
                                  ...data,
                                  courses: data.courses.filter(
                                    (c) => c.id !== item.id,
                                  ),
                                }
                              : {
                                  ...data,
                                  terms: data.terms.filter(
                                    (t) => t.id !== item.id,
                                  ),
                                },
                        'Đã cập nhật bảng điểm',
                      )
                    }
                  >
                    Xác nhận
                  </button>
                )}
              </div>
            </div>
          )}
          {error && (
            <div className="notice bad" role="alert">
              {error}
            </div>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
        </div>
      )}
    </>
  )
}
function Brand() {
  return (
    <div className="brand">
      <img src="/logo.svg" alt="" />
      Điểm<span>Số</span>
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
