import { useSyncExternalStore } from 'react'

// 개인정보 가림: 켜면 이름·연락처·주민번호(마스킹값 포함)·계좌·주소를 화면 전체에서 흐리게 한다.
// 상태는 이 탭 세션에만 남는다(sessionStorage). 기본은 꺼짐.
// 화면에서는 값을 <Pii>로 감싸고, 툴팁·aria-label·창 제목처럼 문자열이 필요한 곳은 piiText()를 쓴다.
const KEY = 'pii-mask'
const subs = new Set()
let masked = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(KEY) === '1'
const paint = () => { if (typeof document !== 'undefined') document.documentElement.toggleAttribute('data-pii', masked) }
paint()

export const piiMasked = () => masked
export function setPiiMask(on) {
  masked = !!on
  if (masked) sessionStorage.setItem(KEY, '1')
  else sessionStorage.removeItem(KEY)
  paint()
  subs.forEach((f) => f())
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const usePiiMask = () => useSyncExternalStore(subscribe, piiMasked)

// 가린 동안 흐린 글자를 골라 복사하지 못하게 한다 (선택 막기는 CSS, 이건 끌어 선택한 경우까지)
if (typeof document !== 'undefined') {
  document.addEventListener('copy', (e) => {
    if (!masked) return
    const sel = document.getSelection()
    if (!sel || sel.isCollapsed) return
    const range = sel.getRangeAt(0)
    const hit = [...document.querySelectorAll('.pii')].some((el) => range.intersectsNode(el))
    if (hit) { e.preventDefault(); e.clipboardData?.setData('text/plain', '') }
  }, true)
}

export const PII_HIDDEN = '개인정보 가림'
// 문자열 자리(툴팁·aria-label·창 제목 등)에 넣을 값. 가린 동안은 원문 대신 안내 문구
export const piiText = (v, hidden = PII_HIDDEN) => (masked && v ? hidden : v)

// 화면에 보이는 개인정보 값. 가린 동안은 흐리게 하고 스크린리더에는 원문 대신 '가림'을 읽힌다
export function Pii({ children, className = '', as: Tag = 'span' }) {
  const on = usePiiMask()
  if (children === null || children === undefined || children === '' || children === false) return children ?? null
  return (
    <>
      <Tag className={`pii${className ? ` ${className}` : ''}`} aria-hidden={on || undefined} data-pii="">{children}</Tag>
      {on && <span className="sr-only">({PII_HIDDEN})</span>}
    </>
  )
}
