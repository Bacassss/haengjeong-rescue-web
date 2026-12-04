// 역할별로 보이는 화면과 할 수 있는 일. 권한은 서버가 최종 판단하고, 여기서는 쓸 수 없는 메뉴·버튼을 감춰 헛걸음(403)을 막는다.
// 서버 시연 설정 ADMIN_ALL_ROLES 가 켜져 있어 시스템 관리자도 부서 담당자·부서장 기능(제출·승인)을 쓸 수 있다.
export const STAFF = 'department_staff'
export const HEAD = 'department_head'
export const OFFICER = 'payroll_officer'
export const ADMIN = 'system_admin'

export const isDeptRole = (role) => role === STAFF || role === HEAD
// 우리 부서 자료 입력·업로드·임시저장·제출
export const canSubmit = (role) => role === STAFF || role === ADMIN
// 제출본 승인·반려
export const canApprove = (role) => role === HEAD || role === ADMIN

// 로그인 직후 처음 보는 화면
export const homeOf = (role) => (role === STAFF ? '/submissions' : role === HEAD ? '/approvals' : '/')

// 사이드바 묶음과 화면 경로. 순서대로 보인다
const OFFICE = [
  ['업무', ['/', '/participants']],
  ['자료 취합·검증', ['/submissions', '/ingest', '/validation', '/changes']],
  ['인건비·보험', ['/payroll', '/settlements', '/insurance']],
  ['제출·마감', ['/board', '/exports', '/deadlines']],
]
export const MENU = {
  [STAFF]: [['부서 업무', ['/submissions', '/history']]],
  [HEAD]: [['부서 업무', ['/submissions', '/approvals', '/history']]],
  [OFFICER]: OFFICE,
  [ADMIN]: [
    ['업무', ['/', '/participants']],
    ['자료 취합·검증', ['/submissions', '/approvals', '/ingest', '/validation', '/changes']],
    ['인건비·보험', ['/payroll', '/settlements', '/insurance']],
    ['제출·마감', ['/board', '/exports', '/deadlines']],
    ['관리', ['/admin/users', '/admin/departments', '/history', '/admin/audit', '/admin/errors', '/admin/retention']],
  ],
}
// 그 밖의 역할(조회자 등)은 인건비 담당자 업무 화면을 보되, 실제 조회 가능 여부는 서버가 정한다
export const menuOf = (role) => MENU[role] ?? OFFICE

// 부서 역할에게는 같은 화면을 하는 일에 맞는 이름으로 보여 준다
export const LABEL_FOR = { [STAFF]: { '/submissions': '부서 자료 제출' }, [HEAD]: { '/submissions': '부서 자료 제출' } }

// 부서 역할은 자기 부서만 본다. 계정의 담당 범위에서 사업·부서를 꺼낸다(범위가 하나면 그대로 고정)
export const ownScope = (user) => (user?.scopes ?? []).filter((s) => s.department_code)
