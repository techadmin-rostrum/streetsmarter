import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { guideAnchor } from '../../data/ages'
import { TASKS } from '../../data/countdownTasks'
import { api } from '../../lib/api'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const KEY = 'ss-countdown-v1'
const CATS = {
  rights: { label: 'Rights', className: 'bg-navy/10 text-navy' },
  safe: { label: 'Safe', className: 'bg-coral/10 text-coral' },
  schemes: { label: 'Schemes', className: 'bg-civic/10 text-civic' },
  money: { label: 'Money', className: 'bg-[#8A6500]/10 text-[#8A6500]' },
}
const HELPLINES = [
  ['112', 'Emergency: police, fire, ambulance'],
  ['1930', 'Cyber fraud and online money scams'],
  ['1098', 'Childline, for anyone under 18'],
  ['1915', 'National Consumer Helpline'],
]

function Picker({ label, shortLabel, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = e => { if (!root.current?.contains(e.target)) setOpen(false) }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    window.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', close); window.removeEventListener('keydown', onKey) }
  }, [open])
  const current = options.find(option => option.value === value)
  return <div ref={root} className={`relative flex h-full min-w-0 flex-col justify-end ${open ? 'z-40' : ''}`}>
    <span className="truncate text-[10px] font-bold uppercase tracking-[.08em] text-white/60 sm:text-[11px] sm:tracking-[.12em]">
      <span className="sm:hidden">{shortLabel || label}</span>
      <span className="hidden sm:inline">{label}</span>
    </span>
    <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(isOpen => !isOpen)} className="mt-1 flex w-full min-w-0 items-center justify-between gap-1 rounded-md border-2 border-navy bg-saffron px-2 py-2.5 text-left text-sm font-bold text-navy sm:gap-3 sm:px-3">
      <span className="truncate sm:hidden">{current?.short || current?.label}</span>
      <span className="hidden truncate sm:inline">{current?.label}</span>
      <ChevronDown size={16} className={`shrink-0 ${open ? 'rotate-180' : ''}`}/>
    </button>
    {open && <ul role="listbox" aria-label={label} className="absolute left-0 top-full z-30 mt-1 max-h-56 w-max min-w-full overflow-y-auto rounded-md border-2 border-navy bg-white py-1 text-navy shadow-block">
      {options.map(option => <li key={option.value}>
        <button type="button" role="option" aria-selected={option.value === value} onClick={() => { onChange(option.value); setOpen(false) }} className={`block w-full px-3 py-2 text-left text-sm font-semibold ${option.value === value ? 'bg-saffron text-navy' : 'bg-white text-navy hover:bg-paper'}`}>{option.label}</button>
      </li>)}
    </ul>}
  </div>
}

function loadState() {
  const now = new Date()
  const fallback = { bd: 1, bm: 2, by: now.getFullYear() - 16, done: {} }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!saved || typeof saved !== 'object') return fallback
    const bd = Number.isInteger(saved.bd) && saved.bd >= 1 && saved.bd <= 31 ? saved.bd : fallback.bd
    return { bd, bm: Number.isInteger(saved.bm) ? saved.bm : fallback.bm, by: Number.isInteger(saved.by) ? saved.by : fallback.by, done: saved.done && typeof saved.done === 'object' ? saved.done : {} }
  } catch {
    return fallback
  }
}

function monthName(total) {
  return `${SHORT[((total % 12) + 12) % 12]} ${Math.floor(total / 12)}`
}

function waitLabel(months) {
  if (months >= 12) {
    const years = Math.floor(months / 12)
    const rest = months % 12
    return `${years} yr${rest ? ` ${rest} mo` : ''}`
  }
  return `${months} mo`
}

function TaskCard({ task, mode, birthAbs, ageMonths, onToggle }) {
  const cat = CATS[task.cat]
  const guide = task.guide ? `/learn#${guideAnchor(task.guide)}` : ''
  return <article className={`grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-lg border-2 p-3.5 sm:gap-x-3.5 sm:p-4 ${mode === 'locked' ? 'border-dashed border-navy/30 bg-transparent' : 'border-navy bg-white'} ${mode === 'done' ? 'opacity-80' : ''}`}>
    {mode === 'locked'
      ? <div className="grid h-7 w-7 place-items-center rounded-md border-2 border-dashed border-navy/40 text-[11px] font-black text-ink/55" aria-hidden="true">{Math.floor(task.age / 12)}</div>
      : <label className="relative mt-0.5 h-7 w-7">
          <input type="checkbox" checked={mode === 'done'} onChange={e => onToggle(task.id, e.target.checked)} aria-label={`Mark done: ${task.title}`} className="peer absolute inset-0 cursor-pointer opacity-0"/>
          <span className="pointer-events-none grid h-7 w-7 place-items-center rounded-md border-2 border-navy bg-white peer-checked:border-saffron peer-checked:bg-saffron peer-focus-visible:ring-2 peer-focus-visible:ring-saffron peer-checked:[&>svg]:opacity-100">
            <svg viewBox="0 0 16 16" className="h-4 w-4 opacity-0 text-navy" aria-hidden="true"><path d="M3 8.5 6.2 12 13 4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </span>
        </label>}
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className={`text-base ${mode === 'done' ? 'text-ink/55 line-through' : ''}`}>{task.title}</h3>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${cat.className}`}>{cat.label}</span>
        {task.optional && <span className="rounded-full border border-navy/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink/55">If it applies</span>}
      </div>
      {mode === 'locked' && <p className="mt-1 text-sm font-semibold text-navy">Starts {monthName(birthAbs + task.age)} · in {waitLabel(task.age - ageMonths)}</p>}
      <p className="mt-1 text-sm leading-6 text-ink/70">{task.why}</p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-bold text-signal">How to do it</summary>
        <ol className="mt-2 grid list-decimal gap-1 pl-5 text-ink/80">{task.steps.map(step => <li key={step}>{step}</li>)}</ol>
      </details>
      <div className="mt-2 flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
        {task.link && <a href={task.link} target="_blank" rel="noopener noreferrer" className="min-w-0 break-words text-signal">Official site: {task.linkText}</a>}
        {!task.link && <span className="min-w-0 break-words text-ink/70">{task.linkText}</span>}
        {guide && <Link to={guide} className="text-navy">StreetSmarter guide</Link>}
      </div>
    </div>
  </article>
}

export function Countdown() {
  const now = new Date()
  const curY = now.getFullYear()
  const curM = now.getMonth()
  const [state, setState] = useState(loadState)
  const [email, setEmail] = useState('')
  const [mailState, setMailState] = useState('')
  const [mailError, setMailError] = useState('')
  const years = []
  for (let y = curY - 19; y <= curY - 11; y++) years.push(y)
  const daysInMonth = new Date(state.by, state.bm + 1, 0).getDate()
  const day = Math.min(state.bd, daysInMonth)

  function persist(next) {
    const dim = new Date(next.by, next.bm + 1, 0).getDate()
    if (next.bd > dim) next = { ...next, bd: dim }
    setState(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode */ }
  }

  async function saveReminder(e) {
    e.preventDefault()
    setMailState('saving')
    setMailError('')
    try {
      await api.birthdayReminder({ email, day, month: state.bm, year: state.by })
      setMailState('saved')
      setEmail('')
    } catch (err) {
      setMailState('error')
      setMailError(err.message)
    }
  }

  const birthAbs = state.by * 12 + state.bm
  let ageMonths = curY * 12 + curM - birthAbs
  if (now.getDate() < day) ageMonths -= 1
  const yrs = Math.floor(ageMonths / 12)
  const mos = ((ageMonths % 12) + 12) % 12
  const to18 = 18 * 12 - ageMonths
  const pct = Math.max(0, Math.min(1, (ageMonths - 13 * 12) / (19 * 12 - 13 * 12)))
  const nowTasks = []
  const nextTasks = []
  const doneTasks = []
  for (const task of TASKS) {
    if (task.age > ageMonths) nextTasks.push(task)
    else if (state.done[task.id]) doneTasks.push(task)
    else nowTasks.push(task)
  }
  const groups = [
    ['Do now', 'These apply to you at your age. Tick each one when it’s done.', 'list-now', nowTasks, 'open', ageMonths < 13 * 12 ? 'Your list starts at 13. Save the helpline numbers below for now.' : 'All caught up. Check back when the next step unlocks.'],
    ['Coming up', 'These unlock as you get older. The month shows when each one starts.', 'list-next', nextTasks, 'locked', 'Nothing left to unlock. You’ve reached every step.'],
    ['Done', '', 'list-done', doneTasks, 'done', 'Nothing ticked yet. Tick a step above once you’ve done it.'],
  ]

  let ageLine = `You turn 18 on ${day} ${MONTHS[state.bm]} ${state.by + 18}`
  let ageSub = `${to18} ${to18 === 1 ? 'month' : 'months'} to go`
  if (to18 === 0) { ageLine = now.getDate() === day ? 'You turn 18 today' : `You turned 18 on ${day} ${MONTHS[state.bm]}`; ageSub = 'Your adult checklist is unlocked' }
  else if (to18 < 0) { ageLine = "You're 18+"; ageSub = 'Everything below applies to you now' }

  return <div className="mt-16 min-w-0 overflow-hidden rounded-lg border-2 border-navy shadow-block">
    <div className="relative z-20 bg-navy px-4 py-6 text-white sm:px-5 sm:py-8 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-sm font-extrabold tracking-[.14em] text-saffron">STREETSMARTER</p>
        <span className="rounded-full border border-white/30 px-3 py-1 text-[11px] font-bold uppercase tracking-[.12em] text-white/70">Prototype</span>
      </div>
      <h2 className="mt-4 text-3xl !text-white sm:text-4xl md:text-5xl">Your countdown to <span className="text-saffron">18</span></h2>
      <p className="mt-3 max-w-xl text-white/75">Pick your birth date. We’ll show what to do now, what’s coming up, and the official link for each step.</p>
      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid w-full grid-cols-3 gap-2 sm:gap-3 lg:max-w-xl">
          <Picker label="Birth day" shortLabel="Day" value={day} options={Array.from({ length: daysInMonth }, (_, i) => ({ value: i + 1, label: String(i + 1) }))} onChange={bd => persist({ ...state, bd })}/>
          <Picker label="Birth month" shortLabel="Month" value={state.bm} options={MONTHS.map((name, i) => ({ value: i, label: name, short: SHORT[i] }))} onChange={bm => persist({ ...state, bm })}/>
          <Picker label="Birth year" shortLabel="Year" value={state.by} options={years.map(year => ({ value: year, label: String(year) }))} onChange={by => persist({ ...state, by })}/>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 lg:justify-end">
          <p className="font-display text-4xl font-extrabold leading-none text-saffron sm:text-5xl md:text-6xl">{yrs}<span className="ml-2 text-base text-white sm:text-lg">yrs {mos} mo</span></p>
          <p className="max-w-[16rem] font-semibold sm:max-w-xs">{ageLine}<span className="mt-1 block text-sm font-normal text-white/65">{ageSub}</span></p>
        </div>
      </div>
      <div className="relative mt-8 pt-7" aria-hidden="true">
        <span className="absolute top-0 whitespace-nowrap rounded bg-white px-2 py-0.5 text-[11px] font-bold text-navy" style={{ left: `${pct * 100}%`, transform: `translateX(-${pct * 100}%)` }}>{ageMonths < 13 * 12 ? 'Under 13' : 'You'}</span>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-saffron" style={{ width: `${pct * 100}%` }}/></div>
        <div className="mt-2 flex justify-between text-[10px] text-white/55 sm:text-xs">{[13, 14, 15, 16, 17, 18, 19].map(age => <span key={age} className={age === 18 ? 'font-black text-saffron' : ''}>{age}</span>)}</div>
      </div>
    </div>
    <div className="grid min-w-0 gap-8 bg-paper px-4 py-6 sm:gap-10 sm:px-5 sm:py-8 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink/70">
        <span>{doneTasks.length} of {nowTasks.length + doneTasks.length} steps done for your age</span>
        <div className="flex flex-wrap gap-2">{Object.values(CATS).map(cat => <span key={cat.label} className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${cat.className}`}>{cat.label}</span>)}</div>
      </div>
      {groups.map(([title, lead, id, items, mode, empty]) => <section key={id} aria-labelledby={id}>
        <h3 id={id} className="text-2xl">{title} <span className="font-sans text-sm font-semibold text-ink/55">{items.length} {items.length === 1 ? 'step' : 'steps'}</span></h3>
        {lead && <p className="mt-1 text-sm text-ink/65">{lead}</p>}
        <div className="mt-4 grid min-w-0 gap-3">
          {items.length ? items.map(task => <TaskCard key={task.id} task={task} mode={mode} birthAbs={birthAbs} ageMonths={ageMonths} onToggle={(taskId, checked) => {
            const done = { ...state.done }
            if (checked) done[taskId] = true
            else delete done[taskId]
            persist({ ...state, done })
          }}/>) : <p className="rounded-lg border-2 border-dashed border-navy/30 px-4 py-4 text-sm text-ink/65">{empty}</p>}
        </div>
      </section>)}
      <section>
        <h3 className="text-2xl">Save these numbers</h3>
        <p className="mt-1 text-sm text-ink/65">Free, all over India, any time.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{HELPLINES.map(([num, label]) => <div key={num} className="panel p-4"><p className="font-display text-3xl font-extrabold text-navy">{num}</p><p className="mt-1 text-sm text-ink/70">{label}</p></div>)}</div>
      </section>
      <form onSubmit={saveReminder} className="min-w-0 rounded-lg border-2 border-navy bg-navy p-4 text-white sm:p-5">
        <h3 className="text-2xl !text-saffron">Get a reminder by email</h3>
        <p className="mt-2 max-w-xl text-white/75">We’ll email you on {day} {MONTHS[state.bm]} each year, and again on the date a step unlocks if that date is not your birthday. Pick the day above so both arrive on the right date.</p>
        {mailState === 'saved'
          ? <p className="mt-4 font-bold text-saffron">Saved. We’ll write on {day} {MONTHS[state.bm]}, and when a step unlocks on another date.</p>
          : <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="input min-w-0 flex-1 bg-white" placeholder="Email address" aria-label="Email address"/>
              <button type="submit" disabled={mailState === 'saving'} className="btn-accent w-full min-w-0 whitespace-normal text-center sm:w-auto">{mailState === 'saving' ? 'Saving…' : 'Email me these reminders'}</button>
            </div>}
        {mailError && <p className="mt-3 text-sm font-bold text-saffron">{mailError}</p>}
      </form>
      <footer className="grid gap-2 border-t-2 border-navy/15 pt-4 text-sm text-ink/60">
        <p>Your ticks stay in this browser. If you ask for an email reminder, we store that email and birth date. Every email has an unsubscribe link.</p>
        <p>Rules change. Always confirm on the official site before you act. Content to be checked by the StreetSmarter team before launch.</p>
        <p><button type="button" onClick={() => persist({ ...state, done: {} })} className="font-bold text-signal underline">Clear my ticks</button> · streetsmarter.in · Because no one taught us this stuff.</p>
      </footer>
    </div>
  </div>
}
