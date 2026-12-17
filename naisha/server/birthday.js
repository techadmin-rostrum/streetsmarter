import { randomUUID } from 'crypto'
import { readDb, writeDb } from './db.js'
import { sendBirthdayEmail } from './mailer.js'
import { stepsForAge } from '../src/data/countdownTasks.js'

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
  if (row.lastSentYear === today.year) return false
  if (row.month === today.month && row.day === today.day) return true
  return row.month === 1 && row.day === 29 && !isLeap(today.year) && today.month === 1 && today.day === 28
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
  let changed = false
  for (const row of db.reminders) {
    if (!isBirthdayToday(row, today)) continue
    const age = today.year - row.year
    const when = `${row.day} ${MONTHS[row.month]}`
    try {
      await sendBirthdayEmail({
        to: row.email,
        age,
        when,
        steps: stepsForAge(age),
        unsubscribeUrl: `${SITE}/unsubscribe?token=${row.token}`,
      })
      row.lastSentYear = today.year
      changed = true
    } catch (err) {
      console.error('[birthday] could not send reminder:', err.message)
    }
  }
  if (changed) writeDb(db)
}
