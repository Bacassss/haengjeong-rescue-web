// 화면에 보이는 이름에서 개발용 코드를 떼는 함수 모음
// 계정 이름 끝에 붙은 사업·부서 코드(예: '부서 담당(P01-D01)')는 화면에 보이지 않게 뗀다. 역할은 따로 보여 준다.
export const displayName = (name) => (name ? name.replace(/\s*\(\s*P\d+(?:-D\d+)?\s*\)\s*$/, '') || name : name)
// 양식 이름 끝의 기능 코드(예: ' (EX-01)')를 뗀다
export const formatName = (name) => (name ? name.replace(/\s*\((?:EX|FN)[^)]*\)\s*$/, '') : name)
