import dayjs from 'dayjs'

export function getDueDate(feeSettings, year, month) {
  if (!feeSettings) return null

  if (feeSettings.due_type === 'fixed_day' && feeSettings.fixed_day) {
    return dayjs(`${year}-${String(month).padStart(2, '0')}-${String(feeSettings.fixed_day).padStart(2, '0')}`)
  }

  if (feeSettings.due_type === 'one_time' && feeSettings.one_time_date) {
    return dayjs(feeSettings.one_time_date)
  }

  return null
}

export function isOverdue(feeSettings, year, month) {
  const dueDate = getDueDate(feeSettings, year, month)
  if (!dueDate) return false
  return dayjs().isAfter(dueDate, 'day')
}

export function daysUntilDue(feeSettings, year, month) {
  const dueDate = getDueDate(feeSettings, year, month)
  if (!dueDate) return null
  return dueDate.diff(dayjs(), 'day')
}

export function showReminderButton(feeSettings, year, month) {
  const days = daysUntilDue(feeSettings, year, month)
  if (days === null) return false
  return days <= 2
}

export function buildWhatsAppReminder(studentName, amount, dueDate) {
  return `Hi! This is a reminder that the dance class fee of ₹${amount} for ${studentName} is due on ${dueDate.format('DD MMM YYYY')}. Please make the payment at your earliest convenience. Thank you! 🙏`
}
