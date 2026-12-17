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

function stepLines(steps) {
  return steps.map(step => `- ${step.title}${step.optional ? ' (if it applies to you)' : ''}\n  ${step.why}`).join('\n')
}

export async function sendReminderEmail({ to, subject, intro, steps, later, unsubscribeUrl }) {
  const t = getTransporter()
  if (!t) throw new Error('Email is not configured on the server yet')
  const now = steps?.length ? `You can start with these:\n\n${stepLines(steps)}\n\n` : ''
  const upcoming = later?.length ? `These open later, before your next birthday. We will write again when they do:\n\n${stepLines(later)}\n\n` : ''
  await t.sendMail({
    from: `"StreetSmarter" <${process.env.EMAIL_USER}>`,
    to,
    replyTo: process.env.CONTACT_TO || process.env.EMAIL_USER,
    subject,
    text: `${intro}\n\n${now}${upcoming}If you need a person today, these lines are free across India:\n112  Emergency\n1930  Cyber fraud\n1098  Childline, for anyone under 18\n1915  National Consumer Helpline\n\nYour checklist is here whenever you want it: https://streetsmarter.in\n\nYou can stop these notes any time: ${unsubscribeUrl}\n\nWith care,\nStreetSmarter\nBecause no one taught us this stuff`,
  })
}

export async function sendVotingEmail({ to, unsubscribeUrl }) {
  const t = getTransporter()
  if (!t) throw new Error('Email is not configured on the server yet')
  await t.sendMail({
    from: `"StreetSmarter" <${process.env.EMAIL_USER}>`,
    to,
    replyTo: process.env.CONTACT_TO || process.env.EMAIL_USER,
    subject: 'Your voting reminder',
    text: `This note is for you.\n\nYou can register as a voter, and you can check whether your name is already on the roll. Both are free, and you can do them when you are ready.\n\nRegister:\n- Fill Form 6 on the voters' portal or the Voter Helpline app.\n- Upload age proof, address proof and a photo.\n- Save the reference number to track it.\nhttps://voters.eci.gov.in\n\nCheck your name and your polling booth:\nhttps://electoralsearch.eci.gov.in\n\nThe short checklist is here whenever you want it:\nhttps://streetsmarter.in/blog/first-election-checklist\n\nYou can stop these notes any time: ${unsubscribeUrl}\n\nWith care,\nStreetSmarter\nBecause no one taught us this stuff`,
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
