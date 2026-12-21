import { createClient } from '@supabase/supabase-js'
import { demo, empty, validate, termLabel } from './core'
const url = import.meta.env.VITE_SUPABASE_URL?.trim(),
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
export const db =
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url || '') &&
  key?.startsWith('sb_publishable_')
    ? createClient(url, key)
    : null
export const configIssue = !!(url || key) && !db
const conflict =
  'Dữ liệu đã thay đổi ở phiên khác. Tải lại trang trước khi lưu tiếp.'
export function readLocal(mode) {
  const raw = localStorage.getItem('diemso.' + mode)
  if (!raw) return { revision: 0, payload: mode === 'demo' ? demo() : empty() }
  const book = JSON.parse(raw)
  validate(book.payload)
  return book
}
export async function readCloud(id) {
  const { data, error } = await db
    .from('gradebooks')
    .select('payload,revision')
    .eq('owner_id', id)
    .maybeSingle()
  if (error)
    throw Error(
      'Không thể đọc bảng điểm. Kiểm tra mạng và cài đặt SQL trong Supabase.',
    )
  if (data) validate(data.payload)
  return data || { revision: 0, payload: empty() }
}
export async function saveBook(mode, id, rev, payload) {
  validate(payload)
  const book = { revision: rev + 1, payload }
  if (mode !== 'cloud') {
    if (readLocal(mode).revision !== rev) throw Error(conflict)
    localStorage.setItem('diemso.' + mode, JSON.stringify(book))
  } else {
    const table = db.from('gradebooks')
    const query =
      rev === 0
        ? table.insert({ ...book, owner_id: id })
        : table.update(book).eq('owner_id', id).eq('revision', rev)
    const { data, error } = await query.select('revision').maybeSingle()
    if (error && error.code !== '23505')
      throw Error(
        'Không lưu được trên Supabase. Kiểm tra mạng hoặc quyền truy cập rồi thử lại.',
      )
    if (!data) throw Error(conflict)
  }
  return book
}
export function download(body, name, type) {
  const url = URL.createObjectURL(new Blob([body], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2500)
}
export function csv(rows, history) {
  const header = [
    'Học kỳ',
    'Mã môn',
    'Tên môn',
    'Tín chỉ',
    'Hệ 10',
    'Hệ 4',
    'Điểm chữ',
    'Trạng thái',
    'Loại',
    'Ghi chú',
  ]
  const lines = rows.map((c) => [
    termLabel(history.find((t) => t.id === c.term)),
    c.code,
    c.name,
    c.credits,
    c.ten,
    c.four,
    c.letter,
    c.passed == null ? 'Chờ điểm' : c.passed ? 'Đạt' : 'Không đạt',
    c.kind,
    c.note,
  ])
  const cell = (x) => {
    const s = String(x ?? '')
    return (
      '"' + (/^[\s]*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'
    )
  }
  download(
    '\ufeff' +
      [header, ...lines].map((row) => row.map(cell).join(',')).join('\r\n'),
    'Bang-diem.csv',
    'text/csv;charset=utf-8',
  )
}
