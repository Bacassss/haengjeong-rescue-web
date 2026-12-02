// 화면에 보이는 이름에서 개발용 코드를 떼는 함수 모음
// 계정 이름 끝에 붙은 사업·부서 코드(예: '부서 담당(P01-D01)')는 화면에 보이지 않게 뗀다. 역할은 따로 보여 준다.
export const displayName = (name) => (name ? name.replace(/\s*\(\s*P\d+(?:-D\d+)?\s*\)\s*$/, '') || name : name)
// 양식 이름 끝의 기능 코드(예: ' (EX-01)')를 뗀다
export const formatName = (name) => (name ? name.replace(/\s*\((?:EX|FN)[^)]*\)\s*$/, '') : name)

// 서버가 문장으로 보내는 알림의 코드를 이름으로 바꾼다. (예: 'P01 / P01-D02 / NHIS / insurance_payment' → 사업·부서·기관·업무 이름)
// 이름을 모르는 코드는 그대로 둔다. 시각 원문(2026-11-09T20:56:31…)은 '2026-11-09 20:56'으로 줄인다.
const AGENCY = { NHIS: '건강보험공단', NPS: '국민연금공단', COMWEL: '근로복지공단' }
export const readableMessage = (text, { depts, agencies, kinds } = {}) => (text
  ? text
    .replace(/(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?/g, '$1 $2')
    .replace(/\bP\d{2}(?:-D\d{2})?\b/g, (c) => (c.includes('-') ? depts?.get(c) : depts?.projects?.get(c)) ?? c)
    .replace(/\b[A-Z]{2,8}\b/g, (c) => agencies?.get(c) ?? AGENCY[c] ?? c)
    .replace(/\b[a-z]+(?:_[a-z]+)*\b/g, (c) => kinds?.[c] ?? c)
  : text)
