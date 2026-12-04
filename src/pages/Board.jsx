import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { AlertTriangle, ArrowRight, CalendarDays, Landmark } from 'lucide-react'
import { Alert, Badge, Card, Empty, ErrorBox, Modal, PageHead, dt, num, projName, today, useApi, useApp, useDeptNames, useUrlState } from '../ui'
import { canEdit } from '../roles'

// 제출 현황판 (인건비 담당자·시스템 관리자·조회자): 승인 완료율, 상태별 부서 수, 제출 일정, 부서별 카드.
// 부서 목록에 있는데 제출이 없으면 '미제출'로 본다. 제출 대상 부서 확정·독촉은 마감·독촉 화면에서 한다
// 상태: [이름, 배지 색]. 상태 색 띠는 CSS 의 .bd-<상태>
const STATE = {
  none: ['미제출', 'yellow'],
  draft: ['작성 중', ''],
  submitted: ['승인 대기', 'blue'],
  approved: ['승인 완료', 'green'],
  rejected: ['반려', 'red'],
}
const FILTERS = ['none', 'draft', 'submitted', 'approved', 'rejected']
const ORDER = ['rejected', 'none', 'draft', 'submitted', 'approved'] // 손이 필요한 부서가 앞에 온다
const DATES = [['request_date', '자료 요청'], ['due_date', '제출 마감'], ['final_reminder_date', '최종 독촉'], ['payment_date', '급여 지급']]
const dayDiff = (d) => Math.round((new Date(d) - new Date(today())) / 86400000)
const dday = (n) => (!Number.isFinite(n) ? '-' : n > 0 ? `D-${n}` : n === 0 ? 'D-day' : `${-n}일 지남`)
const shortDay = (d) => {
  const x = new Date(`${d}T00:00:00`)
  return Number.isNaN(x.getTime()) ? '-' : `${x.getMonth() + 1}/${x.getDate()} (${'일월화수목금토'[x.getDay()]})`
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

function Gauge({ rate }) {
  return (
    <svg className="bd-gauge" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="50" className="track" />
      {rate > 0 && <circle cx="60" cy="60" r="50" className="fill" pathLength="100" strokeDasharray={`${rate} 100`} transform="rotate(-90 60 60)" />}
      <text x="60" y="61">{rate}%</text>
    </svg>
  )
}

// 날짜 기준 일정표. 오늘 이후 첫 단계를 '다음 단계'로 강조한다
function Timeline({ schedule }) {
  const days = DATES.map(([k]) => dayDiff(schedule[k]))
  const now = days.findIndex((n) => n >= 0)
  return (
    <ol className="bd-line">
      {DATES.map(([k, label], i) => (
        <li key={k} className={i === now ? 'now' : days[i] < 0 ? 'past' : ''} aria-current={i === now ? 'step' : undefined}>
          <span className="dot" aria-hidden="true">{i + 1}</span>
          <b>{label}</b>
          <span>{shortDay(schedule[k])}</span>
          <small>{dday(days[i])}</small>
        </li>
      ))}
    </ol>
  )
}

function DeptDrawer({ row, month, edit, onClose }) {
  const detail = useApi(row.sub ? `/api/submissions/${row.sub.id}` : null)
  const versions = [...(detail.data?.versions || [])].sort((a, b) => b.version - a.version)
  return (
    <Modal wide title={row.name} sub={`${row.project} · ${month}`} onClose={onClose} footer={<>
      <button type="button" className="btn" onClick={onClose}>닫기</button>
      {row.sub ? <Link className="btn primary" to={`/submissions?open=${row.sub.id}`}>제출 상세 보기<ArrowRight size={15} /></Link>
        : edit && <Link className="btn primary" to="/deadlines">마감·독촉으로<ArrowRight size={15} /></Link>}
    </>}>
      <div className="bd-drawer">
        <Badge v="x" tone={STATE[row.state][1]}>{STATE[row.state][0]}</Badge>
        {!row.sub ? <p className="muted">{month} 업무월에 접수된 제출이 없습니다.</p> : (
          <>
            <dl className="dl">
              <dt>최신 차수</dt><dd>{row.sub.latest.version}차</dd>
              <dt>제출 시각</dt><dd>{dt(row.sub.latest.submitted_at)}</dd>
              <dt>인원</dt><dd>{num(row.sub.rows)}명</dd>
              <dt>미해결 오류</dt><dd className={row.sub.open_issues ? 'bd-bad' : ''}>{num(row.sub.open_issues)}건</dd>
            </dl>
            <h3>제출 이력</h3>
            <ErrorBox error={detail.error} />
            {detail.loading && <div className="skel" style={{ width: '60%' }} />}
            <ol className="bd-hist">
              {versions.map((v) => (
                <li key={v.id} className={`bd-${STATE[v.status] ? v.status : 'draft'}`}>
                  <b>{v.version}차 · {(STATE[v.status] || STATE.draft)[0]}</b>
                  <span>{v.submitted_at ? `${dt(v.submitted_at)} 제출` : `${dt(v.created_at)} 작성`}{v.locked ? ' · 잠금' : ''}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </Modal>
  )
}

export default function Board() {
  const { scope, user } = useApp()
  const edit = canEdit(user.role)
  const names = useDeptNames()
  const [filter, setFilter] = useUrlState('state')
  const [openId, setOpenId] = useState(null)
  const close = useCallback(() => setOpenId(null), [])
  const q = { project_code: scope.project_code, department_code: scope.department_code, work_month: scope.work_month }
  const subs = useApi('/api/submissions', q)
  const bank = useApi('/api/changes', { ...q, field: 'bank_account', confirmed: false })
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
  // 화면에는 부서·사업 이름만 쓴다 (코드는 보이지 않는다)
  const nameBy = new Map((depts.data || []).map((d) => [`${d.project_code}|${d.department_code}`, d.department_name]))
  const projectName = (pc) => names?.projects?.get(pc) ?? '사업명 미등록'
  const rows = basis.flatMap(({ pc, list }) => list.map((department_code) => {
    const id = `${pc}|${department_code}`
    const s = byKey.get(id)
    const target = targets.map[pc]?.departments?.find((d) => d.department_code === department_code)
    const name = nameBy.get(id) ?? target?.department_name ?? (department_code === pc ? '부서 미지정' : '부서명 미등록')
    return { id, name, project: projectName(pc), state: s ? (STATE[s.latest.status] ? s.latest.status : 'draft') : 'none', sub: s }
  })).sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || a.name.localeCompare(b.name, 'ko'))
  // 확정 대상에서 빠졌지만 제출이 있는 부서는 분모에 넣지 않고 따로 알린다
  const outside = (subs.data || []).filter((s) => basis.some((b) => b.pc === s.project_code && b.confirmed) && !rows.some((r) => r.id === `${s.project_code}|${s.department_code}`))
  const count = (st) => rows.filter((r) => r.state === st).length
  const total = rows.length
  const rate = total ? Math.round((count('approved') / total) * 100) : 0
  const targetsFailed = !targets.loading && schedules.some((x) => targets.map[x.project_code] === null)
  const loading = subs.loading || depts.loading || sched.loading || targets.loading
  const allConfirmed = basis.length > 0 && basis.every((b) => b.confirmed)
  const someConfirmed = basis.some((b) => b.confirmed)
  const basisText = allConfirmed
    ? `분모: 마감·독촉에서 확정한 제출 대상 ${total}개 부서`
    : someConfirmed
      ? `분모: 확정한 사업은 제출 대상 부서, 확정 전인 사업(${basis.filter((b) => !b.confirmed).map((b) => projName(names, b.pc)).join(', ')})은 활성 부서 전체 · 합계 ${total}개 부서`
      : `분모: 제출 대상 부서가 아직 확정되지 않아 활성 부서 전체 ${total}곳`

  const failed = subs.error || depts.error
  const issueRows = (subs.data || []).filter((x) => x.open_issues > 0)
  const issues = issueRows.reduce((n, x) => n + x.open_issues, 0)
  const banks = Array.isArray(bank.data) ? bank.data.length : 0
  const shown = STATE[filter] ? rows.filter((r) => r.state === filter) : rows
  const open = rows.find((r) => r.id === openId)
  // 일정 날짜가 같은 사업은 일정표 하나로 묶는다
  const lines = [...schedules.reduce((m, x) => { const k = DATES.map(([d]) => x[d]).join(); return m.set(k, [...(m.get(k) || []), x]) }, new Map()).values()]

  return (
    <>
      <PageHead title="제출 현황판" desc={`${scope.project_code ? projName(names, scope.project_code) : '전체 사업'} · ${scope.work_month} 부서별 제출·승인 상태를 한 화면에서 확인합니다.`}>
        {edit && <Link to="/deadlines" className="btn">마감·독촉으로<ArrowRight size={15} /></Link>}
      </PageHead>
      {failed && <Alert type={failed.status === 403 ? 'warn' : 'error'}>{failed.status === 403 ? '지금 계정으로는 제출 현황을 볼 수 없습니다.' : failed.message}</Alert>}
      {!failed && (loading ? <div className="card card-body" aria-busy="true"><div className="skel" style={{ width: '70%' }} /></div> : (
        <>
          <div className="bd-top">
            <section className="card bd-rate" aria-label={`승인 완료율 ${rate}%, 승인 ${count('approved')} / 대상 ${total}개 부서`}>
              <Gauge rate={rate} />
              <div>
                <span>승인 완료율</span>
                <b>승인 {count('approved')} / 대상 {total}개 부서</b>
                <small>{allConfirmed ? '확정' : someConfirmed ? '일부 사업 확정 전' : '대상 확정 전'}</small>
              </div>
            </section>
            {FILTERS.map((st) => (
              <button key={st} type="button" className={`card bd-count bd-${st}`} aria-pressed={filter === st} onClick={() => setFilter(filter === st ? '' : st)}>
                <span><i aria-hidden="true" />{STATE[st][0]}</span>
                <b>{count(st)}</b>
                <small>개 부서 · {filter === st ? '전체 보기' : '눌러서 보기'}</small>
              </button>
            ))}
          </div>
          <p className={`bd-basis${allConfirmed ? '' : ' warn'}`}>
            {basisText}.{!allConfirmed && ' 마감·독촉에서 제출 대상 부서를 확정하면 확정 대상 기준으로 계산합니다.'}
            {targetsFailed && ' 일부 사업은 제출 대상을 불러오지 못했습니다.'}
            {basis.some((b) => b.changed) && ' 확정한 뒤 바뀐 대상이 있어 다시 확정이 필요합니다.'}
            {outside.length > 0 && ` 제출 대상에서 제외된 부서의 제출 ${outside.length}건은 완료율에 넣지 않았습니다.`}
          </p>
        </>
      ))}

      <Card title={<><CalendarDays size={18} aria-hidden="true" />{scope.work_month} 제출 일정</>} pad>
        {sched.loading ? <div className="skel" style={{ width: '70%' }} /> : sched.error ? <ErrorBox error={sched.error} /> : !schedules.length ? (
          <p className="muted">{scope.work_month} 제출 일정이 등록되지 않았습니다.{edit && <> <Link to="/deadlines">마감·독촉</Link>에서 등록합니다.</>}</p>
        ) : lines.map((group) => (
          <div key={group[0].id} className="bd-sched">
            {(lines.length > 1 || group.length > 1) && <h3>{group.map((x) => projectName(x.project_code)).join(' · ')}</h3>}
            <Timeline schedule={group[0]} />
          </div>
        ))}
        {schedules.length > 0 && <p className="bd-note">날짜 기준 일정입니다. 실제 제출·승인·지급 완료 여부와는 별개입니다.</p>}
      </Card>

      {banks > 0 && (
        <div className="bd-banner">
          <Landmark size={18} aria-hidden="true" />
          <p><b>계좌 변경을 확인하지 않은 참여자 {banks}명</b> 확인 전까지 급여 지급이 차단됩니다.</p>
          <Link className="btn sm" to="/changes?field=bank_account&confirmed=false">{edit ? '확인하기' : '내용 보기'}</Link>
        </div>
      )}
      {issues > 0 && (
        <div className="bd-banner">
          <AlertTriangle size={18} aria-hidden="true" />
          <p><b>미해결 검증 오류 {issues}건</b> {issueRows.length}개 부서의 제출에 남아 있습니다.</p>
          {edit && <Link className="btn sm" to="/validation">확인하기</Link>}
        </div>
      )}

      {!failed && !loading && (
        <section className="bd-depts" aria-labelledby="bd-depts-title">
          <h2 id="bd-depts-title">부서별 제출 현황 <span aria-live="polite">{STATE[filter] ? `${STATE[filter][0]} ${shown.length}개` : `전체 ${total}개`}</span>
            {STATE[filter] && <button type="button" className="btn sm" onClick={() => setFilter('')}>전체 보기</button>}</h2>
          {!shown.length ? <div className="card"><Empty title={STATE[filter] ? '해당 상태의 부서가 없습니다.' : '이 범위에 부서가 없습니다.'} /></div> : (
            <ul>
              {shown.map((r) => (
                <li key={r.id}>
                  <button type="button" className={`card bd-dept bd-${r.state}`} aria-haspopup="dialog" onClick={() => setOpenId(r.id)}>
                    <b>{r.name}</b>
                    {!scope.project_code && <small>{r.project}</small>}
                    <span className="st">{STATE[r.state][0]}{r.sub && ` · ${r.sub.latest.version}차`}</span>
                    <span className="meta">
                      <span>{r.sub ? `${num(r.sub.rows)}명` : '인원 -'}</span>
                      <span className={r.sub?.open_issues ? 'bd-bad' : ''}>{r.sub ? `미해결 오류 ${num(r.sub.open_issues)}` : '미해결 오류 -'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {open && <DeptDrawer row={open} month={scope.work_month} edit={edit} onClose={close} />}
    </>
  )
}
