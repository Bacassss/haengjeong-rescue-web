import { useState } from 'react'
import { api } from '../api'
import { Badge, Person, Card, ErrorBox, Modal, PageHead, Stat, Table, date, num, useApi, useApp, useModal, won } from '../ui'

const KIND_NAME = { join: '입사', exit: '퇴사' }

export default function Settlements() {
  const { scope, toast } = useApp()
  const [modal, open] = useModal()
  const [view, setView] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(null) // 정산 중이거나 기존 정산을 불러오는 행
  const on = !!scope.project_code
  const list = useApi(on ? '/api/settlements/periods' : null, { project_code: scope.project_code, work_month: scope.work_month, department_code: scope.department_code })

  const run = async (p, kind) => {
    await api.post(`/api/settlements/${p.participation_id}/calculate`, { kind })
    toast('정산했습니다.')
    list.reload()
    // 확인 창이 먼저 닫힌 뒤 결과 창을 연다(두 창이 겹치며 화면 스크롤 잠금이 풀리지 않게)
    setTimeout(() => setView({ p, kind }))
  }

  const calc = async (p, kind) => {
    setError(null)
    const key = `${p.participation_id}|${kind}`
    // 처음 정산은 바로 계산한다
    if (!p.settlements?.[kind]) {
      setBusy(key)
      try { await run(p, kind) } catch (e) { setError(e) } finally { setBusy(null) }
      return
    }
    // 다시 정산은 기존 금액을 덮어쓰고, 이 금액이 4대보험 자격상실신고(EX-02)의 퇴사 월 보수로 쓰이므로 기존 금액을 보여 주고 확인받는다
    setBusy(key)
    let cur = null
    try { cur = await api.get(`/api/settlements/${p.participation_id}`, { kind }) } catch { /* 기존 금액을 못 불러와도 확인은 받는다 */ }
    setBusy(null)
    open({
      title: `${p.name} ${KIND_NAME[kind]} 다시 정산`, danger: true,
      intro: [
        '다시 정산하면 지금 저장된 정산 금액을 새 계산 결과로 바꿉니다.',
        cur ? `지금 저장된 금액: 근무급 ${won(cur.base_pay)} · 주휴수당 ${won(cur.weekly_holiday_pay)} · 미사용 연차 ${won(cur.unused_annual_leave_pay)} · 예상 보수액 ${won(cur.expected_pay)}` : '지금 저장된 금액을 불러오지 못했습니다.',
        kind === 'exit' ? '퇴사 정산 금액은 4대보험 자격상실신고서의 퇴사 월 보수로 쓰입니다. 이미 신고했다면 신고 내용과 달라질 수 있습니다.' : null,
      ].filter(Boolean).join('\n'),
      submitLabel: '다시 정산',
      onSubmit: async () => { await run(p, kind); return false },
    })
  }

  // 상태 칸과 실행 칸을 나눠, 어떤 정산이 끝났는지 한눈에 보이고 실행 버튼은 한곳에 모이게 한다
  const applies = (r, kind) => (kind === 'join' ? r.joined : r.exited)
  const statusCell = (r, kind) => {
    if (!applies(r, kind)) return <span className="muted">대상 아님</span>
    const st = r.settlements?.[kind]
    return st
      ? <button className="btn sm ghost" onClick={() => setView({ p: r, kind })} aria-label={`${r.name} ${KIND_NAME[kind]} 정산 결과 보기`}><Badge v={st} /></button>
      : <Badge v="x" tone="yellow">정산 전</Badge>
  }
  const actionCell = (r) => (
    <div className="actions">
      {['join', 'exit'].filter((k) => applies(r, k)).map((k) => {
        const st = r.settlements?.[k]
        const working = busy === `${r.participation_id}|${k}`
        return <button key={k} className={`btn sm${st ? '' : ' primary'}`} disabled={!!busy} onClick={() => calc(r, k)}>{working ? '처리 중…' : `${st ? '다시 ' : ''}${KIND_NAME[k]} 정산`}</button>
      })}
    </div>
  )

  return (
    <>
      <PageHead tag="FN-14" title="중도 입·퇴사 정산" desc="전자출석과 서버 급여 규칙으로 일할 근무급·주휴·미사용 연차를 계산합니다. 퇴사 정산 금액은 4대보험 자격상실신고서의 퇴사 월 보수가 됩니다." />
      {!on && <div className="alert info">상단에서 사업을 선택하세요.</div>}
      <ErrorBox error={error} />
      {on && (
        <Card title={`${scope.work_month} 입·퇴사자`}>
          <Table {...list} rows={list.data} empty="이 달에 입사하거나 퇴사한 사람이 없습니다." columns={[
            { key: 'name', label: '성명', render: (r) => <Person name={r.name} /> },
            { key: 'department_code', label: '부서' },
            { key: 'p', label: '이달 근무 기간', render: (r) => `${date(r.period_start)} ~ ${date(r.period_end)}` },
            { key: 'rep', label: '대체 관계', render: (r) => (r.replaces ? '대신 들어옴' : r.replaced_by ? '대신 나감(후임 있음)' : '-') },
            { key: 'join', label: '입사 정산', sort: false, render: (r) => statusCell(r, 'join') },
            { key: 'exit', label: '퇴사 정산', sort: false, render: (r) => statusCell(r, 'exit') },
            { key: 'a', label: '정산 실행', sort: false, render: actionCell },
          ]} />
        </Card>
      )}
      {view && <SettlementView {...view} onClose={() => setView(null)} />}
      {modal}
    </>
  )
}

function SettlementView({ p, kind, onClose }) {
  const s = useApi(`/api/settlements/${p.participation_id}`, { kind })
  const d = s.data
  return (
    <Modal wide title={`${p.name} ${kind === 'join' ? '입사' : '퇴사'} 정산`} onClose={onClose}>
      <ErrorBox error={s.error} />
      {d && (
        <>
          {d.stale && <div className="alert warn">정산 뒤 참여 종료일이 바뀌었습니다. 다시 정산해야 4대보험 자격상실신고서에 쓸 수 있습니다.</div>}
          {d.snapshot.warnings.map((w) => <div key={w.code} className="alert info">{w.message}</div>)}
          <div className="grid grid-4" style={{ marginBottom: 16 }}>
            <Stat label="근무급" value={num(d.base_pay)} unit="원" hint={`${num(d.snapshot.worked_hours)}시간`} />
            <Stat label="주휴수당" value={num(d.weekly_holiday_pay)} unit="원" hint={`${num(d.snapshot.weekly_holiday_hours)}시간`} />
            <Stat label="미사용 연차" value={num(d.unused_annual_leave_pay)} unit="원" />
            <Stat label="예상 보수액" value={num(d.expected_pay)} unit="원" />
          </div>
          <div className="card">
            <Table rows={d.snapshot.weekly_holidays} empty="주휴 대상 주가 없습니다." columns={[
              { key: 'week_start', label: '주 시작' }, { key: 'attribution_date', label: '주휴 붙는 날' },
              { key: 'sd', label: '근무하기로 한 날', num: true, render: (r) => r.scheduled_days.length },
              { key: 'qualified', label: '만근', render: (r) => (r.qualified ? <Badge v="completed">충족</Badge> : <Badge v="absent">미충족</Badge>) },
              { key: 'hours', label: '주휴 시간', num: true },
            ]} />
          </div>
        </>
      )}
    </Modal>
  )
}
