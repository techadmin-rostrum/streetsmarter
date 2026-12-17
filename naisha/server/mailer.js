import nodemailer from 'nodemailer'

let transporter = null
let transporterKey = ''

function getTransporter() {
  const user = process.env.EMAIL_USER || ''
  const pass = process.env.EMAIL_APP_PASSWORD || ''
  if (!user || !pass) return null
  const key = `${user}\n${pass}`
  if (!transporter || transporterKey !== key) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    })
    transporterKey = key
  }
  return transporter
}

export async function sendApplicationEmail({ name, email, type, summary }) {
  const t = getTransporter()
  if (!t) throw new Error('Email is not configured on the server yet')
  const inbox = process.env.CONTACT_TO || process.env.EMAIL_USER
  const who = type === 'trainer' ? 'trainer' : 'volunteer'
  await t.sendMail({
    from: `"StreetSmarter" <${process.env.EMAIL_USER}>`,
    to: email,
    bcc: inbox,
    replyTo: inbox,
    subject: type === 'trainer' ? 'We received your trainer application' : 'We received your volunteer application',
    text: `Hi ${name},\n\nThank you for signing up as a ${who} with StreetSmarter. We have your details and will write back to this email.\n\n${summary}\n\nStreetSmarter\nBecause no one taught us this stuff`,
  })
}

export async function sendBirthdayEmail({ to, age, when, steps, unsubscribeUrl }) {
  const t = getTransporter()
  if (!t) throw new Error('Email is not configured on the server yet')
  const lines = steps.length
    ? steps.map(step => `- ${step.title}${step.optional ? ' (if it applies)' : ''}\n  ${step.why}`).join('\n')
    : 'Open your checklist on the site for anything that applies at your age.'
  await t.sendMail({
    from: `"StreetSmarter" <${process.env.EMAIL_USER}>`,
    to,
    replyTo: process.env.CONTACT_TO || process.env.EMAIL_USER,
    subject: `You turn ${age} today`,
    text: `You turn ${age} today, ${when}.\n\nThese StreetSmarter steps unlock around this age:\n\n${lines}\n\nOpen your checklist: https://streetsmarter.in\n\nStop these emails: ${unsubscribeUrl}\n\nStreetSmarter\nBecause no one taught us this stuff`,
  })
}

export async function sendContactEmail({ name, email, message }) {
  const t = getTransporter()
  if (!t) throw new Error('Email is not configured on the server yet')
  await t.sendMail({
    from: `"StreetSmarter website" <${process.env.EMAIL_USER}>`,
    to: process.env.CONTACT_TO || process.env.EMAIL_USER,
    replyTo: email,
    subject: `New contact form message from ${name}`,
    text: `From: ${name} <${email}>\n\n${message}`,
  })
}
