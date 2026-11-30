/**
 * @file BusinessOverviewPage.tsx
 * @author 배민경
 * @created 2026-11-26
 * @updated 2026-11-27
 * @description
 * GW(강원SW미래채움) 홈 화면 (사이트 첫 화면)
 *
 * 20261126 추가: Dashboard.tsx의 사업 소개 영역을 분리하고 GW 전용 지표로 구성
 *               (DS 데이터 제외, DS 워크스페이스에는 홈 화면 없음)
 * 20261127 수정: "사업 소개" → "홈"으로 변경, 첫 화면 구성 개편
 * - 1. 사이트 소개: 어떤 사이트인지 한 줄 설명 + 데이터 연결 상태
 * - 2. 최근 30일 현황: 교육 건수 / 수요처 / 참여 강사
 * - 3. 할 수 있는 일: 성과 확인 / 운영 관리 / 안내 발송 (사이드바 메뉴와 같은 묶음, 누르면 해당 화면으로 이동)
 * - 4. 데이터 흐름: Google Sheets → 웹 조회·관리 → 문자·이메일 발송·로그
 * - 서버 캐시 사용, 새로고침 버튼은 캐시 무시 후 시트 재조회
 */

// =======================================
// 1. 라이브러리 및 컴포넌트 import
// =======================================
import { useEffect, useMemo } from 'react'

import { Icon } from '../Components/DashboardUI'
import type { IconName } from '../Components/DashboardUI'
import { useDashboardData } from '../Hooks/useDashboardData'
import type { EducationRecord, EducationValue } from '../Types/education'

// 바로가기로 이동할 수 있는 화면 (20261127 수정: 운영 데이터·MBO 추가)
export type OverviewTargetView =
  | 'education'
  | 'mbo'
  | 'calendar'
  | 'logs'
  | 'demand'
  | 'staff'
  | 'assignment'
  | 'fee'
  | 'materials'

type ServiceLink = {
  view: OverviewTargetView
  icon: IconName
  title: string
  description: string
}

type ServiceGroup = {
  key: string
  overline: string
  title: string
  summary: string
  links: ServiceLink[]
}


// =======================================
// 2. 지표 계산 함수
// =======================================
function toText(value: EducationValue | undefined): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

function getField(record: EducationRecord, key: string): EducationValue | undefined {
  return (record as Record<string, EducationValue | undefined>)[key]
}

/** 지정한 필드들의 고유값 개수 (빈 값 제외) */
function countUnique(records: EducationRecord[], keys: string[]): number {
  const values = new Set<string>()

  records.forEach((record) => {
    keys.forEach((key) => {
      const value = toText(getField(record, key))
      if (value) values.add(value)
    })
  })

  return values.size
}


// =======================================
// 3. 화면 문구 (GW)
// =======================================
const BUSINESS_TYPE = 'GW' as const

const HERO = {
  eyebrow: 'GW · EDUCATION OPERATIONS',
  title: '강원SW미래채움 교육 사업 운영 관리',
  description:
    '교육 실적과 성과지표 확인부터 수요처·강사·교구재 관리, 강사 교육 안내 발송까지 교육 사업 운영을 한 곳에서 처리합니다.',
}

const METRICS: {
  label: string
  unit: string
  icon: IconName
  getValue: (records: EducationRecord[]) => number
}[] = [
  { label: '교육 건수', unit: '건', icon: 'book', getValue: (records) => records.length },
  { label: '교육 수요처', unit: '곳', icon: 'building', getValue: (records) => countUnique(records, ['내용(수요처명)']) },
  { label: '참여 강사', unit: '명', icon: 'users', getValue: (records) => countUnique(records, ['강사이름']) },
]

// 사이드바 메뉴와 같은 순서로 묶음
const SERVICE_GROUPS: ServiceGroup[] = [
  {
    key: 'performance',
    overline: 'PERFORMANCE',
    title: '성과 확인',
    summary: '수료 실적과 성과지표 달성률을 그래프로 확인합니다.',
    links: [
      { view: 'education', icon: 'book', title: '교육 실적 현황', description: '월별·지역별 수료 실적과 목표 대비 달성률' },
      { view: 'mbo', icon: 'chart', title: 'MBO', description: '성과지표 달성률 확인, 진행현황·실적 수정' },
    ],
  },
  {
    key: 'operations',
    overline: 'OPERATIONS',
    title: '운영 관리',
    summary: '시트에 기록된 운영 데이터를 검색하고 정리해서 봅니다.',
    links: [
      { view: 'demand', icon: 'building', title: '수요처 정보', description: '수요처·반·교육과정·교육 기간' },
      { view: 'staff', icon: 'users', title: '운영 인력', description: '학교 담당자·강사·코디네이터 연락처' },
      { view: 'assignment', icon: 'clipboard', title: '강사 배정', description: '교육 일정별 역할·배정 인원 캘린더' },
      { view: 'fee', icon: 'wallet', title: '강사비', description: '예산 대비 사용 현황, 지역별 지급 내역' },
      { view: 'materials', icon: 'box', title: '교구재', description: '지역별 교구·기자재 보유 현황' },
    ],
  },
  {
    key: 'dispatch',
    overline: 'DISPATCH',
    title: '안내 발송',
    summary: '교육 일정에 맞춰 강사에게 문자·이메일 안내를 보냅니다.',
    links: [
      { view: 'calendar', icon: 'calendar', title: '월별 캘린더', description: '날짜별 교육 일정과 발송 대상 확인' },
      { view: 'logs', icon: 'file', title: '교육 안내 발송', description: '발송 이력 검색, 개별 재발송, 매일 오전 10시 자동 발송' },
    ],
  },
]

const FLOW_STEPS: { icon: IconName; title: string; description: string }[] = [
  { icon: 'database', title: 'Google Sheets', description: '교육·운영 데이터 기록' },
  { icon: 'grid', title: '웹에서 조회·관리', description: '실적 그래프, 운영 데이터 검색, MBO 수정' },
  { icon: 'bell', title: '문자·이메일 발송', description: '강사 교육 안내 발송, 결과는 시트에 로그 저장' },
]


// =======================================
// 4. 홈 화면
// =======================================
function BusinessOverviewPage({
  onNavigate,
}: {
  onNavigate: (view: OverviewTargetView) => void
}) {
  const {
    data,
    status,
    error,
    isLoading,
    lastUpdated,
    loadEducationData,
  } = useDashboardData(BUSINESS_TYPE)

  // 최초 진입 시 교육 데이터 조회
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void loadEducationData()
    }, 0)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [loadEducationData])

  const metricValues = useMemo(() => METRICS.map((metric) => metric.getValue(data)), [data])

  const isConnected = status === 'connected'
  const statusText = isLoading
    ? '데이터 조회 중'
    : isConnected
      ? `시트 연결됨${lastUpdated ? ` · ${lastUpdated} 기준` : ''}`
      : '시트 연결 실패'

  return (
    <div className="page-content home-page">

      {/* 4-1. 사이트 소개 */}
      <section className="home-hero">
        <div className="home-hero-text">
          <p className="eyebrow">{HERO.eyebrow}</p>
          <h1>{HERO.title}</h1>
          <p>{HERO.description}</p>
        </div>

        <div className="home-hero-side">
          <span
            className={`home-status ${isLoading ? 'is-loading' : isConnected ? 'is-ok' : 'is-error'}`}
            title={status === 'error' && error ? error : undefined}
          >
            <i aria-hidden="true" />
            {statusText}
          </span>

          <button
            className="refresh-button"
            type="button"
            onClick={() => void loadEducationData(true)}
            disabled={isLoading}
            title="교육 데이터를 시트에서 다시 조회합니다."
          >
            <Icon name="refresh" size={16} />
            {isLoading ? '조회 중...' : '데이터 새로고침'}
          </button>
        </div>
      </section>

      {/* 4-2. 최근 30일 현황 */}
      <section className="home-section">
        <div className="home-section-heading">
          <h2>최근 30일 교육 현황</h2>
          {status === 'error' && error && <span className="home-error">{error}</span>}
        </div>

        <div className="home-metrics">
          {METRICS.map((metric, index) => (
            <article key={metric.label} className="surface-card home-metric">
              <span className="home-metric-icon" aria-hidden="true">
                <Icon name={metric.icon} size={18} />
              </span>
              <div>
                <span>{metric.label}</span>
                <strong>
                  {isLoading ? '…' : isConnected ? metricValues[index].toLocaleString() : '-'}
                  {isConnected && !isLoading && <small>{metric.unit}</small>}
                </strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4-3. 할 수 있는 일 */}
      <section className="home-section">
        <div className="home-section-heading">
          <h2>이 사이트에서 할 수 있는 일</h2>
          <span>메뉴를 누르면 해당 화면으로 이동합니다.</span>
        </div>

        <div className="home-groups">
          {SERVICE_GROUPS.map((group) => (
            <article key={group.key} className={`surface-card home-group home-group-${group.key}`}>
              <header>
                <p>{group.overline}</p>
                <h3>{group.title}</h3>
                <span>{group.summary}</span>
              </header>

              <ul>
                {group.links.map((link) => (
                  <li key={link.view}>
                    <button type="button" onClick={() => onNavigate(link.view)}>
                      <span className="home-link-icon" aria-hidden="true">
                        <Icon name={link.icon} size={16} />
                      </span>
                      <span className="home-link-text">
                        <strong>{link.title}</strong>
                        <small>{link.description}</small>
                      </span>
                      <Icon name="chevron" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* 4-4. 데이터 흐름 */}
      <section className="home-section">
        <div className="home-section-heading">
          <h2>데이터는 이렇게 흘러갑니다</h2>
          <span>시트를 수정한 뒤 각 화면의 새로고침을 누르면 바로 반영됩니다.</span>
        </div>

        <ol className="surface-card home-flow">
          {FLOW_STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="home-flow-icon" aria-hidden="true">
                <Icon name={step.icon} size={18} />
              </span>
              <span className="home-flow-text">
                <small>STEP {index + 1}</small>
                <strong>{step.title}</strong>
                <span>{step.description}</span>
              </span>
              {index < FLOW_STEPS.length - 1 && (
                <span className="home-flow-arrow" aria-hidden="true">
                  <Icon name="chevron" size={16} />
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* 4-5. 푸터 */}
      <footer className="page-footer">
        <span>GOOGLE SHEET READER</span>
        <span>강원SW미래채움 교육 사업 운영 관리 · {BUSINESS_TYPE}</span>
      </footer>
    </div>
  )
}

export default BusinessOverviewPage
