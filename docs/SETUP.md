## 설치 및 실행 가이드
 
이 문서는 프로젝트의 로컬 개발 환경 구성과 실행 방법을 설명합니다.
 
### 1. 실행 환경
 
| 항목 | 요구 사항 |
|---|---|
| Node.js | 18 이상 권장 |
| 패키지 관리자 | npm |
| 데이터 저장소 | Google Sheets |
| 데이터 연동 | Google Apps Script |
| 이메일 발송 | Gmail SMTP 계정 및 앱 비밀번호 |
| 문자 발송 | 뿌리오 API 계정 및 인증 정보 |
 
프론트엔드와 백엔드는 별도 디렉터리에서 각각 패키지를 설치하고 실행합니다.

---
### 2. 저장소 복제
 
```bash
git clone https://github.com/minkyungbae/email_sms_auto.git
cd email_sms_auto/google-sheet-reader
```

---
### 3. 백엔드 패키지 설치
 
`google-sheet-reader` 디렉터리에서 실행합니다.
 
```bash
npm install
```
 
예약 발송 스케줄러에 필요한 `node-cron`도 `package.json`에 포함되어 있어 함께 설치됩니다.

---
### 4. 프론트엔드 패키지 설치
 
```bash
cd Frontend
npm install
```

---
### 5. 환경변수 설정
 
#### 5.1 백엔드
 
`google-sheet-reader/.env` 파일을 생성합니다.
 
```env
PORT=3000
FRONTEND_URL=http://localhost:5173
 
GW_APPS_SCRIPT_URL=
DS_APPS_SCRIPT_URL=
LOG_APPS_SCRIPT_URL=
LOG_API_TOKEN=
PERFORMANCE_APPS_SCRIPT_URL=
PERFORMANCE_API_TOKEN=
 
GMAIL_USER=
GMAIL_APP_PASSWORD=
 
# (선택) 스케줄러가 호출할 API 서버 주소
# DISPATCH_API_BASE_URL=http://127.0.0.1:3000
```
 
| 변수 | 필수 | 설명 |
|---|---|---|
| `PORT` | X | Express API 서버 포트 (기본 `3000`) |
| `FRONTEND_URL` | X | CORS에서 허용할 프론트엔드 주소 (기본 `http://localhost:5173`) |
| `GW_APPS_SCRIPT_URL` | O | GW 교육 데이터 조회용 Apps Script 웹 앱 URL |
| `DS_APPS_SCRIPT_URL` | O | DS 교육 데이터 조회용 Apps Script 웹 앱 URL |
| `LOG_APPS_SCRIPT_URL` | O | 발송 로그 저장·조회, 운영 시트 조회, MBO 수정용 Apps Script 웹 앱 URL |
| `LOG_API_TOKEN` | O | LOG Apps Script 요청 인증 토큰 |
| `PERFORMANCE_APPS_SCRIPT_URL` | O | 수료 실적 조회용 Apps Script 웹 앱 URL |
| `PERFORMANCE_API_TOKEN` | 조건부 | 수료 실적 Apps Script 인증 토큰 (Apps Script에 토큰을 설정한 경우) |
| `GMAIL_USER` | O | Gmail 발송 계정 |
| `GMAIL_APP_PASSWORD` | O | Gmail 앱 비밀번호 |
| `DISPATCH_API_BASE_URL` | X | 스케줄러가 호출할 API 서버 주소 (기본 `http://127.0.0.1:{PORT}`) |
 
API 서버를 실행하면 콘솔에 `PERFORMANCE_APPS_SCRIPT_URL`, `PERFORMANCE_API_TOKEN`의 설정 여부가 표시됩니다. 보안을 위해 실제 값은 출력하지 않습니다.
 
#### 5.2 프론트엔드
 
`google-sheet-reader/Frontend/.env.local` 파일을 생성합니다.
 
```env
VITE_API_BASE_URL=http://localhost:3000
```
 
| 변수 | 설명 |
|---|---|
| `VITE_API_BASE_URL` | 프론트엔드에서 요청할 백엔드 API 기본 주소 |
 
---
### 6. 비공개 설정 파일
 
자동화 모듈은 프로젝트 루트의 `security_info.js`에서 민감 정보를 불러옵니다.
 
```text
email_sms_auto/
├── security_info.js
├── app.js
└── google-sheet-reader/
```
 
이 파일에는 테스트 수신자 정보, 스프레드시트 ID(교육·로그·수료 실적), 뿌리오 API 인증 정보, 사업별 연락처 링크 등 비공개 설정이 포함됩니다.
 
필드명과 export 구조는 이 파일을 참조하는 코드(`Config.js`, `SheetConfig.js`, `MessageConfig.js`, `TemplateService.js`, `01_Main.js`)의 형식을 따릅니다. 이 파일은 공개 저장소에 포함하지 않습니다.
 
다음 항목도 같은 이유로 공개 저장소에 포함하지 않습니다.
 
- 환경변수 파일(`.env`, `.env.local`)
- 실행 환경별 발송 설정 파일(`src/Configs/dispatch-settings.json`)
- Gmail 계정·앱 비밀번호, 뿌리오 API 인증 정보, Apps Script 인증 토큰
- 스프레드시트 ID 및 실제 교육 데이터
- 실제 수신자의 이름, 연락처, 이메일 주소

---
### 7. Google Apps Script 설정
 
| 파일 | 대상 스프레드시트 | 등록할 환경변수 |
|---|---|---|
| `GW_Code.gs` | GW 교육 스프레드시트 | `GW_APPS_SCRIPT_URL` |
| `DS_Code.gs` | DS 교육 스프레드시트 | `DS_APPS_SCRIPT_URL` |
| `LOG_Code.gs` | 발송 로그·운영 시트 스프레드시트 | `LOG_APPS_SCRIPT_URL`, `LOG_API_TOKEN` |
| `PERFORMANCE_Code.gs` | 수료 실적 스프레드시트 | `PERFORMANCE_APPS_SCRIPT_URL`, `PERFORMANCE_API_TOKEN` |
 
`LOG_Code.gs`는 발송 로그 외에 다음 기능도 처리합니다.
 
| action | 기능 |
|---|---|
| `read` | 발송 로그 조회 |
| `updateManualConfirmation` | 수동 발송 확인 상태 수정 (AA열·AB열) |
| `readsheet` | 운영 시트 조회 (수요처정보·운영인력정보·강사배정·센터 강사비·센터 교구재·MBO) |
| `updatembo` | MBO 진행현황 수정 |
 
설정 시 확인 사항은 다음과 같습니다.
 
1. 각 Apps Script를 웹 앱으로 배포하고 URL을 환경변수에 등록
2. Apps Script가 대상 스프레드시트에 접근할 수 있도록 권한 설정
3. LOG Apps Script의 스크립트 속성에 인증 토큰을 설정하고, Node.js의 `LOG_API_TOKEN`과 값 일치 여부 확인
4. PERFORMANCE Apps Script에 토큰을 설정한 경우 Node.js의 `PERFORMANCE_API_TOKEN`에도 같은 값 등록
5. 운영 시트와 MBO 시트는 발송 로그와 같은 스프레드시트에서 조회하므로, 시트명이 `OperationParser.js`의 대상 시트명과 일치하는지 확인
6. 스프레드시트 ID는 Apps Script 코드가 아닌 비공개 설정(`security_info.js`, 스크립트 속성)에서 관리
7. Apps Script 코드 수정 후 웹 앱을 새 버전으로 재배포해야 변경 사항 반영

---
### 8. 백엔드 API 서버 실행
 
`google-sheet-reader` 디렉터리에서 실행합니다.
 
```bash
npm run server
```
 
기본 주소는 `http://localhost:3000`이며, 다음 주소로 서버 상태를 확인할 수 있습니다.
 
```text
http://localhost:3000/api/health
```
 
서버가 시작되면 자주 사용하는 데이터를 미리 불러와 캐시에 저장합니다. 관련 설정은 `CacheConfig.js`에서 변경할 수 있습니다.
 
| 설정 | 기본값 | 설명 |
|---|---|---|
| `TTL_MINUTES` | `30` | 캐시 보관 시간 (분) |
| `PREFETCH_INTERVAL_MINUTES` | `10` | 미리 불러오기 주기 (분) |
| `PREFETCH_ON_START` | `true` | 서버 시작 시 바로 미리 불러오기 |
| `PREFETCH_HOURS` | `7 ~ 22시` | 미리 불러오기 실행 시간대 (한국 시간) |
| `MAX_ENTRIES` | `100` | 캐시 최대 항목 수 |

---
### 9. 프론트엔드 개발 서버 실행
 
`google-sheet-reader/Frontend` 디렉터리에서 실행합니다.
 
```bash
npm run dev
```
 
Vite 기본 개발 주소는 `http://localhost:5173`입니다.
 
프론트엔드와 백엔드 개발 서버는 별도 프로세스이므로 각각 실행해야 합니다.

---
### 10. 예약 발송 스케줄러 실행
 
예약 발송은 프로젝트 최상위의 `app.js`에서 `google-sheet-reader/src/Services/00_Scheduler.js`를 불러오는 구조입니다. `google-sheet-reader/package.json`에 `scheduler` 스크립트가 등록되어 있으며, `google-sheet-reader` 디렉터리에서 실행합니다.
 
```bash
npm run scheduler
```
 
| 항목 | 설정 |
|---|---|
| 실행 주기 | 매일 오전 10시 |
| 시간대 | `Asia/Seoul` |
| Cron 표현식 | `0 10 * * *` |
| 발송 설정 조회 | `GET /api/dispatch/settings` |
| 발송 실행 | `POST /api/dispatch/run` (사업별로 순서대로) |
| 상태 확인 | `GET /api/dispatch/status/:jobId` |
 
- 사업별 발송 기준일로 각각 대상 교육일을 계산하고, 선행 사업의 작업이 끝난 뒤 다음 사업을 실행합니다.
- 특정 사업의 발송이 실패해도 다음 사업은 계속 실행합니다.
- 스케줄러는 Express API 서버를 호출하므로 API 서버가 실행 중이어야 합니다.

#### 실행 프로세스
 
| 터미널 | 실행 위치 | 명령어 | 역할 |
|---|---|---|---|
| 1번 | `google-sheet-reader` | `npm run server` | Express API 서버 |
| 2번 | `google-sheet-reader` | `npm run scheduler` | 예약 발송 스케줄러 |
| 3번 | `google-sheet-reader/Frontend` | `npm run dev` | React 개발 서버 |
 
> 스케줄러는 Node.js 프로세스가 실행 중일 때만 동작합니다. PC 종료, 절전, 프로세스 중단 시 예약 실행이 누락될 수 있으며, 현재 누락된 예약을 자동으로 보충하는 기능은 없습니다.
 
---
### 11. 발송 기준일 설정
 
발송 기준일은 사업별로 관리합니다.
 
| 우선순위 | 위치 | 설명 |
|---|---|---|
| 1 | `src/Configs/dispatch-settings.json` | 웹 교육안내 화면에서 변경한 값 (사업별 저장) |
| 2 | `src/Configs/Config.js`의 `DAYS_BEFORE` | 기본값 (`{ GW: 1, DS: 1 }`) |
 
| 설정값 (예) | 조회 대상 |
|---|---|
| `0` | 당일 교육 |
| `1` | 다음 날 교육 |
| `7` | 7일 후 교육 |
 
`dispatch-settings.json`은 실행 환경마다 달라지는 파일이므로 저장소에 포함하지 않습니다.
 
---
### 12. 발송 테스트 모드
 
실제 발송 전 `src/Configs/Config.js`의 테스트 설정으로 발송 대상과 방식을 단계적으로 검증할 수 있습니다. 이 설정은 자동 발송과 개별 발송에 동일하게 적용됩니다.
 
| 설정 | `true`일 때 동작 |
|---|---|
| `SMS_TEST_RECIPIENT_MODE` | 문자를 테스트 전화번호로 발송 |
| `TEST_MODE` | 뿌리오 실제 발송 차단 |
| `EMAIL_TEST_MODE` | 이메일을 미리보기로만 출력 (실제 발송 차단) |
| `EMAIL_TEST_RECIPIENT_MODE` | 이메일을 테스트 주소로 발송 |
 
---
### 13. 자동화 프로그램 단독 실행
 
웹 화면을 거치지 않고 `src/01_Main.js`를 직접 실행할 수 있습니다. `google-sheet-reader` 디렉터리에서 실행합니다.
 
```bash
npm start
```
 
실제 이메일 또는 문자가 발송될 수 있으므로, 실행 전 테스트 모드, 수신 대상, 사업 유형, 발송 기준일을 확인해야 합니다.
 
---
### 14. 프론트엔드 검사 및 빌드
 
`google-sheet-reader/Frontend` 디렉터리에서 실행합니다.
 
```bash
npm run lint
npm run build
```

---
### 15. 실행 전 확인 사항
 
- [ ] 백엔드 및 프론트엔드 패키지 설치
- [ ] `.env` 및 `.env.local` 생성
- [ ] `security_info.js` 구성
- [ ] Apps Script 4종 웹 앱 배포 및 URL·토큰 등록
- [ ] Google Sheets 접근 권한 확인
- [ ] Gmail SMTP 및 뿌리오 API 설정 확인
- [ ] `Config.js` 테스트 모드 및 테스트 수신자 확인
- [ ] 사업별 발송 기준일 확인
- [ ] API 서버 정상 실행 확인 (`/api/health`)
- [ ] 예약 발송 사용 시 스케줄러 실행 확인
---
 
실제 운영 환경에서는 테스트 수신자와 발송 기준일을 먼저 확인한 뒤 발송 기능을 사용해야 합니다. 민감 정보가 포함된 설정 파일과 실제 교육 데이터는 공개 저장소에 포함하지 않습니다.
