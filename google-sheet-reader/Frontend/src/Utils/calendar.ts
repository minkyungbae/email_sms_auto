/**
 * @file calendar.ts
 * @author 배민경
 * @created 2026-11-30
 * @updated 2026-11-30
 * @description
 * 월별 달력 화면 공통 함수 (월별 캘린더 / 강사 배정 화면)
 *
 * 주요 기능:
 * - 연월 계산 (이번 달, 이전·다음 달 이동, YYYY-MM 변환, 월 시작일·말일)
 * - 일요일 시작 기준 달력 칸 생성
 * - 날짜 표시 형식 변환 ("2026-10-07" → "2026년 10월 7일 (수)")
 * - 시간 문자열의 시작 시각 → 분 단위 변환 (정렬용)
 *
 * @history
 * 20261130 추가: MonthlyCalendarPage.tsx / AssignmentPage.tsx 에 각각 있던 날짜 계산 함수를 공통화
 */

import { formatIsoDate } from './date'


// =======================================
// 1. 타입 및 상수
// =======================================
export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export type YearMonth = {
  year: number
  month: number // 0 ~ 11
}

export type CalendarDay = {
  date: string // YYYY-MM-DD
  day: number
  isCurrentMonth: boolean
  weekday: number // 0(일) ~ 6(토)
}


// =======================================
// 2. 연월 계산
// =======================================
export function getCurrentYearMonth(): YearMonth {
  const today = new Date()
  return { year: today.getFullYear(), month: today.getMonth() }
}

export function shiftMonth({ year, month }: YearMonth, offset: number): YearMonth {
  const date = new Date(year, month + offset, 1)
  return { year: date.getFullYear(), month: date.getMonth() }
}

// { year: 2026, month: 9 } → "2026-10"
export function toMonthValue({ year, month }: YearMonth): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`
}

// 해당 월 1일 ~ 말일 (YYYY-MM-DD)
export function getMonthRange({ year, month }: YearMonth): { startDate: string; endDate: string } {
  return {
    startDate: formatIsoDate(new Date(year, month, 1)),
    endDate: formatIsoDate(new Date(year, month + 1, 0)),
  }
}


// =======================================
// 3. 달력 칸 생성 (일요일 시작, 주 단위)
// =======================================
export function getCalendarDays({ year, month }: YearMonth): CalendarDay[] {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const cursor = new Date(firstDay)
  cursor.setDate(cursor.getDate() - firstDay.getDay())

  const end = new Date(lastDay)
  end.setDate(end.getDate() + (6 - lastDay.getDay()))

  const days: CalendarDay[] = []

  while (cursor <= end) {
    days.push({
      date: formatIsoDate(cursor),
      day: cursor.getDate(),
      isCurrentMonth: cursor.getMonth() === month,
      weekday: cursor.getDay(),
    })
    cursor.setDate(cursor.getDate() + 1)
  }

  return days
}


// =======================================
// 4. 표시 형식 변환
// =======================================
// "2026-10-07" → "2026년 10월 7일 (수)"
export function formatKoreanDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()]

  return `${year}년 ${month}월 ${day}일 (${weekday})`
}

// 시간 문자열의 시작 시각을 분 단위로 변환 (예: "9:00~10:40" → 540, 시간 없음 → 맨 뒤)
export function getStartMinutes(time: string): number {
  const match = time.match(/(\d{1,2})\s*[:시]\s*(\d{2})?/)

  if (!match) return Number.MAX_SAFE_INTEGER

  return Number(match[1]) * 60 + Number(match[2] ?? 0)
}
