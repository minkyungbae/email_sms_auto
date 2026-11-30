/**
 * @file educationRecord.ts
 * @author 배민경
 * @created 2026-11-30
 * @updated 2026-11-30
 * @description
 * 교육 데이터(EducationRecord) 값 읽기 공통 함수
 *
 * @history
 * 20261130 추가: BusinessOverviewPage.tsx / MonthlyCalendarPage.tsx 에 각각 있던 필드 조회·문자열 변환 함수를 공통화
 */

import type { EducationRecord, EducationValue } from '../Types/education'


// =======================================
// 1. 필드 값 조회 (GW / DS 공통, 없는 필드는 undefined)
// =======================================
export function getRecordValue(record: EducationRecord, key: string): EducationValue | undefined {
  return (record as Record<string, EducationValue | undefined>)[key]
}


// =======================================
// 2. 값 → 앞뒤 공백을 제거한 문자열 (null / undefined 는 빈 문자열)
// =======================================
export function toText(value: EducationValue | undefined): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}
