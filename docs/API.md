## API 명세
 
교육사업 운영 관리 및 문자·이메일 발송 자동화 시스템의 백엔드 REST API 명세입니다. 모든 API는 JSON 형식으로 요청과 응답을 주고받습니다.
 
- 기본 서버 주소: `http://localhost:3000`
- 응답 형식: JSON
- 공통 응답 형식 (`Utils/RouteHelper.js`의 `createResponse`):
```json
{
  "success": true,
  "data": {},
  "message": "처리 결과 메시지",
  "count": 0
}
```
 
| 필드 | 설명 |
|---|---|
| `success` | 처리 성공 여부 |
| `data` | API별 결과 데이터 (실패 시 `null` 또는 참고용 데이터) |
| `message` | 처리 결과 또는 오류 메시지 |
| `count` | 목록 조회 API에서만 포함 (조회 건수) |
 
#### 캐시와 새로고침
 
교육 데이터, 수료 실적, 운영 데이터, 발송 로그 조회는 서버 메모리 캐시를 사용합니다(기본 보관 시간 30분, `CacheConfig.js`).
쿼리에 `refresh=1` 또는 `refresh=true`를 지정하면 캐시를 사용하지 않고 시트를 다시 조회합니다.
 
```http
GET /api/operations/demand?refresh=1
```
 
---
 
### 1. 서버 상태 확인
 
| 항목 | 내용 |
|---|---|
| Method | `GET` |
| Endpoint | `/api/health` |
| 설명 | Express API 서버 상태 확인 |
 
```http
GET /api/health
```
 
```json
{
  "success": true,
  "data": { "status": "ok", "service": "google-sheet-reader-api" },
  "message": "Node.js API 서버가 정상적으로 실행 중입니다."
}
```
 
---
 
### 2. 교육 데이터 조회
 
| 항목 | 내용 |
|---|---|
| Method | `GET` |
| Endpoint | `/api/education/:businessType` |
| 지원 사업 | `GW`, `DS` |
| 캐시 | 사용 (`refresh` 지원) |
| 설명 | 특정 날짜 또는 날짜 범위의 교육 일정 조회 (월별캘린더, 홈 지표) |
 
#### Path Parameter
 
| 파라미터 | 필수 | 설명 |
|---|---|---|
| `businessType` | O | 사업 유형 (`GW`, `DS`) |
 
#### Query Parameters
 
| 파라미터 | 필수 | 설명 |
|---|---|---|
| `date` | 조건부 | 특정 날짜 (`YYYY-MM-DD`) |
| `startDate` | 조건부 | 조회 시작일 (`YYYY-MM-DD`) |
| `endDate` | 조건부 | 조회 종료일 (`YYYY-MM-DD`) |
| `refresh` | X | `1` 또는 `true`이면 캐시 무시 |
 
- 단일 날짜 조회(`date`)와 기간 조회(`startDate`, `endDate`)는 동시에 사용할 수 없습니다.
- 기간 조회 시 `startDate`와 `endDate`를 모두 입력해야 하며, 시작일이 종료일보다 늦으면 `400`을 반환합니다.
**특정 날짜 조회**
 
```http
GET /api/education/GW?date=2026-11-23
```
 
**기간 조회**
 
```http
GET /api/education/DS?startDate=2026-11-01&endDate=2026-11-30
```
 
#### 응답
 
공통 응답 형식에 `meta` 필드가 추가됩니다.
 
```json
{
  "success": true,
  "data": [ { "근무날짜": "2026-11-23", "...": "..." } ],
  "message": "...",
  "count": 12,
  "meta": { "fetchedAt": "2026-11-23T01:00:00.000Z", "cached": true }
}
```
 
| 필드 | 설명 |
|---|---|
| `meta.fetchedAt` | 시트에서 데이터를 조회한 시각 |
| `meta.cached` | 캐시 데이터 사용 여부 |
 
---
 
### 3. 교육 실적(수료 실적) 조회
 
| 항목 | 내용 |
|---|---|
| Method | `GET` |
| Endpoint | `/api/performance` |
| 캐시 | 사용 (`refresh` 지원) |
| 설명 | 수료실적_RAW 시트 조회 (교육실적현황 화면) |
 
```http
GET /api/performance
```
 
#### 응답 `data`
 
| 필드 | 설명 |
|---|---|
| `records` | 수료 실적 목록 (`SheetConfig.HEADERS.PERFORMANCE` 기준 객체) |
| `headerWarnings` | 시트 헤더가 설정과 다를 때의 경고 목록 (컬럼 이동 감지) |
| `fetchedAt` | 시트 조회 시각 |
 
---
 
### 4. 운영 데이터 조회
 
| 항목 | 내용 |
|---|---|
| Method | `GET` |
| Endpoint | `/api/operations/:key` |
| 캐시 | 사용 (`refresh` 지원) |
| 설명 | 운영 시트 조회 (LOG Apps Script의 `readsheet` 기능 사용) |
 
#### Path Parameter `key`
 
| key | 시트 | 화면 |
|---|---|---|
| `demand` | 1.수요처정보_ROW | 수요처별 |
| `staff` | 1.운영인력정보_ROW | 운영인력별 |
| `assignment` | 2.강사배정 | 강사배정 |
| `fee-annual` | 5.센터_강사비(연간) | 강사비용 - 연간 현황 |
| `fee-region` | 6.센터_강사비(지역) | 강사비용 - 지역별 현황 |
| `materials` | 7.센터_교구재 | 교구재현황 |
| `mbo` | MBO | MBO |
 
```http
GET /api/operations/staff
```
 
#### 응답 `data`
 
| 필드 | 설명 |
|---|---|
| `key` | 요청한 key |
| `sheetName` | 시트명 |
| `fetchedAt` | 시트 조회 시각 |
| `data` | 화면용으로 변환된 데이터 (`OperationParser`, 시트마다 구조가 다름) |
 
- 존재하지 않는 key를 요청하면 `404`를 반환합니다.
- 개인정보 보호를 위해 주민번호·생년월일은 제외하고, 계좌번호는 끝 4자리만 남겨 반환합니다. 이 처리는 Apps Script와 서버에서 이중으로 적용됩니다.
---
 
### 5. MBO 진행현황 수정
 
| 항목 | 내용 |
|---|---|
| Method | `PATCH` |
| Endpoint | `/api/operations/mbo/progress/:row` |
| 설명 | MBO 시트 최종목표지표 표의 진행현황 수정 |
 
#### Path Parameter
 
| 파라미터 | 필수 | 설명 |
|---|---|---|
| `row` | O | 시트 행 번호 |
 
#### Request Body
 
```json
{
  "name": "성과지표 이름",
  "status": "완료",
  "actual": 120,
  "note": "진행현황 메모"
}
```
 
| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `name` | String | O | 성과지표 이름 (수정할 행이 맞는지 확인용) |
| `status` | String | 조건부 | 진행 상태 (시트 드롭다운 선택지, 최대 50자) |
| `actual` | Number | 조건부 | 진행실적 (0 이상, 쉼표 허용) |
| `note` | String | 조건부 | 진행현황 메모 (최대 5,000자) |
 
- `status`, `actual`, `note` 중 하나 이상을 전달해야 합니다.
- 진행실적을 변경하면 진행율(진행실적 ÷ 정량목표)도 함께 기록합니다. 단, 진행율 셀에 수식이 있으면 수식을 유지합니다.
- 저장 후 서버 캐시에 있는 MBO 데이터의 해당 지표도 함께 갱신합니다.
- 응답 `data`: `{ 행, 진행상태, 진행현황, 진행실적, 진행율 }`
---
 
### 6. 발송 로그 조회
 
| 항목 | 내용 |
|---|---|
| Method | `GET` |
| Endpoint | `/api/logs` |
| 캐시 | 사용 (`refresh` 지원) |
| 설명 | Google Apps Script를 통한 발송 로그 전체 조회 |
 
```http
GET /api/logs
GET /api/logs?refresh=1
```
 
- 조회 결과는 웹 화면의 사업별 필터, 검색, 정렬, 상세 조회에 사용됩니다.
- 응답에는 `count`(조회 건수)와 `meta`(`fetchedAt`, `cached`)가 포함되며, `meta` 형식은 교육 데이터 조회와 같습니다.
- 자동 발송 또는 개별 발송 후 로그가 저장되면, 서버는 로그 캐시를 초기화하고 백그라운드에서 다시 불러옵니다.
| 상태 코드 | 상황 |
|---|---|
| `500` | 서버 설정(LOG Apps Script URL·토큰 등) 누락 |
| `502` | Apps Script 처리 실패 또는 응답 오류 |
| `504` | 요청 시간 초과 |
 
---
 
### 7. 수동 발송 확인 상태 수정
 
| 항목 | 내용 |
|---|---|
| Method | `PATCH` |
| Endpoint | `/api/logs/:id/manual-confirmation` |
| 설명 | 발송 로그의 수동 발송 확인 여부 저장 (로그 시트 AA열·AB열) |
 
#### Request Body
 
```json
{
  "confirmed": true
}
```
 
| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `confirmed` | Boolean | O | 수동 발송 확인 여부 |
 
확인 일시(수동확인일시)는 Apps Script에서 함께 기록합니다. 저장 후에는 서버 캐시에 있는 해당 로그도 같은 값으로 갱신합니다.
 
---
 
### 8. 발송 설정 조회
 
| 항목 | 내용 |
|---|---|
| Method | `GET` |
| Endpoint | `/api/dispatch/settings` |
| 설명 | 사업별 발송 기준일·대상 교육일, 테스트 모드 조회 |
 
```http
GET /api/dispatch/settings
```
 
#### 응답 `data`
 
```json
{
  "businessTypes": ["GW", "DS"],
  "businesses": {
    "GW": { "daysBefore": 1, "targetDate": "2026-12-03" },
    "DS": { "daysBefore": 1, "targetDate": "2026-12-03" }
  },
  "modes": {
    "emailPreviewMode": true,
    "emailTestRecipientMode": true,
    "smsTestRecipientMode": true,
    "smsApiTestMode": true
  }
}
```
 
- 보안을 위해 테스트 수신자 정보는 응답에 포함하지 않습니다.
- 예약 발송 스케줄러도 이 API를 통해 사업별 대상 교육일을 확인합니다.
---
 
### 9. 발송 기준일 수정
 
| 항목 | 내용 |
|---|---|
| Method | `PATCH` |
| Endpoint | `/api/dispatch/settings` |
| 설명 | 사업별 발송 기준일(`DAYS_BEFORE`) 저장 |
 
#### Request Body
 
```json
{
  "businessType": "GW",
  "daysBefore": 1
}
```
 
| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `businessType` | String | O | 사업 유형 (`GW`, `DS`) |
| `daysBefore` | Number | O | 발송 기준일 (0 이상 정수, 0 = 당일 교육) |
 
- 설정은 `src/Configs/dispatch-settings.json`에 사업별로 저장되며, `Config.js`의 기본값보다 우선 적용됩니다.
- 발송 작업이 진행 중이면 설정을 변경할 수 없으며 `409`를 반환합니다.
- 응답 `data`는 변경된 전체 발송 설정이며, 8번 API의 응답과 형식이 같습니다.
---
 
### 10. 발송 자동화 실행
 
| 항목 | 내용 |
|---|---|
| Method | `POST` |
| Endpoint | `/api/dispatch/run` |
| 설명 | 선택한 사업의 이메일·SMS 자동 발송 실행 |
| 접수 상태 | `202 Accepted` |
 
#### Request Body
 
```json
{
  "confirm": true,
  "businessType": "GW",
  "targetDate": "2026-12-03"
}
```
 
| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `confirm` | Boolean | O | 발송 실행 확인 (`true`) |
| `businessType` | String | O | 실행할 사업 (`GW`, `DS`), 한 번에 한 사업만 |
| `targetDate` | String | O | 화면에서 확인한 대상 교육일 (`YYYY-MM-DD`) |
 
#### 응답
 
| 상태 코드 | 상황 |
|---|---|
| `202` | 작업 접수, `data: { jobId, status, settings }` 반환 |
| `400` | `confirm` 누락, 설정에 없는 사업 |
| `409` | 다른 발송 작업 진행 중 (`data.jobId`에 진행 중인 작업 ID), 또는 `targetDate`가 현재 사업 설정의 대상 교육일과 다름 |
 
요청이 접수되면 발송 작업을 비동기로 시작하고 작업 ID를 먼저 반환합니다. 진행 상태는 12번 API로 조회할 수 있습니다.
 
---
 
### 11. 개별 발송 실행
 
| 항목 | 내용 |
|---|---|
| Method | `POST` |
| Endpoint | `/api/dispatch/manual-send` |
| 설명 | 교육안내 화면에서 선택하거나 직접 입력한 수신자에게 문자·이메일 개별 발송 |
| 접수 상태 | `202 Accepted` |
 
#### Request Body
 
```json
{
  "confirm": true,
  "messages": [
    {
      "sourceLogId": "원본 발송 로그 ID (직접 입력 시 빈 문자열)",
      "businessType": "GW",
      "recipient": { "name": "홍길동", "role": "강사", "phone": "010-1234-5678", "email": "hong@example.com", "affiliation": "" },
      "education": { "교육과정명": "", "교육기관명": "춘천센터", "반명": "", "교육일": "2026-11-26", "요일": "", "교육시간": "" },
      "sms":   { "enabled": true, "subject": "", "body": "문자 본문" },
      "email": { "enabled": true, "subject": "이메일 제목", "body": "이메일 본문" }
    }
  ]
}
```
 
| 필드 | 설명 |
|---|---|
| `businessType` | 문자 발송인(사업) 구분 (`GW`, `DS`) |
| `sms.enabled` / `email.enabled` | 수신자별 발송 채널 선택 (하나 이상 필수) |
| `sms.subject` | LMS 제목, 최대 40자 |
| `sms.body` | 최대 2,000byte, 90byte 초과 시 LMS로 발송 |
| `email.subject` | 최대 200자 |
 
- 한 번에 최대 100명까지 요청할 수 있습니다.
- 자동 발송과 같은 작업 잠금을 사용하므로, 다른 발송 작업이 실행 중이면 `409`를 반환합니다.
- `Config.js`의 테스트 설정(`SMS_TEST_RECIPIENT_MODE`, `TEST_MODE`, `EMAIL_TEST_MODE`, `EMAIL_TEST_RECIPIENT_MODE`)이 자동 발송과 동일하게 적용됩니다.
- 발송 결과는 기존 로그 시트에 수신자당 한 행으로 기록되며, 발송 상태 뒤에 `· 개별발송`이 표시됩니다.
- 진행 상태와 결과는 12번 API로 조회할 수 있습니다(`type: "manual"`, `result.summary`, `result.results`).
---
 
### 12. 발송 작업 상태 조회
 
| 항목 | 내용 |
|---|---|
| Method | `GET` |
| Endpoint | `/api/dispatch/status/:jobId` |
| 설명 | 작업 ID 기준 발송 진행 상태 및 결과 조회 |
 
```http
GET /api/dispatch/status/{jobId}
```
 
#### 응답 `data`
 
| 필드 | 설명 |
|---|---|
| `jobId` | 작업 ID |
| `type` | `auto`(자동 발송) / `manual`(개별 발송) |
| `status` | 작업 상태 |
| `settings` | 실행 사업, 발송 기준일, 대상 교육일, 테스트 모드 (자동 발송) |
| `result` | 완료 시 처리 결과 |
| `error` | 실패 시 오류 메시지 |
| `createdAt` / `startedAt` / `completedAt` | 작업 생성·시작·종료 시각 |
 
#### 작업 상태
 
| 상태 | 설명 |
|---|---|
| `queued` | 실행 대기 |
| `running` | 발송 작업 실행 중 |
| `succeeded` | 작업 완료 |
| `failed` | 작업 실패 |
 
작업 상태는 Express 서버 메모리에서 관리하므로, 서버가 재시작되면 이전 작업 상태는 유지되지 않습니다. 존재하지 않는 작업 ID를 요청하면 `404`를 반환합니다.
 
---
 
### 13. API 요약
 
| 기능 | Method | Endpoint |
|---|---|---|
| 서버 상태 확인 | `GET` | `/api/health` |
| 교육 데이터 조회 | `GET` | `/api/education/:businessType` |
| 교육 실적 조회 | `GET` | `/api/performance` |
| 운영 데이터 조회 | `GET` | `/api/operations/:key` |
| MBO 진행현황 수정 | `PATCH` | `/api/operations/mbo/progress/:row` |
| 발송 로그 조회 | `GET` | `/api/logs` |
| 수동 발송 확인 상태 수정 | `PATCH` | `/api/logs/:id/manual-confirmation` |
| 발송 설정 조회 | `GET` | `/api/dispatch/settings` |
| 발송 기준일 수정 | `PATCH` | `/api/dispatch/settings` |
| 발송 자동화 실행 | `POST` | `/api/dispatch/run` |
| 개별 발송 실행 | `POST` | `/api/dispatch/manual-send` |
| 발송 작업 상태 조회 | `GET` | `/api/dispatch/status/:jobId` |
 
### 참고 사항
 
- 기본 포트는 `3000`이며, `PORT` 환경변수로 변경할 수 있습니다.
- CORS는 `FRONTEND_URL`에 지정한 주소만 허용하며, 허용 메서드는 `GET`, `POST`, `PATCH`, `OPTIONS`입니다.
- 존재하지 않는 API 경로는 `404`, 처리되지 않은 서버 오류는 `500`을 공통 응답 형식으로 반환합니다.
- 모든 요청은 서버 콘솔에 요청 시작, 응답 완료(상태 코드·소요 시간), 응답 전 연결 종료 여부가 기록됩니다.
- 발송 API는 실제 이메일·문자 발송으로 이어질 수 있으므로, 호출 전 테스트 모드와 수신 대상 설정을 확인해야 합니다.
- 현재 API 서버에는 사용자 인증 기능이 적용되어 있지 않습니다. 외부 공개 시 인증·인가와 네트워크 접근 제한을 적용할 예정입니다.
 