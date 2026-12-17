import { randomUUID } from 'crypto'
import { readDb, writeDb } from './db.js'
import { sendReminderEmail } from './mailer.js'
import { TASKS } from './countdownTasks.js'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SITE = 'https://streetsmarter.in'

export function indiaToday(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date)
  const num = type => Number(parts.find(part => part.type === type).value)
  return { year: num('year'), month: num('month') - 1, day: num('day') }
}

function isLeap(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function isRealDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false
  if (month < 0 || month > 11 || day < 1 || day > 31) return false
  const dt = new Date(Date.UTC(year, month, day))
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month && dt.getUTCDate() === day
}

export function isBirthdayToday(row, today) {
  if (!Number.isInteger(row.day) || !Number.isInteger(row.month) || !Number.isInteger(row.year)) return false
  if (row.month === today.month && row.day === today.day) return true
  return row.month === 1 && row.day === 29 && !isLeap(today.year) && today.month === 1 && today.day === 28
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
}

export function addMonths(year, month, day, months) {
  const total = year * 12 + month + months
  const y = Math.floor(total / 12)
  const m = ((total % 12) + 12) % 12
  return { year: y, month: m, day: Math.min(day, daysInMonth(y, m)) }
}

function brief(task) {
  return { title: task.title, why: task.why, optional: Boolean(task.optional) }
}

export function planReminder(row, today) {
  if (!isBirthdayToday(row, today) && !Number.isInteger(row.day)) return null
  if (!Number.isInteger(row.day) || !Number.isInteger(row.month) || !Number.isInteger(row.year)) return null
  const birthday = isBirthdayToday(row, today)
  const age = today.year - row.year
  if (birthday) {
    const steps = TASKS.filter(task => task.age === age * 12).map(brief)
    const later = TASKS.filter(task => task.age > age * 12 && task.age < (age + 1) * 12).map(brief)
    if (!steps.length && !later.length) return null
    return {
      subject: `Happy birthday. You turn ${age} today`,
      intro: `Happy birthday. You turn ${age} today, ${row.day} ${MONTHS[row.month]}.\n\nYou do not have to figure this out alone. What follows is free, and it can wait until you are ready.`,
      steps,
      later,
    }
  }
  const steps = TASKS.filter(task => {
    const when = addMonths(row.year, row.month, row.day, task.age)
    return when.year === today.year && when.month === today.month && when.day === today.day
  }).map(brief)
  if (!steps.length) return null
  const subject = steps.length === 1 ? `Today you can: ${steps[0].title}` : `${steps.length} steps are open for you today`
  return {
    subject,
    intro: 'This note is just for you. A new step opens today, and there is no rush.',
    steps,
    later: [],
  }
}

export function saveBirthday(db, { email, day, month, year }) {
  if (!Array.isArray(db.reminders)) db.reminders = []
  let row = db.reminders.find(item => item.email === email)
  if (!row) {
    row = { email, createdAt: new Date().toISOString() }
    db.reminders.push(row)
  }
  row.day = day
  row.month = month
  row.year = year
  row.token = row.token || randomUUID()
  delete row.unsubscribedAt
  return row
}

export async function sendDueBirthdays() {
  const db = readDb()
  if (!Array.isArray(db.reminders) || !db.reminders.length) return
  const today = indiaToday()
  const key = `${today.year}-${today.month + 1}-${today.day}`
  let changed = false
  for (const row of db.reminders) {
    const plan = planReminder(row, today)
    if (!plan) continue
    if (!Array.isArray(row.sent)) row.sent = []
    if (row.sent.includes(key)) continue
    try {
      await sendReminderEmail({
        to: row.email,
        subject: plan.subject,
        intro: plan.intro,
        steps: plan.steps,
        later: plan.later,
        unsubscribeUrl: `${SITE}/unsubscribe?token=${row.token}`,
      })
      row.sent.push(key)
      changed = true
    } catch (err) {
      console.error('[birthday] could not send reminder:', err.message)
    }
  }
  if (changed) writeDb(db)
}
