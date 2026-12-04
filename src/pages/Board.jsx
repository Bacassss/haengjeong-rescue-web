import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { ArrowRight, CalendarDays, CheckCircle2, CircleDashed, Clock3, PencilLine, XCircle } from 'lucide-react'
import { Alert, Badge, Bar, Card, PageHead, Stat, Table, dt, num, projName, today, useApi, useApp, useDeptNames } from '../ui'

// 제출 현황판 (인건비 담당자·시스템 관리자): 부서별 제출 상태와 승인 완료율, 이달 제출 일정.
// 부서 목록에 있는데 제출이 없으면 '미제출'로 본다. 제출 대상 부서 확정·독촉은 마감·독촉 화면에서 한다
const STATE = {
  none: ['미제출', 'yellow', CircleDashed],
  draft: ['작성 중', '', PencilLine],
  submitted: ['승인 대기', 'blue', Clock3],
  approved: ['승인', 'green', CheckCircle2],
  rejected: ['반려', 'red', XCircle],
}
const ORDER = ['none', 'draft', 'submitted', 'rejected', 'approved']
const BAR = { none: 'yellow', draft: 'gray', submitted: 'blue', approved: 'green', rejected: 'red' }
const DATES = [['request_date', '제출 요청일'], ['due_date', '제출 마감일'], ['final_reminder_date', '최종 독촉일'], ['payment_date', '지급일']]
const dday = (d) => {
  const n = Math.round((new Date(d) - new Date(today())) / 86400000)
  if (!Number.isFinite(n)) return '-'
  return n > 0 ? `D-${n}` : n === 0 ? '오늘' : `${-n}일 지남`
}

// 일정마다 제출 대상 부서 확정본을 불러온다. 일정이 바뀌지 않으면 다시 부르지 않고, 늦게 온 응답은 버린다
function useTargets(schedules) {
  const ids = schedules.map((s) => s.id).join(',')
  const [state, setState] = useState({ ids: null, map: {} })
  useEffect(() => {
    if (!ids) return
    let alive = true
    Promise.allSettled(schedules.map((s) => api.get(`/api/deadlines/${s.id}/submission-targets`))).then((res) => {
      if (!alive) return
      setState({ ids, map: Object.fromEntries(schedules.map((s, i) => [s.project_code, res[i].status === 'fulfilled' ? res[i].value : null])) })
    })
    return () => { alive = false }
  }, [ids]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!ids) return { map: {}, loading: false }
  return { map: state.ids === ids ? state.map : {}, loading: state.ids !== ids }
}

export default function Board() {
  const { scope } = useApp()
  const names = useDeptNames()
  const q = { project_code: scope.project_code, department_code: scope.department_code, work_month: scope.work_month }
  const subs = useApi('/api/submissions', q)
  const depts = useApi('/api/departments')
  const sched = useApi('/api/deadlines', { project_code: scope.project_code || undefined, work_month: scope.work_month })
  const schedules = Array.isArray(sched.data) ? sched.data.filter((x) => x.work_month === scope.work_month) : []
  const targets = useTargets(schedules)

  // 승인 완료율의 분모: 사업마다 확정된 제출 대상 부서. 확정 전인 사업은 활성 부서 전체를 쓰고 그 사실을 화면에 적는다
  const byKey = new Map((subs.data || []).map((s) => [`${s.project_code}|${s.department_code}`, s]))
  const active = (depts.data || []).filter((d) => d.is_active !== false && (!scope.project_code || d.project_code === scope.project_code) && (!scope.department_code || d.department_code === scope.department_code))
  const projects = [...new Set([...active.map((d) => d.project_code), ...(subs.data || []).map((s) => s.project_code), ...schedules.map((s) => s.project_code)])]
  const basis = projects.map((pc) => {
    const t = targets.map[pc]
    const confirmed = t && t.confirmed_revision !== null && t.confirmed_revision !== undefined
    const list = confirmed
      ? t.departments.filter((d) => d.confirmed_included && (!scope.department_code || d.department_code === scope.department_code)).map((d) => d.department_code)
      : [...new Set([...active.filter((d) => d.project_code === pc).map((d) => d.department_code), ...(subs.data || []).filter((s) => s.project_code === pc).map((s) => s.department_code)])]
    return { pc, confirmed, list, changed: confirmed && t.has_unconfirmed_changes, schedule: schedules.some((s) => s.project_code === pc) }
  })
  const rows = basis.flatMap(({ pc, list }) => list.map((department_code) => {
    const s = byKey.get(`${pc}|${department_code}`)
    return { id: `${pc}|${department_code}`, project_code: pc, department_code, state: s ? (STATE[s.latest.status] ? s.latest.status : 'draft') : 'none', sub: s, rows: s?.rows ?? null, open_issues: s?.open_issues ?? null }
  })).sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state))
  // 확정 대상에서 빠졌지만 제출이 있는 부서는 분모에 넣지 않고 따로 알린다
  const outside = (subs.data || []).filter((s) => basis.some((b) => b.pc === s.project_code && b.confirmed) && !rows.some((r) => r.id === `${s.project_code}|${s.department_code}`))
  const count = (st) => rows.filter((r) => r.state === st).length
  const total = rows.length
  const rate = total ? Math.round((count('approved') / total) * 100) : 0
  const loading = subs.loading || depts.loading || sched.loading || targets.loading
  const allConfirmed = basis.length > 0 && basis.every((b) => b.confirmed)
  const someConfirmed = basis.some((b) => b.confirmed)
  const basisText = allConfirmed
    ? `분모: 마감·독촉에서 확정한 제출 대상 ${total}개 부서`
    : someConfirmed
      ? `분모: 확정한 사업은 제출 대상 부서, 확정 전인 사업(${basis.filter((b) => !b.confirmed).map((b) => projName(names, b.pc)).join(', ')})은 활성 부서 전체 · 합계 ${total}개 부서`
      : `분모: 제출 대상 부서가 아직 확정되지 않아 활성 부서 전체 ${total}곳`

  return (
    <>
      <PageHead title="제출 현황판" desc={`${scope.project_code ? projName(names, scope.project_code) : '전체 사업'} · ${scope.work_month} 부서별 제출 상태입니다. 독촉·제출 대상 확정은 마감·독촉에서 합니다.`}>
        <Link to="/deadlines" className="btn">마감·독촉으로<ArrowRight size={15} /></Link>
      </PageHead>
      {subs.error && <Alert type={subs.error.status === 403 ? 'warn' : 'error'}>{subs.error.status === 403 ? '지금 계정으로는 제출 현황을 볼 수 없습니다.' : subs.error.message}</Alert>}
      {!loading && (
        <Alert type={allConfirmed ? 'info' : 'warn'}>
          {basisText}.{!allConfirmed && ' 마감·독촉에서 제출 대상 부서를 확정하면 확정 대상 기준으로 계산합니다.'}
          {basis.some((b) => b.changed) && ' 확정한 뒤 바뀐 대상이 있어 다시 확정이 필요합니다.'}
          {outside.length > 0 && `\n제출 대상에서 제외된 부서의 제출 ${outside.length}건은 완료율에 넣지 않았습니다.`}
        </Alert>
      )}
      <div className="grid grid-4">
        <Stat icon={CheckCircle2} tone="green" label="승인 완료율" value={rate} unit="%" loading={loading} hint={`승인 ${count('approved')} / 대상 ${total}개 부서`} />
        <Stat icon={Clock3} label="승인 대기" value={count('submitted')} unit="곳" loading={loading} attn={count('submitted') > 0} />
        <Stat icon={CircleDashed} tone="yellow" label="미제출 · 작성 중" value={count('none') + count('draft')} unit="곳" loading={loading} hint={`미제출 ${count('none')} · 작성 중 ${count('draft')}`} />
        <Stat icon={XCircle} tone="gray" label="반려" value={count('rejected')} unit="곳" loading={loading} attn={count('rejected') > 0} />
      </div>
      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <Card title="상태별 부서" count={total} pad>
          <Bar parts={ORDER.map((st) => [count(st), BAR[st], STATE[st][0]])} />
          <div className="legend">{ORDER.map((st) => <span key={st}><i className={`bar-${BAR[st]}`} />{STATE[st][0]} <b>{count(st)}</b></span>)}</div>
        </Card>
        <Card title="제출 일정" actions={<CalendarDays size={18} className="muted" />} pad>
          {sched.loading ? <div className="skel" style={{ width: '70%' }} /> : !schedules.length ? (
            <p className="muted">{scope.work_month} 제출 일정이 등록되지 않았습니다. <Link to="/deadlines">마감·독촉</Link>에서 등록합니다.</p>
          ) : schedules.map((s) => (
            <dl key={s.id} className="dl" style={{ marginBottom: 8 }}>
              {schedules.length > 1 && <><dt>사업</dt><dd><b>{projName(names, s.project_code)}</b></dd></>}
              {DATES.map(([k, l]) => <Fragment key={k}><dt>{l}</dt><dd>{s[k]} <span className="muted">({dday(s[k])})</span></dd></Fragment>)}
            </dl>
          ))}
        </Card>
      </div>
      <Card title="부서별 제출 상태" count={total}>
        <Table
          loading={loading}
          error={depts.error && !subs.data ? depts.error : null}
          rows={rows}
          empty="이 범위에 부서가 없습니다."
          columns={[
            !scope.project_code && { key: 'project_code', label: '사업' },
            { key: 'department_code', label: '부서' },
            { key: 'state', label: '상태', render: (r) => <Badge v="x" tone={STATE[r.state][1]}>{STATE[r.state][0]}</Badge> },
            { key: 'v', label: '차수', render: (r) => (r.sub ? `${r.sub.latest.version}차` : '-') },
            { key: 'rows', label: '인원', num: true, render: (r) => num(r.rows) },
            { key: 'open_issues', label: '미해결 오류', num: true, render: (r) => (r.open_issues ? <span style={{ color: 'var(--danger)' }}>{r.open_issues}</span> : r.sub ? 0 : '-') },
            { key: 'at', label: '제출 시각', render: (r) => dt(r.sub?.latest.submitted_at) },
          ].filter(Boolean)}
        />
      </Card>
    </>
  )
}
