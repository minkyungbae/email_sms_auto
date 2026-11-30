/**
 * @file useEscapeKey.ts
 * @author 배민경
 * @created 2026-11-30
 * @updated 2026-11-30
 * @description
 * ESC 키를 누르면 전달한 함수 실행 (상세 모달 닫기용)
 *
 * @history
 * 20261130 추가: MonthlyCalendarPage / AssignmentPage / MaterialsPage 모달에
 *               각각 있던 ESC 키 처리 코드를 공통화
 */

import { useEffect } from 'react'


// =======================================
// 1. ESC 키 처리 훅
// =======================================
export function useEscapeKey(onEscape: () => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onEscape])
}
