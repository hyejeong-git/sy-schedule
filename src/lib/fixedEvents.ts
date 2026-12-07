import type { DateStr, FixedEvent, MonthlyNote } from '../types'

/** 매달 반복되는 고정 일정. 새 고정 일정은 여기에 추가한다. */
export const FIXED_EVENTS: FixedEvent[] = [
  { id: 'kidscafe', day: 1, icon: '🎪', title: '키즈카페 번호 확인', numberLabel: '키즈카페 번호' },
]

/** 그 날짜에 해당하는 고정 일정 */
export const fixedEventsOn = (date: DateStr): FixedEvent[] =>
  FIXED_EVENTS.filter((e) => Number(date.slice(8, 10)) === e.day)

export const noteId = (fixedId: string, date: DateStr) => `${fixedId}-${date.slice(0, 7)}`

/** 그 달에 적어 둔 번호 (없으면 빈 문자열) */
export function noteValue(notes: MonthlyNote[], fixedId: string, date: DateStr): string {
  return notes.find((n) => n.id === noteId(fixedId, date))?.value ?? ''
}

/** 이전 달 중 가장 최근에 적어 둔 번호 */
export function previousNote(notes: MonthlyNote[], fixedId: string, date: DateStr): MonthlyNote | undefined {
  const month = date.slice(0, 7)
  return notes
    .filter((n) => n.fixedId === fixedId && n.month < month && n.value)
    .sort((a, b) => b.month.localeCompare(a.month))[0]
}
