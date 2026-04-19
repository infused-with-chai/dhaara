import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'

dayjs.extend(isoWeek)

export function formatDate(date) {
  return dayjs(date).format('DD MMM YYYY')
}

export function toDBDate(date) {
  return dayjs(date).format('YYYY-MM-DD')
}

export function currentYear() {
  return dayjs().year()
}

export function currentMonth() {
  return dayjs().month() + 1
}

export function getWeekRange() {
  const start = dayjs().startOf('isoWeek')
  const end = dayjs().endOf('isoWeek')
  return { start: start.format('YYYY-MM-DD'), end: end.format('YYYY-MM-DD') }
}

export function getMonthRange(year = currentYear(), month = currentMonth()) {
  const start = dayjs(`${year}-${String(month).padStart(2, '0')}-01`)
  return {
    start: start.format('YYYY-MM-DD'),
    end: start.endOf('month').format('YYYY-MM-DD'),
  }
}

export function yearOptions(yearsBack = 3) {
  const y = dayjs().year()
  return Array.from({ length: yearsBack }, (_, i) => {
    const yr = y - i
    return { value: String(yr), label: String(yr) }
  })
}
