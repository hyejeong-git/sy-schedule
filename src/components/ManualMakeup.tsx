import { useState } from 'react'
import { format } from 'date-fns'
import type { Academy, DateStr } from '../types'
import type { Data } from '../lib/useData'
import { newId } from '../lib/useData'
import { fromStr } from '../lib/dates'

/**
 * 보강 수업을 저장한다. 같은 학원·같은 날짜의 보강이 이미 있으면 시간만 바꾼다.
 * 원래 수업일의 결석 처리는 하지 않는다. (결석과 함께 하려면 달력의 '보강' 버튼을 쓴다)
 */
export async function saveMakeup(data: Data, academyId: string, date: DateStr, time: string) {
  const existing = data.sessions.find((s) => s.academyId === academyId && s.date === date && s.status === 'makeup')
  await data.put('sessions', {
    id: existing?.id ?? newId(),
    academyId,
    date,
    status: 'makeup',
    ...(time ? { time } : {}),
  })
}

/** 학원·날짜·시간을 직접 정해 보강 수업을 추가하는 입력 폼 */
export default function ManualMakeupForm({
  academies,
  initialAcademyId,
  initialDate,
  onSave,
}: {
  academies: Academy[]
  initialAcademyId?: string
  initialDate: DateStr
  onSave: (academyId: string, date: DateStr, time: string) => void | Promise<void>
}) {
  const [academyId, setAcademyId] = useState(initialAcademyId ?? academies[0]?.id ?? '')
  const [date, setDate] = useState(initialDate)
  const [time, setTime] = useState('')
  const [busy, setBusy] = useState(false)

  if (academies.length === 0) return <p className="hint">먼저 학원 탭에서 학원을 추가해 주세요.</p>

  return (
    <div className="form">
      <label>학원
        <select value={academyId} onChange={(e) => setAcademyId(e.target.value)}>
          {academies.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </label>
      <label>보강 날짜
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label>시간 (선택)
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </label>
      <p className="hint">
        {date ? `${format(fromStr(date), 'M월 d일')} ` : ''}보강 수업이 달력에 추가돼요. 원래 수업일은 그대로 두고 보강만 추가하며,
        N회 수업마다 내는 학원은 납부일 계산에 이 보강이 1회로 세어져요.
      </p>
      <button
        className="primary"
        disabled={!academyId || !date || busy}
        onClick={async () => {
          setBusy(true)
          await onSave(academyId, date, time)
          setBusy(false)
        }}
      >
        저장
      </button>
    </div>
  )
}
