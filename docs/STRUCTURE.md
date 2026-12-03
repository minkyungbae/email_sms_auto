## 프로젝트 구조
 
이 문서는 프로젝트의 디렉터리 구성과 주요 모듈의 역할을 설명합니다. 프론트엔드와 백엔드 모두 역할 기준으로 폴더를 나누어, 기능이 늘어나도 파일 위치를 예측할 수 있도록 구성했습니다.
 
### 1. 전체 디렉터리 구조
 
```text
email_sms_auto
├── README.md
├── app.js                         # 예약 발송 스케줄러 진입점
├── security_info.js               # (비공개) 인증 정보·스프레드시트 ID
│
├── apps-script                    # Google Apps Script (각 스프레드시트에 배포)
│   ├── GW_Code.gs                 # GW 교육 일정 조회
│   ├── DS_Code.gs                 # DS 교육 일정 조회
│   ├── LOG_Code.gs                # 발송 로그·운영 시트·MBO
│   └── PERFORMANCE_Code.gs        # 수료 실적 조회
│
└── google-sheet-reader
    ├── Frontend                   # React + TypeScript 프론트엔드
    │   ├── public
    │   └── src
    │       ├── assets             # 로고 등 이미지
    │       ├── Components         # 공통 UI, 차트, 개별 발송 모달
    │       ├── Configs            # API 주소 설정
    │       ├── CSS                # 화면별 스타일
    │       ├── Hooks              # 커스텀 React Hooks
    │       ├── Pages              # 페이지 컴포넌트
    │       ├── Services           # API 요청 및 응답 검증
    │       ├── Types              # TypeScript 타입
    │       ├── Utils              # 공통 유틸리티
    │       ├── App.css
    │       ├── App.tsx
    │       └── main.tsx
    │
    ├── Routes                     # Express API 라우터
    │   ├── dispatchRoutes.js
    │   ├── educationRoutes.js
    │   ├── logRoutes.js
    │   ├── operationRoutes.js
    │   └── performanceRoutes.js
    │
    ├── src                        # 자동화 및 데이터 처리 모듈
    │   ├── Configs
    │   │   ├── CacheConfig.js     # 서버 캐시·미리 불러오기 설정
    │   │   ├── Config.js          # 사업 유형, 발송 기준일, 테스트 모드 등 공통 설정
    │   │   ├── GmailConfig.js     # Gmail SMTP 설정
    │   │   ├── MessageConfig.js   # 사업별 이메일·문자 메시지 설정
    │   │   ├── SheetConfig.js     # 스프레드시트 ID, 시트명, 컬럼 헤더 설정
    │   │   ├── SmsBody.js         # 문자 메시지 본문 구성
    │   │   └── dispatch-settings.json  # (자동 생성) 웹에서 저장한 사업별 발송 기준일
    │   │
    │   ├── Services
    │   │   ├── 00_Scheduler.js
    │   │   ├── DataQueryService.js
    │   │   ├── GmailService.js
    │   │   ├── GroupService.js
    │   │   ├── LogService.js
    │   │   ├── ManualSendService.js
    │   │   ├── NotificationService.js
    │   │   ├── NotificationTargetService.js
    │   │   ├── OperationService.js
    │   │   ├── PerformanceService.js
    │   │   ├── PrefetchService.js
    │   │   ├── SheetService.js
    │   │   ├── SmsService.js
    │   │   └── TemplateService.js
    │   │
    │   ├── Utils
    │   │   ├── DataCache.js
    │   │   ├── DataMapper.js
    │   │   ├── DateUtil.js
    │   │   ├── LogAppsScriptClient.js
    │   │   ├── OperationParser.js
    │   │   ├── RouteHelper.js
    │   │   └── TextUtil.js
    │   │
    │   └── 01_Main.js             # 자동화 전체 실행 흐름 제어
    │
    ├── server.js                  # Express API 서버 진입점
    ├── package.json
    └── package-lock.json
```
 
> 주요 파일을 중심으로 정리한 구조입니다. 비공개 파일(`security_info.js`, `dispatch-settings.json`)은 저장소에 포함되지 않습니다.
 
### 2. Frontend
 
React와 TypeScript로 교육 운영 데이터를 조회하고 발송 작업을 실행하는 웹 화면을 구성했습니다. 사이드바의 워크스페이스 전환 기능으로 GW·DS 사업 화면을 분리합니다.
 
#### 2.1 주요 페이지 (`src/Pages`)
 
| 페이지 | 메뉴 | 사업 | 역할 |
|---|---|---|---|
| `Dashboard` | - | 공통 | 사이드바·워크스페이스 전환·화면 전환을 담당하는 메인 레이아웃 |
| `BusinessOverviewPage` | 홈 | GW | 사이트 소개, 데이터 연결 상태, 최근 30일 현황, 기능 바로가기 |
| `MboPage` | MBO | GW | 성과지표별 달성률, 집중 관리 지표, 진행현황 수정 |
| `EducationDataPage` | 교육실적현황 | GW | 수료 실적 그래프·집계 표 |
| `MonthlyCalendarPage` | 월별캘린더 | GW·DS | 월별 교육 일정 달력 및 상세 |
| `DemandPage` | 수요처별 | GW | 수요처 정보 필터·검색, 중복 의심 행 강조 |
| `StaffPage` | 운영인력별 | GW | 운영 인력 목록 및 상세 패널 (민감 정보 가림) |
| `AssignmentPage` | 강사배정 | GW | 강사 배정 월별 캘린더, 배정 중복 경고 |
| `InstructorFeePage` | 강사비용 | GW | 강사비 연간 현황 / 지역별 현황 탭 |
| `MaterialsPage` | 교구재현황 | GW | 지역별 보관함 형태의 교구·기자재 현황 |
| `LogDataPage` | 교육안내 | GW·DS | 발송 이력 조회·상세, 수동 확인, 발송 기준일 설정, 자동 발송, 개별 발송 |
 
#### 2.2 Components
 
| 파일 | 역할 |
|---|---|
| `DashboardUI.tsx` | Icon, MetricCard, ConnectionRow 등 대시보드 공통 UI |
| `OperationUI.tsx` | 운영 데이터 화면 공통 UI (제목, 로딩·오류 처리, 필터·새로고침 툴바) |
| `PerformanceOverview.tsx` | 교육실적현황 화면의 그래프·집계 표 구성 |
| `PerformanceCharts.tsx` | SVG 그래프 (외부 차트 라이브러리 없이 구현) |
| `PerformanceTables.tsx` | 수료 실적 집계 표 (지역별, 수요처 유형별 등) |
| `MessageComposeModal.tsx` | 문자·이메일 개별 발송 작성 모달 |
 
#### 2.3 Hooks · Services · Utils · Types
 
| 경로 | 파일 | 역할 |
|---|---|---|
| `Hooks` | `useDashboardData.ts` | 홈 화면 교육 데이터 조회 상태 관리 |
| | `useOperationData.ts` | 운영 데이터 조회 상태 관리 (새로고침 시 캐시 무시) |
| | `useEscapeKey.ts` | ESC 키로 상세 모달 닫기 |
| `Services` | `ApiClient.ts` | 공통 요청, 응답 검증, 타임아웃·네트워크 오류 처리 |
| | `EducationService.ts` | 교육 데이터 조회 |
| | `PerformanceService.ts` | 수료 실적 조회 |
| | `OperationService.ts` | 운영 데이터 조회, MBO 진행현황 수정 |
| | `LogService.ts` | 발송 로그 조회, 수동 확인 상태 수정 |
| | `DispatchService.ts` | 발송 설정·기준일, 자동 발송, 개별 발송, 작업 상태 조회 |
| `Utils` | `date.ts` | 날짜 변환, 데이터 조회 시각 표시 형식 |
| | `calendar.ts` | 월별 달력 공통 계산 (월별캘린더·강사배정) |
| | `educationRecord.ts` | 교육 데이터 필드 조회·문자열 변환 |
| | `performanceStats.ts` | 수료 실적 집계 |
| | `operationFormat.ts` | 운영 데이터 값 변환 (문자열 → 숫자·날짜) |
| | `messageDraft.ts` | 개별 발송 작성 데이터 처리 |
| `Types` | `education.ts` | GW·DS 교육 데이터 타입 |
| | `performance.ts` | 수료 실적 데이터 타입 |
| | `operations.ts` | 운영 데이터 시트 타입 |
| `Configs` | `api.ts` | API 기본 주소, 엔드포인트, 요청 URL 생성 |
 
### 3. Backend API
 
Express로 프론트엔드 요청을 처리하고, 교육 데이터·운영 데이터·발송 로그·발송 자동화 기능을 연결합니다.
 
| 파일 | 역할 |
|---|---|
| `server.js` | Express 서버, CORS·요청 로그 미들웨어, 라우터 연결, 데이터 미리 불러오기 시작 |
| `Routes/educationRoutes.js` | 사업 유형과 날짜 조건에 따른 교육 데이터 조회 (캐시) |
| `Routes/performanceRoutes.js` | 수료 실적 조회 (캐시) |
| `Routes/operationRoutes.js` | 운영 시트 조회 (캐시), MBO 진행현황 수정 |
| `Routes/logRoutes.js` | 발송 로그 조회 (캐시), 수동 발송 확인 상태 수정 (캐시 함께 수정) |
| `Routes/dispatchRoutes.js` | 발송 설정 조회·기준일 수정, 자동 발송, 개별 발송, 작업 상태 조회 |
 
#### 주요 API
 
| Method | Endpoint | 기능 |
|---|---|---|
| `GET` | `/api/health` | 서버 상태 확인 |
| `GET` | `/api/education/:businessType` | 교육 데이터 조회 |
| `GET` | `/api/performance` | 수료 실적 조회 |
| `GET` | `/api/operations/:key` | 운영 데이터 조회 |
| `PATCH` | `/api/operations/mbo/progress/:row` | MBO 진행현황 수정 |
| `GET` | `/api/logs` | 발송 로그 조회 |
| `PATCH` | `/api/logs/:id/manual-confirmation` | 수동 발송 확인 상태 수정 |
| `GET` | `/api/dispatch/settings` | 발송 설정 조회 |
| `PATCH` | `/api/dispatch/settings` | 사업별 발송 기준일 수정 |
| `POST` | `/api/dispatch/run` | 발송 자동화 실행 |
| `POST` | `/api/dispatch/manual-send` | 문자·이메일 개별 발송 |
| `GET` | `/api/dispatch/status/:jobId` | 발송 작업 상태 조회 |
 
요청 및 응답 형식은 [API 명세](./API.md)에서 확인할 수 있습니다.
 
### 4. 데이터 조회 및 캐시
 
웹 화면의 조회 요청은 서버 메모리 캐시를 거치며, 발송 자동화는 정확성을 위해 캐시 없이 시트를 직접 조회합니다.
 
| 파일 | 역할 |
|---|---|
| `src/Services/DataQueryService.js` | 웹 화면용 교육 일정·발송 로그 조회 (캐시 적용) |
| `src/Services/PerformanceService.js` | 수료 실적 조회, 헤더 변경 감지 (캐시 적용) |
| `src/Services/OperationService.js` | 운영 시트 조회, MBO 진행현황 수정 후 캐시 갱신 |
| `src/Services/PrefetchService.js` | 업무 시간 중 자주 쓰는 데이터를 주기적으로 미리 불러오기 |
| `src/Utils/DataCache.js` | 키별 캐시 보관, 동시 요청 공유, 세대 번호로 오래된 결과 차단 |
| `src/Utils/OperationParser.js` | 운영 시트를 헤더 이름 기준으로 화면용 데이터로 변환, 민감 정보 제거 |
| `src/Utils/LogAppsScriptClient.js` | LOG Apps Script 요청 공통 처리 (설정 확인, 시간 제한, 응답 검증) |
| `src/Configs/CacheConfig.js` | 캐시 보관 시간, 미리 불러오기 주기·시간대, 최대 항목 수 |
 
### 5. Automation
 
교육 데이터를 바탕으로 발송 대상을 생성하고, 이메일·SMS 발송과 결과 저장을 처리합니다.
 
#### 5.1 실행 진입점
 
| 파일 | 역할 |
|---|---|
| `src/01_Main.js` | 데이터 조회, 그룹화, 발송, 로그 저장까지 자동화 실행 / 사업별 발송 설정 관리 |
| `app.js` | 예약 발송 스케줄러 실행 진입점 |
| `src/Services/00_Scheduler.js` | 정기 실행 시간 설정 및 사업별 발송 API 순차 호출 |
 
#### 5.2 Configs
 
| 파일 | 역할 |
|---|---|
| `Config.js` | 사업 유형, 사업별 발송 기준일 기본값, 테스트 모드, 뿌리오 설정 |
| `GmailConfig.js` | Gmail SMTP 관련 설정 |
| `MessageConfig.js` | 사업별 메시지 및 발송 설정 |
| `SheetConfig.js` | 스프레드시트 ID, 시트명, 컬럼 헤더 설정 |
| `SmsBody.js` | SMS 메시지 본문 구성 |
| `dispatch-settings.json` | 웹에서 저장한 사업별 발송 기준일 (자동 생성, `Config.js`보다 우선) |
 
#### 5.3 Services
 
| 파일 | 역할 |
|---|---|
| `SheetService.js` | Google Apps Script를 통한 교육 데이터 조회 |
| `GroupService.js` | GW·DS 사업별 교육 일정 그룹화 |
| `NotificationTargetService.js` | 그룹별 발송 대상 및 수신 정보 생성 |
| `NotificationService.js` | 사업 및 발송 채널에 따른 알림 처리 |
| `TemplateService.js` | 템플릿 변수 치환 및 메시지 생성 |
| `GmailService.js` | Gmail SMTP 이메일 발송 |
| `SmsService.js` | 뿌리오 API 인증 및 SMS/LMS 발송 |
| `LogService.js` | 발송 결과 로그 생성 및 일괄 저장 |
| `ManualSendService.js` | 개별 발송 요청 검증, 수신자별 문자·이메일 발송 |
 
#### 5.4 Utils
 
| 파일 | 역할 |
|---|---|
| `DataMapper.js` | 사업별 원본 데이터를 공통 객체 구조로 변환, DS 학교명 정제 |
| `DateUtil.js` | 서버 시간대와 관계없이 한국 시간 기준 날짜 계산 |
| `TextUtil.js` | 전화번호·비교용 문자열 정규화 |
| `RouteHelper.js` | API 공통 응답 형식, 새로고침 요청 판별 |
 
### 6. Google Apps Script
 
| 파일 | 역할 |
|---|---|
| `GW_Code.gs` | GW 교육 일정 조회 |
| `DS_Code.gs` | DS 교육 일정 조회 (1~4일차 중 대상 날짜 매칭, 시간 분리, 강사 정보 가공) |
| `LOG_Code.gs` | 발송 로그 저장·조회, 수동 확인 상태 수정, 운영 시트 조회(`readsheet`), MBO 진행현황 수정(`updatembo`) |
| `PERFORMANCE_Code.gs` | 수료실적_RAW 조회 (시트 표시 값 그대로 반환) |
 
### 7. 외부 서비스 연동
 
| 서비스 | 연동 목적 |
|---|---|
| Google Sheets | 교육 운영 데이터, 운영 시트, MBO, 수료 실적, 발송 로그 저장 |
| Google Apps Script | Google Sheets 조회·저장 API |
| Gmail SMTP | 이메일 발송 |
| 뿌리오 API | SMS/LMS 발송 |
 
### 8. 주요 처리 흐름
 
#### 웹 화면 조회
 
```text
React Page
    ↓
Frontend Service
    ↓
Express Routes (education / performance / operations / logs)
    ↓
DataCache ── 캐시 있음 → 바로 응답
    ↓ 캐시 없음 또는 refresh
Google Apps Script
    ↓
Google Sheets
    ↓
DataMapper / OperationParser
    ↓
Frontend 화면 표시 (데이터 기준 시각 함께 표시)
```
 
#### 이메일·문자 발송
 
```text
Frontend 발송 요청 (사업 선택)
    ↓
Express dispatchRoutes
    ↓
01_Main.js / runDispatch({ businessTypes })
    ↓
SheetService (캐시 없이 직접 조회)
    ↓
GroupService
    ↓
NotificationTargetService
    ↓
NotificationService
    ├── GmailService
    └── SmsService
    ↓
LogService
    ↓
Google Apps Script
    ↓
Google Sheets 발송 로그
```
 
#### 예약 발송
 
```text
app.js
    ↓
00_Scheduler.js
    ↓
Cron 실행 시간 도달 (매일 10:00 Asia/Seoul)
    ↓
GET /api/dispatch/settings
    ↓
사업별로 순서대로
    POST /api/dispatch/run
        ↓
    GET /api/dispatch/status/:jobId (완료까지 확인)
```
 
---
 
### 참고 문서
 
- [프로젝트 README](../README.md)
- [API 명세](./API.md)
- [설치 및 실행 가이드](./SETUP.md)
 