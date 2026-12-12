import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays, Check, ChevronDown, CirclePlus, Edit3, Moon,
  Search, Sun, Trash2, X, BriefcaseBusiness, UserRound, AlertTriangle,
  ListTodo, CheckCircle2, Target, LayoutGrid, ArrowUpDown, Sparkles,
  RotateCcw, CheckCheck
} from 'lucide-react'

const PRIORITIES = ['Yuqori', 'O‘rta', 'Past']
const CATEGORIES = ['Ish', 'Shaxsiy', 'Shoshilinch']

const starterTasks = [
  { id: '1', title: 'Choraklik taqdimotni yakunlash', priority: 'Yuqori', category: 'Ish', dueDate: '2026-12-14', completed: false },
  { id: '2', title: 'Ertalabki mashg‘ulotni rejalash', priority: 'O‘rta', category: 'Shaxsiy', dueDate: '2026-12-13', completed: true },
  { id: '3', title: 'Loyiha domenini yangilash', priority: 'Yuqori', category: 'Shoshilinch', dueDate: '2026-12-12', completed: false },
  { id: '4', title: 'Jamoa so‘rovlarini ko‘rib chiqish', priority: 'Past', category: 'Ish', dueDate: '2026-12-15', completed: false },
]

function readStored(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function ThemeToggle({ theme, setTheme }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="theme-toggle relative flex h-11 w-[76px] items-center rounded-full border px-1.5"
      aria-label={`O‘tish ${next} rejimiga`}
      aria-pressed={theme === 'dark'}
    >
      <span className={`absolute grid h-8 w-8 place-items-center rounded-full transition-all duration-500 ${theme === 'dark' ? 'translate-x-9' : 'translate-x-0'}`}>
        {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
      </span>
    </button>
  )
}

function StatsHeader({ tasks, theme }) {
  const completed = tasks.filter((task) => task.completed).length
  const active = tasks.length - completed
  const high = tasks.filter((task) => task.priority === 'Yuqori' && !task.completed).length
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  return (
    <section className="stats-hero glass-panel relative overflow-hidden rounded-[30px] p-5 sm:p-7">
      <div className="hero-orb hero-orb-one" />
      <div className="hero-orb hero-orb-two" />
      <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <div className="mb-4 flex items-center gap-2">
            <span className="status-dot" />
            <p className="eyebrow">Bugun · {new Intl.DateTimeFormat('uz-UZ', { month: 'long', day: 'numeric' }).format(new Date())}</p>
          </div>
          <h1 className="max-w-lg text-3xl font-black leading-[1.05] tracking-[-0.04em] sm:text-[42px]">
            {completed === tasks.length && tasks.length > 0 ? 'Hammasi bajarildi. Ajoyib natija.' : 'Niyatlarni natijaga aylantiring.'}
          </h1>
          <p className="muted mt-3 max-w-md text-sm leading-6 sm:text-[15px]">
            {active ? `${active} ta vazifa qoldi. Rejani davom ettiring.` : 'Jadvalingiz bo‘sh. Dam olish vaqti.'}
          </p>
          <div className="mt-5 grid max-w-md grid-cols-3 gap-2">
            <div className="mini-stat"><span>{tasks.length}</span><small>Umumiy</small></div>
            <div className="mini-stat"><span>{active}</span><small>Faol</small></div>
            <div className="mini-stat"><span>{high}</span><small>Yuqori</small></div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-5 lg:justify-end">
          <div className="hidden text-right sm:block">
            <p className="muted text-xs font-bold">Kunlik progress</p>
            <p className="mt-1 text-2xl font-black" style={{ color: theme === 'dark' ? '#67e8f9' : '#6d5ce7' }}>{percent}%</p>
          </div>
          <div className="progress-ring grid h-[112px] w-[112px] place-items-center rounded-full" style={{ '--progress': `${percent * 3.6}deg` }} role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent} aria-label="Vazifa bajarilishi">
            <div className="progress-inner grid h-[88px] w-[88px] place-items-center rounded-full">
              <div className="text-center"><div className="text-xl font-black">{percent}%</div><div className="muted mt-0.5 text-[10px] font-bold uppercase tracking-widest">Bajarildi</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TaskModal({ open, task, onClose, onSave }) {
  const empty = { title: '', priority: 'O‘rta', category: 'Shaxsiy', dueDate: '' }
  const [form, setForm] = useState(empty)

  useEffect(() => {
    if (open) setForm(task ? { ...task } : empty)
  }, [open, task])

  useEffect(() => {
    if (!open) return
    const handleKey = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="modal-backdrop fixed inset-0 z-50 grid place-items-end p-0 sm:place-items-center sm:p-6" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form
        onSubmit={(event) => { event.preventDefault(); if (form.title.trim()) onSave({ ...form, title: form.title.trim() }) }}
        className="modal-card glass-panel w-full rounded-t-[30px] p-5 sm:max-w-lg sm:rounded-[30px] sm:p-7"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="eyebrow mb-1">Vazifa tafsilotlari</p>
            <h2 id="task-modal-title" className="text-xl font-bold">{task ? 'Vazifani tahrirlash' : 'Yangi vazifa yaratish'}</h2>
          </div>
          <button type="button" className="icon-button grid h-10 w-10 place-items-center rounded-full" onClick={onClose} aria-label="Oynani yopish"><X size={18} /></button>
        </div>

        <label className="mb-5 block">
          <span className="mb-2 block text-sm font-semibold">Vazifa nomi</span>
          <input autoFocus value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="field w-full rounded-2xl px-4 py-3.5 outline-none" placeholder="Nima qilish kerak?" required />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-semibold">Ustuvorlik</span>
            <div className="relative">
              <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} className="field w-full appearance-none rounded-2xl px-4 py-3.5 pr-10 outline-none">
                {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 opacity-60" size={16} />
            </div>
          </label>
          <label>
            <span className="mb-2 block text-sm font-semibold">Kategoriya</span>
            <div className="relative">
              <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="field w-full appearance-none rounded-2xl px-4 py-3.5 pr-10 outline-none">
                {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 opacity-60" size={16} />
            </div>
          </label>
        </div>

        <label className="mt-4 block">
          <span className="mb-2 block text-sm font-semibold">Muddat sanasi</span>
          <input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} className="field w-full rounded-2xl px-4 py-3.5 outline-none" />
        </label>

        <div className="mt-7 flex gap-3">
          <button type="button" onClick={onClose} className="secondary-button flex-1 rounded-2xl py-3.5 font-bold">Bekor qilish</button>
          <button type="submit" className="primary-button flex-1 rounded-2xl py-3.5 font-bold">{task ? 'Saqlash' : 'Vazifa qo‘shish'}</button>
        </div>
      </form>
    </div>
  )
}

function TaskCard({ task, onToggle, onDelete, onEdit, deleting }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: y * -4, y: x * 4 })
  }

  const saveInline = () => {
    const title = draft.trim()
    if (title) onEdit({ ...task, title })
    else setDraft(task.title)
    setEditing(false)
  }

  const categoryIcon = task.category === 'Ish' ? <BriefcaseBusiness size={13} /> : task.category === 'Shoshilinch' ? <AlertTriangle size={13} /> : <UserRound size={13} />

  return (
    <article
      className={`task-card glass-panel ${task.completed ? 'is-complete' : ''} ${deleting ? 'is-deleting' : ''} relative rounded-[24px] p-4 sm:p-5`}
      style={{ '--rx': `${tilt.x}deg`, '--ry': `${tilt.y}deg` }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="relative z-10 flex items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          className={`check-button mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${task.completed ? 'checked' : ''}`}
          aria-label={task.completed ? `Belgilash ${task.title} faol` : `Belgilash ${task.title} bajarilgan`}
          aria-pressed={task.completed}
        >
          {task.completed && <Check size={16} strokeWidth={3} />}
        </button>

        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={saveInline}
              onKeyDown={(event) => { if (event.key === 'Enter') saveInline(); if (event.key === 'Escape') { setDraft(task.title); setEditing(false) } }}
              className="field w-full rounded-xl px-3 py-2 font-semibold outline-none"
              aria-label="Vazifa sarlavhasini tahrirlash"
            />
          ) : (
            <button type="button" onClick={() => setEditing(true)} className="task-title max-w-full text-left text-[15px] font-bold sm:text-base" title="Tezkor tahrirlash">
              {task.title}
            </button>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`priority-badge priority-${task.priority.toLowerCase()} inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-black uppercase tracking-wide`}>
              <span className="h-1.5 w-1.5 rounded-full" />{task.priority}
            </span>
            <span className="category-badge inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold">{categoryIcon}{task.category}</span>
            {task.dueDate && (
              <span className="muted inline-flex items-center gap-1.5 text-[11px] font-semibold"><CalendarDays size={13} />{new Date(`${task.dueDate}T12:00:00`).toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric' })}</span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => setEditing(true)} className="icon-button grid h-9 w-9 place-items-center rounded-xl" aria-label={`Edit ${task.title}`}><Edit3 size={15} /></button>
          <button type="button" onClick={() => onDelete(task.id)} className="icon-button delete-button grid h-9 w-9 place-items-center rounded-xl" aria-label={`Delete ${task.title}`}><Trash2 size={15} /></button>
        </div>
      </div>
    </article>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => readStored('focus-theme', 'dark') === 'light' ? 'light' : 'dark')
  const [tasks, setTasks] = useState(() => readStored('focus-tasks', starterTasks))
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [sortBy, setSortBy] = useState('created')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem('focus-theme', JSON.stringify(theme))
    document.documentElement.style.colorScheme = theme
  }, [theme])

  useEffect(() => localStorage.setItem('focus-tasks', JSON.stringify(tasks)), [tasks])

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector('[aria-label="Search tasks"]')?.focus()
      }
      if (event.key.toLowerCase() === 'n' && !event.metaKey && !event.ctrlKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        setEditingTask(null)
        setModalOpen(true)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === 'All' ||
        (filter === 'Active' && !task.completed) ||
        (filter === 'Completed' && task.completed) ||
        (PRIORITIES.includes(filter) && task.priority === filter)
      const matchesCategory = categoryFilter === 'All' || task.category === categoryFilter
      return matchesSearch && matchesFilter && matchesCategory
    })

    const priorityRank = { 'Yuqori': 0, 'O‘rta': 1, 'Past': 2 }
    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') return priorityRank[a.priority] - priorityRank[b.priority]
      if (sortBy === 'due') return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31')
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      return String(b.id).localeCompare(String(a.id))
    })
  }, [tasks, search, filter, categoryFilter, sortBy])

  const openCreate = () => { setEditingTask(null); setModalOpen(true) }
  const saveTask = (form) => {
    if (editingTask) {
      setTasks((current) => current.map((task) => task.id === editingTask.id ? { ...task, ...form } : task))
      setToast('Vazifa yangilandi.')
    }
    else {
      setTasks((current) => [{ ...form, id: crypto.randomUUID(), completed: false }, ...current])
      setToast('Vazifa yaratildi.')
    }
    setModalOpen(false)
  }
  const toggleTask = (id) => setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task))
  const deleteTask = (id) => {
    setDeletingId(id)
    window.setTimeout(() => { setTasks((current) => current.filter((task) => task.id !== id)); setDeletingId(null) }, 320)
  }

  const completeAll = () => {
    setTasks((current) => current.map((task) => ({ ...task, completed: true })))
    setToast('Barcha vazifalar bajarildi')
  }
  const clearCompleted = () => {
    setTasks((current) => current.filter((task) => !task.completed))
    setToast('Bajarilgan vazifalar tozalandi')
  }
  const resetTasks = () => {
    setTasks(starterTasks)
    setFilter('All')
    setCategoryFilter('All')
    setToast('Demo vazifalari tiklandi')
  }

  const sortedTasks = useMemo(() => {
    const compare = (a, b) => {
      if (sortBy === 'alphabet') return a.title.localeCompare(b.title)
      if (sortBy === 'dueDate') return new Date(a.dueDate) - new Date(b.dueDate)
      return new Date(b.id) - new Date(a.id)
    }
    return [...filteredTasks].sort(compare)
  }, [filteredTasks, sortBy])

  const filterOptions = ['All', 'Active', 'Completed', ...PRIORITIES]
  const completedCount = tasks.filter((task) => task.completed).length
  const percent = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0

  return (
    <div className={`app-shell theme-${theme}`}>
      <style>{`
        .app-shell{--bg:#edf0f6;--panel:rgba(255,255,255,.72);--panel-solid:#f9fafc;--text:#171a28;--muted:#747b8d;--line:rgba(255,255,255,.88);--shadow:rgba(120,132,157,.24);--accent:#7457e8;--accent2:#3dd8c2;min-height:100vh;color:var(--text);background:radial-gradient(circle at 84% 4%,rgba(116,87,232,.14),transparent 20%),radial-gradient(circle at 8% 92%,rgba(61,216,194,.11),transparent 22%),linear-gradient(145deg,var(--bg),#f6f7fb);transition:.5s ease}
        .theme-dark{--bg:#080a10;--panel:rgba(17,20,31,.82);--panel-solid:#151822;--text:#f7f8ff;--muted:#969db1;--line:rgba(255,255,255,.075);--shadow:rgba(0,0,0,.58);--accent:#9b86ff;--accent2:#5fe4cd;background:radial-gradient(circle at 82% 4%,rgba(155,134,255,.13),transparent 23%),radial-gradient(circle at 8% 88%,rgba(95,228,205,.07),transparent 20%),linear-gradient(145deg,#080a10,#0d1018)}
        .glass-panel{background:var(--panel);border:1px solid var(--line);box-shadow:0 20px 44px var(--shadow),inset 0 1px 0 rgba(255,255,255,.22);backdrop-filter:blur(20px) saturate(120%)}
        .eyebrow{color:var(--accent);font-size:10px;font-weight:900;letter-spacing:.15em;text-transform:uppercase}.muted{color:var(--muted)}
        .brand-mark{box-shadow:0 12px 26px rgba(116,87,232,.28),inset 0 1px 0 rgba(255,255,255,.42);background:linear-gradient(145deg,var(--accent),var(--accent2));position:relative}.brand-mark:after{content:'';position:absolute;inset:5px;border-radius:11px;border:1px solid rgba(255,255,255,.16)}
        .theme-toggle,.icon-button,.field,.secondary-button,.category-badge{background:var(--panel);border:1px solid var(--line);color:var(--text);box-shadow:0 7px 16px var(--shadow)}
        .theme-toggle span{background:linear-gradient(145deg,var(--accent),var(--accent2));color:white;box-shadow:0 5px 12px rgba(116,87,232,.35),inset 0 1px 1px rgba(255,255,255,.5)}
        .theme-toggle:active,.icon-button:active,.secondary-button:active,.primary-button:active,.filter-button:active{transform:translateY(2px);box-shadow:0 3px 8px var(--shadow)}
        .primary-button{color:white;background:linear-gradient(145deg,var(--accent),#6046ce);box-shadow:0 11px 24px rgba(116,87,232,.28),inset 0 1px 0 rgba(255,255,255,.28);transition:.18s}.primary-button:hover{transform:translateY(-2px);box-shadow:0 15px 28px rgba(116,87,232,.34)}
        .field{background:var(--panel-solid)}.field:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(116,87,232,.12),0 8px 18px var(--shadow)}
        .search-wrap{position:relative}.search-wrap:focus-within{transform:translateY(-1px)}
        .stats-hero{min-height:250px}.hero-orb{position:absolute;border-radius:999px;filter:blur(1px)}.hero-orb-one{width:230px;height:230px;right:-70px;top:-120px;background:linear-gradient(145deg,rgba(155,134,255,.22),rgba(95,228,205,.08))}.hero-orb-two{width:120px;height:120px;left:42%;bottom:-90px;background:rgba(95,228,205,.08)}
        .status-dot{width:7px;height:7px;border-radius:50%;background:var(--accent2);box-shadow:0 0 12px var(--accent2)}
        .mini-stat{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:15px;background:rgba(255,255,255,.025);padding:10px 12px}.mini-stat span{font-size:17px;font-weight:900}.mini-stat small{color:var(--muted);font-size:10px;font-weight:700;margin-top:2px}
        .progress-ring{background:conic-gradient(var(--accent2) var(--progress),rgba(150,160,180,.13) 0);box-shadow:0 14px 30px var(--shadow),inset 0 0 12px rgba(255,255,255,.12);transition:background .6s}.progress-inner{background:var(--panel-solid);box-shadow:inset 0 2px 10px rgba(0,0,0,.12)}
        .side-panel{position:sticky;top:24px}.side-link{display:flex;width:100%;align-items:center;gap:11px;border-radius:14px;padding:11px 12px;color:var(--muted);font-size:13px;font-weight:800;transition:.18s}.side-link:hover{background:var(--panel);color:var(--text);transform:translateX(2px)}.side-link.active{color:white;background:linear-gradient(145deg,var(--accent),#6046ce);box-shadow:0 9px 19px rgba(116,87,232,.24)}
        .task-card{transform-style:preserve-3d;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .18s ease,opacity .32s ease,box-shadow .18s ease,filter .32s ease;animation:taskEnter .42s cubic-bezier(.2,.8,.2,1) both}.task-card:hover{box-shadow:0 24px 48px var(--shadow),inset 0 1px 0 rgba(255,255,255,.3)}
        .task-card.is-complete{opacity:.66}.task-card.is-complete .task-title{text-decoration:line-through;text-decoration-thickness:2px}.task-card.is-deleting{animation:taskDelete .32s ease forwards}
        .check-button{border-color:var(--muted);color:white;background:transparent;transition:.25s}.check-button.checked{border-color:var(--accent2);background:linear-gradient(145deg,var(--accent2),#20a78f);box-shadow:0 5px 12px rgba(61,216,194,.28),inset 0 1px 1px rgba(255,255,255,.5);animation:checkPop .35s ease}
        .task-title{color:var(--text);background:none;border:0}.task-title:focus-visible,.icon-button:focus-visible,.theme-toggle:focus-visible,.primary-button:focus-visible,.secondary-button:focus-visible,.check-button:focus-visible,select:focus-visible,input:focus-visible,.filter-button:focus-visible,.side-link:focus-visible{outline:3px solid rgba(116,87,232,.5);outline-offset:3px}
        .priority-badge{border:1px solid var(--line);box-shadow:0 5px 10px var(--shadow)}.priority-badge span{box-shadow:0 0 8px currentColor}.priority-high{color:#fb7185;background:rgba(251,113,133,.12)}.priority-high span{background:#fb7185}.priority-medium{color:#fbbf24;background:rgba(251,191,36,.12)}.priority-medium span{background:#fbbf24}.priority-low{color:#5eead4;background:rgba(94,234,212,.12)}.priority-low span{background:#5eead4}
        .category-badge{color:var(--muted)}.delete-button:hover{color:#fb7185}.icon-button{transition:.18s ease}.icon-button:hover{transform:translateY(-2px)}
        .modal-backdrop{background:rgba(5,7,12,.66);backdrop-filter:blur(10px);animation:fadeIn .2s ease}.modal-card{animation:modalIn .35s cubic-bezier(.2,.8,.2,1)}
        .filter-button{background:var(--panel);border:1px solid var(--line);color:var(--muted);box-shadow:0 6px 14px var(--shadow);transition:.18s}.filter-button.active{color:white;background:linear-gradient(145deg,var(--accent),#6046ce);box-shadow:0 8px 18px rgba(116,87,232,.28)}
        @keyframes taskEnter{from{opacity:0;transform:perspective(900px) translateY(18px) rotateX(-8deg) scale(.96)}to{opacity:1;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) scale(1)}}
        @keyframes taskDelete{to{opacity:0;transform:perspective(900px) translateX(35px) scale(.94) rotateY(-8deg)}}
        @keyframes checkPop{50%{transform:scale(.82)}100%{transform:scale(1)}}@keyframes fadeIn{from{opacity:0}}@keyframes modalIn{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}
        @media(max-width:1023px){.side-panel{display:none}.stats-hero{min-height:unset}}@media(max-width:640px){.task-card:hover{transform:perspective(900px) rotateX(0) rotateY(0)}.stats-hero{border-radius:24px}.progress-ring{height:96px;width:96px}.progress-inner{height:74px;width:74px}}
        @media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
      `}</style>

      <main className="mx-auto min-h-screen w-full max-w-[1180px] px-4 py-5 sm:px-6 sm:py-7">
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="brand-mark grid h-11 w-11 place-items-center rounded-2xl text-white"><ListTodo size={21} /></div>
            <div><p className="eyebrow">Shaxsiy ish maydoni</p><p className="mt-0.5 text-lg font-black tracking-tight">Kun markazi</p></div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openCreate} className="primary-button hidden h-11 items-center gap-2 rounded-2xl px-4 text-sm font-black sm:flex"><CirclePlus size={17} />Vazifa yaratish</button>
            <ThemeToggle theme={theme} setTheme={setTheme} />
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="side-panel h-fit glass-panel rounded-[24px] p-3">
            <nav aria-label="Ish joyi bo‘limlari">
              {[
                { label: 'Umumiy ko‘rinish', icon: <LayoutGrid size={17} />, value: 'All' },
                { label: 'Faol', icon: <Target size={17} />, value: 'Active' },
                { label: 'Bajarilgan', icon: <CheckCircle2 size={17} />, value: 'Completed' },
              ].map((item) => (
                <button key={item.label} type="button" onClick={() => setFilter(item.value)} className={`side-link ${filter === item.value ? 'active' : ''}`} aria-pressed={filter === item.value}>{item.icon}{item.label}</button>
              ))}
            </nav>
            <div className="mx-2 my-3 h-px bg-[var(--line)]" />
            <div className="px-3 pb-2">
              <p className="eyebrow mb-3">Taraqqiyot</p>
              <div className="mb-2 flex items-center justify-between text-xs"><span className="muted font-bold">Bajarilgan</span><span className="font-black">{percent}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-[rgba(150,160,180,.14)]"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${percent}%`, background: 'linear-gradient(90deg,var(--accent),var(--accent2))' }} /></div>
            </div>
          </aside>

          <div className="min-w-0">
            <StatsHeader tasks={tasks} theme={theme} />

            <section className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="search-wrap">
                <Search className="muted absolute left-4 top-1/2 z-10 -translate-y-1/2" size={18} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} className="field h-12 w-full rounded-2xl pl-11 pr-11 outline-none" placeholder="Vazifalarni qidiring..." aria-label="Vazifalarni qidirish" />
                {search && <button type="button" onClick={() => setSearch('')} className="muted absolute right-3.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full" aria-label="Qidiruvni tozalash"><X size={14} /></button>}
              </label>
              <button type="button" onClick={openCreate} className="primary-button flex h-12 items-center justify-center gap-2 rounded-2xl px-5 font-bold sm:hidden"><CirclePlus size={18} />Yangi vazifa</button>
            </section>

            <nav className="mt-4 flex gap-2 overflow-x-auto pb-2" aria-label="Vazifa filtrlari">
              {filterOptions.map((option) => (
                <button key={option} type="button" onClick={() => setFilter(option)} className={`filter-button shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold sm:px-4 ${filter === option ? 'active' : ''}`} aria-pressed={filter === option}>{{ All: 'Hammasi', Active: 'Faol', Completed: 'Bajarilgan', Yuqori: 'Yuqori', 'O‘rta': 'O‘rta', Past: 'Past' }[option]}</button>
              ))}
            </nav>

            <section className="mt-3 space-y-3" aria-live="polite" aria-label="Vazifalar ro‘yxati">
              {sortedTasks.length ? sortedTasks.map((task) => (
                <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} onEdit={(updated) => setTasks((current) => current.map((item) => item.id === updated.id ? updated : item))} deleting={deletingId === task.id} />
              )) : (
                <div className="glass-panel grid min-h-52 place-items-center rounded-[24px] p-8 text-center">
                  <div><div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--panel-solid)] text-[var(--accent)]"><CheckCircle2 size={28} /></div><h2 className="font-black">Nothing in this view</h2><p className="muted mt-1 text-sm">Try another filter or create a fresh task.</p></div>
                </div>
              )}
            </section>
          </div>
        </div>

        <TaskModal open={modalOpen} task={editingTask} onClose={() => setModalOpen(false)} onSave={saveTask} />

        {toast && (
          <div className="toast-notification fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg bg-white p-4 text-sm shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 text-white"><Check size={18} /></div>
            <p className="font-medium">{toast}</p>
            <button type="button" onClick={() => setToast('')} className="ml-auto rounded-full p-2 text-gray-500 hover:bg-gray-100" aria-label="Yopish bildirishnomasi"><X size={16} /></button>
          </div>
        )}
      </main>
    </div>
  )
}
