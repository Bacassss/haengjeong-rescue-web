// 감사 로그 '변경 내용'에 나오는 서버 필드 이름의 한글 이름. 목록에 없는 필드는 영어 그대로 보인다.
export const AUDIT_FIELD = {
  // 사람·참여
  name: '이름', person_name: '성명', resident_num: '주민번호', resident_num_masked: '주민번호(가림)', phone: '휴대전화', mobile: '휴대전화',
  bank_name: '은행', bank_account: '계좌번호', account_holder: '예금주', has_bank_account: '계좌 있음',
  person_id: '사람', participation_id: '참여자', participation_ids: '참여자', replaced_participation_id: '대체 대상 참여자', replaced_by: '대체 인력', replaces: '대체 대상',
  project_code: '사업', project_codes: '사업', department_code: '부서', department_codes: '부서', department_name: '부서 이름', project_name: '사업 이름',
  start_date: '시작일', end_date: '종료일', placement_start: '배치 시작일', placement_end: '배치 종료일', participation_start: '참여 시작일', participation_end: '참여 종료일',
  first_hire_date: '최초 입사일', last_work_date: '마지막 근무일', exit_reason: '퇴사 사유', reparticipation: '재참여',
  unit_wage: '단가', hourly_wage: '시급', daily_wage: '일급', contract_unit_wage: '계약 단가', contract_hours: '계약 시간', wage_mode: '급여 방식',
  // 출결
  kind: '종류', work_date: '근무일', work_month: '업무월', status: '상태', note: '메모', remark: '비고', entered_by: '입력한 사람',
  early_leave_hours: '조퇴 시간', worked_hours: '근무 시간', paid_hours: '유급 시간', work_hours: '근무 시간', work_days: '근무일수', absent_days: '결근일수',
  // 급여·정산
  snapshot: '계산 상세', read_only_snapshot: '계산 상세', rule_snapshot: '규칙 상세', expected_pay: '예상 지급액', unused_annual_leave_pay: '미사용 연차 수당',
  base_pay: '기본급', holiday_pay: '휴일 수당', weekly_holiday_pay: '주휴 수당', leave_pay: '휴가 수당', allowance_pay: '수당', leader_allowance: '반장 수당',
  gross_pay: '총지급액', net_pay: '실지급액', deduction_total: '공제 합계', monthly_pay: '월 보수', amount: '금액', amounts: '금액',
  settlement_kind: '정산 종류', calculated_at: '계산 시각', calculation_version: '계산 버전', payment_date: '지급일', payment_locked: '지급 잠금',
  needs_recalculation: '재계산 필요', recalculation_reasons: '재계산 사유', effective_year: '적용 연도', effective_date: '적용일', effective_month: '적용 월',
  // 제출·검증·마감
  stage: '단계', deadline_id: '마감 일정', deadline_schedule_id: '마감 일정', due_date: '마감일', scheduled_date: '예정일', final_reminder_date: '최종 독촉일',
  work_status: '업무 상태', work_revision: '업무 수정 번호', schedule_revision: '일정 수정 번호', revision: '수정 번호', version: '버전',
  recipient_id: '받는 사람', notification_id: '알림', read_at: '읽은 시각', sent_at: '보낸 시각',
  submission_id: '제출', submission_status: '제출 상태', submitted_at: '제출 시각', approver_id: '승인한 사람', decision: '결정', reason: '사유',
  official_doc_no: '공문 번호', is_resolved: '해결됨', resolved_at: '해결 시각', resolved_by: '해결한 사람', resolution: '처리 방법', issue_type: '오류 종류',
  field: '항목', value: '값', row_id: '행', row_index: '행 번호', blocking: '반영 막음',
  // 4대보험·양식
  insurance_type: '보험 종류', attribution_month: '귀속월', attribution_period: '귀속 기간', reconcile_status: '분류', review_reason: '확인 사유',
  workplace_code: '사업장관리번호', agency_group: '공단', agency_code: '기관', charge_month: '부과월', is_refund: '환급',
  worker_share: '근로자 부담', employer_share: '사용자 부담', report_date: '신고 기준일', reported: '신고 완료',
  format_code: '양식', export_format_code: '양식', filename: '파일 이름', original_filename: '원래 파일 이름', file_password: '파일 암호',
  // 계정
  username: '아이디', role: '역할', scopes: '담당 범위', pii_access: '개인정보 권한', is_active: '사용', locked: '잠금', must_change_password: '비밀번호 변경 필요',
  password: '비밀번호', is_void: '무효', doc_type: '문서 종류', sign_method: '서명 방법', signed_document_id: '서명 문서',
  confirmed_revision: '확인한 수정 번호',
  created_at: '만든 시각', completed_at: '완료 시각', completed_by: '완료한 사람', confirmed_at: '확정 시각', confirmed_by: '확정한 사람', title: '제목', message: '내용',
}

// 감사 로그 값 중 다른 화면의 이름표에 없는 것(마감 독촉 단계 등)
export const AUDIT_VALUE = { request: '제출 요청', upcoming: '마감 임박', due: '오늘 마감', final_reminder: '최종 독촉' }
