# 교육사업 운영 관리 및 문자·이메일 발송 자동화 시스템
 
> Google Sheets 기반 교육 운영 데이터를 웹에서 통합 조회·관리하고, 교육 안내 문자·이메일 발송을 자동화한 사내 업무 시스템입니다.
 
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript_6-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white) ![Apps Script](https://img.shields.io/badge/Apps_Script-4285F4?style=flat-square&logo=google&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU%2BTm9kZS5qczwvdGl0bGU%2BPHBhdGggZmlsbD0iI2ZmZmZmZiIgZD0iTTExLjk5OCwyNGMtMC4zMjEsMC0wLjY0MS0wLjA4NC0wLjkyMi0wLjI0N2wtMi45MzYtMS43MzdjLTAuNDM4LTAuMjQ1LTAuMjI0LTAuMzMyLTAuMDgtMC4zODMgYzAuNTg1LTAuMjAzLDAuNzAzLTAuMjUsMS4zMjgtMC42MDRjMC4wNjUtMC4wMzcsMC4xNTEtMC4wMjMsMC4yMTgsMC4wMTdsMi4yNTYsMS4zMzljMC4wODIsMC4wNDUsMC4xOTcsMC4wNDUsMC4yNzIsMGw4Ljc5NS01LjA3NiBjMC4wODItMC4wNDcsMC4xMzQtMC4xNDEsMC4xMzQtMC4yMzhWNi45MjFjMC0wLjA5OS0wLjA1My0wLjE5Mi0wLjEzNy0wLjI0MmwtOC43OTEtNS4wNzJjLTAuMDgxLTAuMDQ3LTAuMTg5LTAuMDQ3LTAuMjcxLDAgTDMuMDc1LDYuNjhDMi45OSw2LjcyOSwyLjkzNiw2LjgyNSwyLjkzNiw2LjkyMXYxMC4xNWMwLDAuMDk3LDAuMDU0LDAuMTg5LDAuMTM5LDAuMjM1bDIuNDA5LDEuMzkyIGMxLjMwNywwLjY1NCwyLjEwOC0wLjExNiwyLjEwOC0wLjg5VjcuNzg3YzAtMC4xNDIsMC4xMTQtMC4yNTMsMC4yNTYtMC4yNTNoMS4xMTVjMC4xMzksMCwwLjI1NSwwLjExMiwwLjI1NSwwLjI1M3YxMC4wMjEgYzAsMS43NDUtMC45NSwyLjc0NS0yLjYwNCwyLjc0NWMtMC41MDgsMC0wLjkwOSwwLTIuMDI2LTAuNTUxTDIuMjgsMTguNjc1Yy0wLjU3LTAuMzI5LTAuOTIyLTAuOTQ1LTAuOTIyLTEuNjA0VjYuOTIxIGMwLTAuNjU5LDAuMzUzLTEuMjc1LDAuOTIyLTEuNjAzbDguNzk1LTUuMDgyYzAuNTU3LTAuMzE1LDEuMjk2LTAuMzE1LDEuODQ4LDBsOC43OTQsNS4wODJjMC41NywwLjMyOSwwLjkyNCwwLjk0NCwwLjkyNCwxLjYwMyB2MTAuMTVjMCwwLjY1OS0wLjM1NCwxLjI3My0wLjkyNCwxLjYwNGwtOC43OTQsNS4wNzhDMTIuNjQzLDIzLjkxNiwxMi4zMjQsMjQsMTEuOTk4LDI0eiBNMTkuMDk5LDEzLjk5MyBjMC0xLjktMS4yODQtMi40MDYtMy45ODctMi43NjNjLTIuNzMxLTAuMzYxLTMuMDA5LTAuNTQ4LTMuMDA5LTEuMTg3YzAtMC41MjgsMC4yMzUtMS4yMzMsMi4yNTgtMS4yMzMgYzEuODA3LDAsMi40NzMsMC4zODksMi43NDcsMS42MDdjMC4wMjQsMC4xMTUsMC4xMjksMC4xOTksMC4yNDcsMC4xOTloMS4xNDFjMC4wNzEsMCwwLjEzOC0wLjAzMSwwLjE4Ni0wLjA4MSBjMC4wNDgtMC4wNTQsMC4wNzQtMC4xMjMsMC4wNjctMC4xOTZjLTAuMTc3LTIuMDk4LTEuNTcxLTMuMDc2LTQuMzg4LTMuMDc2Yy0yLjUwOCwwLTQuMDA0LDEuMDU4LTQuMDA0LDIuODMzIGMwLDEuOTI1LDEuNDg4LDIuNDU3LDMuODk1LDIuNjk1YzIuODgsMC4yODIsMy4xMDMsMC43MDMsMy4xMDMsMS4yNjljMCwwLjk4My0wLjc4OSwxLjQwMi0yLjY0MiwxLjQwMiBjLTIuMzI3LDAtMi44MzktMC41ODQtMy4wMTEtMS43NDJjLTAuMDItMC4xMjQtMC4xMjYtMC4yMTUtMC4yNTMtMC4yMTVoLTEuMTM3Yy0wLjE0MSwwLTAuMjU0LDAuMTEyLTAuMjU0LDAuMjUzIGMwLDEuNDgyLDAuODA2LDMuMjQ4LDQuNjU1LDMuMjQ4QzE3LjUwMSwxNy4wMDcsMTkuMDk5LDE1LjkxLDE5LjA5OSwxMy45OTN6Ii8%2BPC9zdmc%2B) ![Google Sheets](https://img.shields.io/badge/Google_Sheets-34A853?style=flat-square&logo=googlesheets&logoColor=white) ![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
 
 
## 목차
 
1. [프로젝트 개요](#1-프로젝트-개요)
2. [주요 화면](#2-주요-화면)
3. [주요 기능](#3-주요-기능)
4. [시스템 아키텍처](#4-시스템-아키텍처)
5. [핵심 구현 내용](#5-핵심-구현-내용)
6. [문제 해결 사례](#6-문제-해결-사례)
7. [프로젝트 구조](#7-프로젝트-구조)
8. [실행 방법](#8-실행-방법)
9. [향후 개선 계획](#9-향후-개선-계획)
10. [상세 기술 문서](#10-상세-기술-문서)
---
 
## 1. 프로젝트 개요
 
### 1.1 개발 배경
 
교육 일정, 수요처, 운영 인력, 강사 배정, 강사비, 교구재, 성과지표(MBO), 수료 실적 등 교육사업 운영 데이터가 여러 Google 스프레드시트에 나뉘어 있었습니다. 담당자는 필요한 정보를 찾기 위해 여러 시트를 오가야 했고, 교육 안내 문자와 이메일도 매번 직접 작성해 발송해야 했습니다.
 
본 프로젝트는 **기존 Google Sheets 운영 방식은 유지하면서**, 흩어진 데이터를 하나의 웹 화면에서 확인하고 반복적인 안내 발송 업무를 자동화하는 것을 목표로 개발했습니다.
 
### 1.2 프로젝트 정보
 
| 항목 | 내용 |
|-----|-----|
| 개발 기간 | 2026.10 ~ 진행 중 |
| 개발 인원 | 1인 (기획·설계·프론트엔드·백엔드·Apps Script 연동) |
| 대상 사업 | GW(강원SW미래채움), DS(디지털새싹) |
| 사용자 | 교육사업 운영 실무자 |
 
### 1.3 주요 성과
 
- 7종의 운영 시트와 교육·실적·발송 로그 데이터를 하나의 웹 서비스로 통합
- 교육 안내 문자·이메일 작성 및 발송을 매일 정해진 시각에 자동 실행
- 발송 이력 조회, 수동 확인 기록, 개별 재발송을 웹 화면에서 처리
- 서버 캐시와 데이터 미리 불러오기로 Google Apps Script 응답 대기 시간 단축
### 1.4 개발하며 중요하게 여긴 점
 
- **사용자 시점**: 실무자가 시트를 열지 않고도 필요한 정보를 바로 찾도록, 데이터 성격에 맞춰 표·캘린더·보관함·그래프 등 화면 형태를 각각 설계
- **화면의 일관성과 디테일**: 페이지 간 폭·간격·범례 형식 등 미세한 차이를 직접 비교해 조정하고, 데이터 기준 시각·중복 의심 표시 등 판단에 필요한 정보를 함께 제공
- **데이터 신뢰성**: 사람이 직접 입력하는 스프레드시트의 특성(공백·줄바꿈·날짜 형식 혼재)을 전제로, 조회 전 단계에서 값을 정규화
- **코드 구조**: 역할별 폴더 구조를 유지하고, 여러 파일에 흩어진 중복 코드를 공통 모듈로 정리하는 리팩터링을 주기적으로 수행
 
---
## 2. 주요 화면
 
### 2.1 홈 (GW)
 
사이트 소개, 데이터 연결 상태, 최근 30일 교육 현황, 주요 기능 바로가기를 제공합니다.
 
![홈](docs/images/home.png)
 
### 2.2 MBO (GW)
 
성과지표별 달성률을 시각화하고, 진행현황을 웹에서 직접 수정할 수 있습니다.
 
![MBO](docs/images/mbo.png)
 
### 2.3 교육실적현황 (GW)
 
목표 대비 달성률, 지역별(강릉·원주·춘천) 수료 인원, 월별·누적 추이를 그래프와 집계 표로 제공합니다.
 
![교육실적현황1](docs/images/education-performance1.png)
![교육실적현황2](docs/images/education-performance2.png)
 
### 2.4 월별캘린더 (GW·DS)
 
선택한 사업의 교육 일정을 달력 형태로 조회하고, 일정별 상세 정보를 확인할 수 있습니다.
 
![월별캘린더](docs/images/monthly-calendar.png)
 
### 2.5 운영 데이터 (GW)
 
수요처, 운영인력, 강사배정, 강사비, 교구재 시트를 화면 목적에 맞게 표·캘린더·보관함 형태로 제공합니다.
 
![수요처별](docs/images/operation-demand.png)
![강사배정](docs/images/operation-assignment.png)
![교구재현황](docs/images/operation-materials.png)
 
### 2.6 교육안내 (GW·DS)
 
문자·이메일 발송 이력을 조회하고, 발송 기준일 설정·자동 발송·개별 발송을 한 화면에서 처리합니다.
 
![교육안내-전체 화면](docs/images/dispatch-logs-1.png)
![교육안내-상세 보기](docs/images/dispatch-logs-2.png)
![교육안내-상세 보기-아래](docs/images/dispatch-logs-3.png)
 
---
## 3. 주요 기능
 
사이드바의 워크스페이스 전환으로 사업을 선택하며, 사업별로 메뉴·데이터·발송 설정이 분리되어 동작합니다.
 
| 구분 | GW · 강원SW미래채움 | DS · 디지털새싹 |
|-----|-----|-----|
| 메뉴 | 홈, MBO, 교육실적현황, 월별캘린더 | 월별캘린더 |
| 운영 | 수요처별, 운영인력별, 강사배정, 강사비용, 교구재현황, 교육안내 | 교육안내 |
| 발송 대상 | 강사 | 담당교사·주강사·보조강사 (역할별 내용 구분) |
| 발송 채널 | 이메일(Gmail SMTP), SMS/LMS(뿌리오 API) | SMS/LMS(뿌리오 API) |
 
| 기능 | 설명 |
|-----|-----|
| 데이터 조회 | 교육 일정, 운영 시트 7종, MBO, 수료 실적을 필터·검색·그래프로 조회 |
| MBO 수정 | 진행현황(상태·실적·메모)을 웹에서 수정하면 시트에 즉시 반영 |
| 자동 발송 | 교육 일정 기반 안내 문자·이메일 생성 및 발송, 매일 오전 10시 예약 실행 |
| 개별 발송 | 발송 이력에서 수신자를 선택하거나 직접 입력해 내용 수정 후 발송 |
| 발송 이력 관리 | 발송 결과 검색·정렬·상세 조회, 수동 발송 확인 기록 |
 
---
## 4. 시스템 아키텍처
 
| 구분 | 기술 |
|-----|-----|
| Frontend | React 19, TypeScript 6, Vite 8, CSS |
| Backend | Node.js, Express 5, node-cron |
| Data | Google Sheets, Google Apps Script |
| Messaging | Nodemailer(Gmail SMTP), 뿌리오 API |
 
웹 화면의 조회 요청은 서버 캐시를 거치며, 문자·이메일 발송은 정확성을 위해 캐시 없이 항상 시트의 최신 데이터를 조회합니다.
 
```mermaid
flowchart LR
    USER[사용자] --> FE[React]
    FE --> API[Express API]
 
    API -->|조회| CACHE[서버 캐시]
    CACHE --> GAS[Apps Script]
    GAS --> GS[(Google Sheets)]
 
    API -->|발송| MAIN[발송 자동화]
    SCHED[예약 스케줄러] --> API
    MAIN --> GAS
    MAIN --> SMTP[Gmail SMTP]
    MAIN --> SMS[뿌리오 API]
```
 
모듈 단위 처리 흐름은 [프로젝트 구조](docs/STRUCTURE.md#8-주요-처리-흐름) 문서에 정리했습니다.
 
---
## 5. 핵심 구현 내용
 
### 5.1 사업별 운영 구조 분리
 
GW와 DS는 데이터 구조, 발송 대상, 발송 채널이 서로 달라 화면부터 발송 설정까지 사업 단위로 분리했습니다.
 
- 워크스페이스 전환 방식으로 사업별 메뉴와 화면 구성
- 발송 기준일을 사업별로 저장하고, 발송 실행은 한 번에 한 사업만 처리
- 사업별 원본 데이터를 공통 객체 구조로 변환하여 화면 코드 재사용
### 5.2 서버 캐시 및 데이터 미리 불러오기
 
Apps Script 응답 지연으로 화면 진입이 늦어지는 문제를 해결하기 위해 서버 메모리 캐시를 직접 구현했습니다.
 
- 동일 데이터 동시 요청은 Apps Script 요청 1회로 처리하고 결과 공유
- 업무 시간 중 자주 쓰는 데이터를 주기적으로 미리 조회
- 발송·수정 후에는 해당 캐시를 초기화하거나 갱신하여 최신 상태 유지
### 5.3 운영 시트 연동 및 개인정보 보호
 
- 행·열 번호 대신 헤더 이름으로 표 위치를 탐색하여 시트 구조 변경에 대응
- 주민번호·생년월일은 제외하고 계좌번호는 끝 4자리만 표시 (Apps Script와 서버에서 이중 처리)
### 5.4 발송 자동화
 
- 조회 → 그룹화 → 대상 생성 → 발송 → 로그 저장을 역할별 서비스로 분리
- 요청 즉시 작업 ID를 반환하는 비동기 구조와 중복 실행 방지 잠금 적용
- 테스트 모드로 실제 발송 전 수신 대상과 내용을 단계적으로 검증
---
## 6. 문제 해결 사례
 
개발 과정에서 마주한 문제를 **데이터 조회**, **성능 및 구조**, **화면 설계** 세 영역으로 정리했습니다.
 
### 6.1 데이터 조회
 
> 보이지 않는 공백·셀 내 줄바꿈으로 인한 조회 실패
 
| 구&#8288;분 | 내용 |
|-----|-----|
| 문&#8288;제 | 시트에 값이 존재함에도 강사·헤더·수요처 등이 조회되지 않음 |
| 원&#8288;인 | 셀 값과 헤더에 보이지 않는 공백과 `Alt+Enter` 줄바꿈이 포함되어 문자열 비교 실패 |
| 해&#8288;결 | 비교 전 공백·줄바꿈을 제거하는 정규화 함수를 Apps Script와 서버에 적용 (`normalizeText`, `compact`). 화면 표시용 헤더는 띄어쓰기를 유지하도록 비교용·표시용 처리 분리 (`cleanHeader`) |
 
> 날짜 셀의 데이터 타입 불일치로 인한 교육 일정 조회 실패
 
| 구&#8288;분 | 내용 |
|-----|-----|
| 문&#8288;제 | 특정 교육 날짜의 일정이 조회 결과에서 누락됨 |
| 원&#8288;인 | 같은 날짜 컬럼에 날짜 형식 셀과 텍스트 셀(`10/02`, `2026.9.7` 등)이 혼재 |
| 해&#8288;결 | 모든 날짜를 하나의 비교 형식(`M/D`)으로 변환하는 정규화 함수 추가 (`normalizeSheetDate`, `normalizeDateText`). 수료 실적은 표시 값 그대로 조회하여 시간대 변환 오류 방지 (`getDisplayValues`) |
 
> 시트 구조 변경에 취약한 조회 방식
 
| 구&#8288;분 | 내용 |
|-----|-----|
| 문&#8288;제 | 시트에 행이나 열이 추가되면 고정 위치로 읽던 데이터가 어긋남 |
| 해&#8288;결 | 헤더 이름으로 표 위치를 탐색하는 파서 구현 (`OperationParser`). 헤더가 설정과 다르면 화면에 경고 표시 |
 
### 6.2 성능 및 코드 구조
 
> Apps Script 응답 지연
 
| 구&#8288;분 | 내용 |
|-----|-----|
| 문&#8288;제 | 화면 진입과 월 이동 시마다 Apps Script를 호출하여 대기 시간 발생 |
| 해&#8288;결 | 서버 메모리 캐시, 동시 요청 공유, 주기적 미리 불러오기 적용 |
| 결&#8288;과 | 자주 사용하는 화면은 캐시로 즉시 표시하고, 새로고침 시에만 시트 재조회 |
 
> 리팩터링 과정에서 발견한 캐시 미적용 문제
 
| 구&#8288;분 | 내용 |
|-----|-----|
| 배&#8288;경 | 여러 파일에 복사된 공통 로직을 공통 모듈로 분리 (`RouteHelper`, `LogAppsScriptClient`, `DateUtil`, `calendar.ts` 등) |
| 문&#8288;제 | 정리 이후 발송 로그 화면이 캐시를 거치지 않고 매번 시트를 직접 조회 |
| 해&#8288;결 | 기술 문서 정비 중 코드와 문서를 대조하여 발견. 캐시 조회 함수로 교체하고, 캐시를 우회하는 함수는 외부에 공개하지 않도록 정리한 뒤 모의 테스트로 검증 |
 
### 6.3 화면 설계
 
> 데이터 성격에 맞는 화면 형태 선택
 
| 화&#8288;면 | 변경 | 판단 근거 |
|-----|-----|-----|
| 강&#8288;사&#8288;배&#8288;정 | 표 → 월별 캘린더 | 배정은 "언제 누가 들어가는지"를 날짜 단위로 확인하는 업무 |
| 교&#8288;구&#8288;재&#8288;현&#8288;황 | 표 → 지역별 보관함 | 교구는 지역 센터별로 보관되므로 실제 보관 공간처럼 배치 |
| 운&#8288;영&#8288;인&#8288;력&#8288;별 | 전체 컬럼 표 → 핵심 컬럼 + 상세 패널 | 목록에서는 사람을 찾고, 세부 정보는 선택 후 확인 |
| 월&#8288;별&#8288;캘&#8288;린&#8288;더 | 강사별 일정 → 수업 단위 1건 | 강사가 여러 명인 수업이 중복되어 보이는 문제 해소 |
 
> 그래프 종류 선정
 
| 화&#8288;면 | 고민 | 결정 |
|-----|-----|-----|
| M&#8288;B&#8288;O | 도넛·게이지·가로 막대를 혼용하여 지표 간 비교가 어려움 | 요약 숫자 + 12개 지표를 하나의 세로 막대 차트로 통일, 100% 목표선 표시 |
| 교&#8288;육&#8288;실&#8288;적&#8288;현&#8288;황 | 달성 정도와 지역 비중을 한눈에 보여줄 방법 | 달성률은 진행형 도넛, 지역 비중은 구성 도넛, 추이는 막대 + 꺾은선 복합 차트 |
| 공&#8288;통 | 차트 라이브러리 의존 여부 | 외부 라이브러리 없이 SVG로 직접 구현하여 화면 톤에 맞춤 |
 
> 화면 간 미세한 차이 조정
 
| 구&#8288;분 | 내용 |
|-----|-----|
| 페&#8288;이&#8288;지&nbsp;폭 | 월별캘린더·강사배정만 넓게 표시되던 원인(공통 폭 규칙 덮어쓰기)을 찾아 전체 페이지 폭 통일 |
| 범&#8288;례&nbsp;형&#8288;식 | 같은 줄의 그래프 카드 중 목표·초과 영역만 배경 상자로 분리되어 보이던 부분을 범례 목록 형식으로 통일 |
| 표&#8288;시&nbsp;항&#8288;목 | 색상 수 제한으로 춘천이 "기타"에 합산되던 문제를 수정하고 운영 기준 지역만 표시 |
| 메&#8288;뉴 | 메뉴 이름을 짧고 일관된 형태로 정리하고 업무 흐름에 맞춰 순서 재배치 |
 
---
## 7. 프로젝트 구조
 
프론트엔드와 백엔드 모두 역할 기준으로 폴더를 나누어, 기능이 늘어나도 파일 위치를 예측할 수 있도록 구성했습니다.
 
| 구분 | 폴더 구성 원칙 |
|-----|-----|
| Frontend | 화면(`Pages`) · 공통 UI(`Components`) · API 요청(`Services`) · 상태 관리(`Hooks`) · 타입(`Types`) · 계산 함수(`Utils`) |
| Backend | 요청 처리(`Routes`) · 업무 로직(`Services`) · 공통 함수(`Utils`) · 설정(`Configs`) |
| Apps Script | 스프레드시트별 조회·저장 스크립트 (`GW`, `DS`, `LOG`, `PERFORMANCE`) |
| 공통 규칙 | 파일 상단에 작성자·작성일·역할을 기록하고, 변경 사항은 날짜와 함께 이력으로 관리 |
 
전체 디렉터리 구조와 파일별 역할은 [프로젝트 구조](docs/STRUCTURE.md) 문서에 정리했습니다.
 
---
## 8. 실행 방법
 
```bash
# 1. 패키지 설치
cd google-sheet-reader && npm install
cd Frontend && npm install
 
# 2. 환경변수 설정 (.env, Frontend/.env.local)
 
# 3. 실행 (각각 별도 터미널)
npm run server      # google-sheet-reader
npm run dev         # google-sheet-reader/Frontend
npm run scheduler   # google-sheet-reader (예약 발송)
```
 
환경변수, Apps Script 배포, 발송 테스트 모드 등 상세 설정은 [설치 및 실행 가이드](docs/SETUP.md)를 참고하시기 바랍니다. 인증 정보와 실제 데이터는 공개 저장소에 포함하지 않습니다.
 
---
## 9. 향후 개선 계획
 
- **배포**: 고정 URL 기반 배포, Docker 기반 관리·배포 전환
- **보안**: 팀 단위 계정 로그인 도입 (2027년 1월 예정)
- **안정성**: 발송 작업 상태 영구 저장, 실패 건 재발송 기능
- **데이터 품질**: 시트 데이터 유효성 및 누락 점검 자동화
 
---
## 10. 상세 기술 문서
 
| 문서 | 내용 |
|-----|-----|
| [API 명세](docs/API.md) | 엔드포인트별 요청·응답 형식 |
| [설치 및 실행 가이드](docs/SETUP.md) | 환경 구성, Apps Script 설정, 실행 절차, 발송 테스트 모드 |
| [프로젝트 구조](docs/STRUCTURE.md) | 디렉터리 구성, 모듈별 역할, 처리 흐름 |
 