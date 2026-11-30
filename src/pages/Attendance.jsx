import { useState } from 'react'
import { api } from '../api'
import { Alert, Badge, Person, Card, ErrorBox, LABEL, PageHead, Table, Tabs, num, today, useApi, useApp, useModal, useUrlState } from '../ui'

const KINDS = ['present', 'early_leave', 'annual_leave', 'absent']
const kindName = (k) => LABEL[k][0]
// 받침이 있으면 '으로', 없거나 ㄹ 받침이면 '로' (출근으로, 조퇴로, 결근으로)
const ro = (w) => {
  const c = w.charCodeAt(w.length - 1) - 0xac00
  const jong = c >= 0 && c <= 11171 ? c % 28 : 0
  return jong && jong !== 8 ? '으로' : '로'
}
const WEEKDAY = '일월화수목금토'
const weekendNote = (d) => {
  const w = new Date(`${d}T00:00:00`).getDay()
  return w === 0 || w === 6 ? `\n선택한 날짜(${d})는 ${WEEKDAY[w]}요일입니다. 근무일이 맞는지 확인하세요.` : ''
}

export default function Attendance() {
  const { scope, toast } = useApp()
  const [modal, open] = useModal()
  const [tab, setTab] = useUrlState('tab', 'daily')
  const [day, setDay] = useState(today())
  const [error, setError] = useState(null)
  // 전원 출근 진행 상황: { done, total, failed: [{ name, msg }], running }
  const [bulk, setBulk] = useState(null)
  const q = { project_code: scope.project_code, department_code: scope.department_code }
  const daily = useApi(tab === 'daily' ? '/api/attendance/daily' : null, { ...q, work_date: day })
  const people = useApi(tab === 'daily' ? '/api/participants' : null, { ...q, as_of: day, status: 'active' })
  const monthly = useApi(tab === 'monthly' ? '/api/attendance/monthly' : null, { ...q, work_month: scope.work_month })
  // 월별 집계에는 주민번호가 없어 같은 이름을 구분할 수 없으므로, 그달 참여자 목록과 맞춰 주민번호 앞자리를 붙인다
  const monthPeople = useApi(tab === 'monthly' ? '/api/participants' : null, { ...q, work_month: scope.work_month })
  const rrnByPid = Object.fromEntries((monthPeople.data || []).map((p) => [p.participation_id, p.resident_num_masked]))

  // 참여자 목록에 그날 기록을 합쳐 한 화면에서 입력
  const byPid = Object.fromEntries((daily.data || []).map((a) => [a.participation_id, a]))
  const rows = (people.data || []).map((p) => ({ ...p, rec: byPid[p.participation_id] }))
  const running = !!bulk?.running

  // 마감 후 정정은 사유가 필요하다(서버가 422로 알려 준다)
  const askReason = (rec, body, after) => open({
    title: '마감 후 정정', intro: '마감이 지난 출결을 바꾸려면 사유가 필요합니다.', fields: [{ name: 'reason', label: '정정 사유', required: true, type: 'textarea' }],
    onSubmit: async (v) => { await api.patch(`/api/attendance/${rec.id}`, { ...body, reason: v.reason }); daily.reload(); after?.(); return false },
  })

  // 저장한 뒤 무엇이 저장됐는지 알리고, 이전 기록이 있었으면 되돌릴 수 있게 한다.
  // 서버에 출결 삭제 기능이 없어 처음 입력한 기록은 '미입력'으로 되돌릴 수 없다.
  const notifySaved = (p, kind, prev) => {
    const msg = `${p.name} · ${day} ${kindName(kind)}${ro(kindName(kind))} 저장했습니다.`
    if (prev && prev.kind !== kind) {
      const body = { kind: prev.kind, ...(prev.kind === 'early_leave' ? { early_leave_hours: prev.early_leave_hours } : {}) }
      return toast(msg, undefined, {
        label: `${kindName(prev.kind)}${ro(kindName(prev.kind))} 되돌리기`,
        run: async () => {
          try {
            await api.patch(`/api/attendance/${prev.id}`, body)
            daily.reload()
            toast(`${p.name} · ${kindName(prev.kind)}${ro(kindName(prev.kind))} 되돌렸습니다.`)
          } catch (e) {
            if (e.status === 422) askReason(prev, body)
            else toast(e.message, 'error')
          }
        },
      })
    }
    toast(prev ? msg : `${msg} 미입력으로는 되돌릴 수 없으니, 잘못 눌렀다면 같은 줄에서 맞는 상태를 누르세요.`)
  }

  const save = async (p, kind) => {
    setError(null)
    const prev = p.rec
    try {
      if (prev) await api.patch(`/api/attendance/${prev.id}`, { kind })
      else await api.post('/api/attendance', { participation_id: p.participation_id, work_date: day, kind })
      daily.reload()
      notifySaved(p, kind, prev)
    } catch (e) {
      if (prev && e.status === 422) askReason(prev, { kind }, () => notifySaved(p, kind, prev))
      else setError(e)
    }
  }

  const set = (p, kind) => {
    if (p.rec?.kind === kind && kind !== 'early_leave') return // 같은 상태를 다시 누르면 아무것도 하지 않는다
    if (kind === 'early_leave') return early(p)
    // 결근은 인정 근무시간과 급여에서 빠지므로 한 번 더 확인한다
    if (kind === 'absent') return open({
      title: `${p.name} 결근 저장`, danger: true,
      intro: `${day} 출결을 결근으로 저장합니다.\n결근한 날은 인정 근무시간과 급여 계산에서 빠집니다.${weekendNote(day)}`,
      submitLabel: '결근으로 저장',
      // 확인 창이 닫힌 다음 저장한다. 저장 중 '마감 후 정정' 사유 창이 떠야 할 때 확인 창 닫기에 함께 닫히지 않게 하려는 것.
      onSubmit: async () => { setTimeout(() => save(p, kind)); return false },
    })
    save(p, kind)
  }

  const early = (p) => open({
    title: `${p.name} 조퇴`, fields: [{ name: 'early_leave_hours', label: '일찍 퇴근한 시간', type: 'number', step: '0.5', required: true, hint: '예: 1.5 (시간 단위)' }, ...(p.rec ? [{ name: 'reason', label: '정정 사유 (마감 후 필수)' }] : [])],
    onSubmit: async (v) => {
      const body = { kind: 'early_leave', early_leave_hours: v.early_leave_hours }
      if (p.rec) await api.patch(`/api/attendance/${p.rec.id}`, { ...body, reason: v.reason || null })
      else await api.post('/api/attendance', { ...body, participation_id: p.participation_id, work_date: day })
      daily.reload()
      return `${p.name} · ${day} 조퇴로 저장했습니다.`
    },
  })

  // 한 명씩 차례로 저장하고 진행 상황을 보여 준다. 실패해도 멈추지 않고 끝에 모아서 알린다(로그인 만료면 멈춤).
  const runAll = async (todo, workDate) => {
    const failed = []
    setBulk({ done: 0, total: todo.length, failed, running: true })
    let done = 0
    for (const p of todo) {
      try {
        await api.post('/api/attendance', { participation_id: p.participation_id, work_date: workDate, kind: 'present' })
      } catch (e) {
        failed.push({ name: p.name, msg: e.message })
        if (e.status === 401) break
      }
      done += 1
      setBulk({ done, total: todo.length, failed: [...failed], running: true })
    }
    setBulk({ done, total: todo.length, failed, running: false, day: workDate })
    daily.reload()
  }

  const markAll = () => {
    const todo = rows.filter((r) => !r.rec)
    const workDate = day
    open({
      title: '미입력자 전원 출근', danger: true,
      intro: `${workDate} 출결을 입력하지 않은 ${num(todo.length)}명을 모두 '출근'으로 저장합니다.\n저장한 뒤에는 조퇴·연차·결근으로 바꿀 수는 있지만 '미입력'으로 되돌릴 수 없습니다.${weekendNote(workDate)}`,
      submitLabel: `${num(todo.length)}명 출근으로 저장`,
      onSubmit: async () => { runAll(todo, workDate); return false },
    })
  }

  const saved = bulk && bulk.done - bulk.failed.length
  return (
    <>
      <PageHead tag="FN-12" title="전자출석" desc="우리 부서에 배치된 참여자의 출결을 날짜별로 입력합니다." />
      <Tabs value={tab} onChange={setTab} tabs={[['daily', '일별 입력'], ['monthly', '월별 집계']]} />
      <ErrorBox error={error || daily.error} />
      {bulk && (bulk.running
        ? <Alert type="info">출근으로 저장하는 중입니다… {num(bulk.done)} / {num(bulk.total)}명 (이 화면을 닫지 마세요)</Alert>
        : (
          <Alert type={bulk.failed.length ? 'warn' : 'success'}>
            {`${bulk.day} · ${num(saved)}명을 출근으로 저장했습니다.`}
            {bulk.failed.length > 0 && `\n${num(bulk.failed.length)}명은 저장하지 못했습니다: ${bulk.failed.slice(0, 10).map((f) => `${f.name}(${f.msg})`).join(', ')}${bulk.failed.length > 10 ? ` 외 ${bulk.failed.length - 10}명` : ''}`}
            {bulk.done < bulk.total && `\n로그인이 만료되어 ${num(bulk.total - bulk.done)}명은 시도하지 못했습니다. 다시 로그인한 뒤 이어서 저장하세요.`}
            {' '}<button type="button" className="btn sm ghost" onClick={() => setBulk(null)}>닫기</button>
          </Alert>
        ))}
      {tab === 'daily' ? (
        <Card title={<input type="date" className="input" value={day} disabled={running} onChange={(e) => setDay(e.target.value)} aria-label="근무일" />}
          actions={<>
            <span className="muted">입력 {daily.data?.length ?? 0} / {rows.length}명</span>
            <button className="btn primary sm" disabled={running || !rows.some((r) => !r.rec)} onClick={markAll}>미입력자 전원 출근</button>
          </>}>
          <Table {...people} rows={rows} empty="이 날짜에 재직 중인 참여자가 없습니다." columns={[
            // 같은 이름·같은 부서가 여럿 있어 주민번호 앞자리(생년월일·성별)로 구분한다
            { key: 'name', label: '성명', render: (r) => <Person name={r.name} sub={r.resident_num_masked} /> },
            { key: 'department_code', label: '부서' },
            { key: 'contract_hours', label: '계약', num: true, render: (r) => (r.contract_hours == null ? "-" : `${r.contract_hours}시간`) },
            { key: 'st', label: '출결 상태', render: (r) => (r.rec ? <Badge v={r.rec.kind} /> : <span className="muted">미입력</span>) },
            { key: 'h', label: '인정 근무시간', num: true, render: (r) => (r.rec ? `${num(r.rec.recognized_hours)}시간` : '-') },
            { key: 'a', label: '출결 입력', render: (r) => (
              <div className="actions">
                {KINDS.map((k) => (
                  <button key={k} className={`btn sm${r.rec?.kind === k ? ' primary' : ''}`} disabled={running} aria-pressed={r.rec?.kind === k} onClick={() => set(r, k)}>{LABEL[k][0]}</button>
                ))}
              </div>) },
          ]} />
        </Card>
      ) : (
        <Card title={`${scope.work_month} 월별 집계`}>
          <Table {...monthly} rows={monthly.data} empty="이 달 출결 기록이 없습니다." columns={[
            { key: 'name', label: '성명', render: (r) => <Person name={r.name} sub={rrnByPid[r.participation_id]} /> }, { key: 'department_code', label: '부서' },
            { key: 'work_days', label: '근무일', num: true, render: (r) => `${num(r.work_days)}일` }, { key: 'recognized_hours', label: '인정 근무시간', num: true, render: (r) => `${num(r.recognized_hours)}시간` },
            { key: 'early_leave_hours', label: '조퇴 시간', num: true, render: (r) => `${num(r.early_leave_hours)}시간` }, { key: 'annual_leave_days', label: '연차', num: true, render: (r) => `${num(r.annual_leave_days)}일` }, { key: 'absent_days', label: '결근', num: true, render: (r) => `${num(r.absent_days)}일` },
          ]} />
        </Card>
      )}
      {modal}
    </>
  )
}
