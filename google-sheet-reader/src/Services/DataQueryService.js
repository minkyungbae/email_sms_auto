/**
 * @file DataQueryService.js
 * @author 배민경
 * @created 2026-11-26
 * @updated 2026-12-03
 * @description
 * 웹 화면용 교육 일정 / 발송 로그 조회 (서버 캐시 적용)
 *
 * 주요 기능:
 * - 교육 일정 날짜 범위·특정 날짜 조회 결과 캐시
 * - 발송 로그 전체 조회 결과 캐시
 * - API 라우터와 미리 불러오기(PrefetchService)에서 공통 사용
 *
 * 주의:
 * - 발송 자동화(01_Main.js)는 이 서비스를 사용하지 않고 SheetService를 직접 호출
 *   → 문자·이메일 발송은 항상 시트의 최신 데이터 기준
 * 
 * @history
 * 20261126 추가: 데이터 로드 속도 개선
 * 20261130 리팩터링: 발송 로그 Apps Script 요청 → Utils/LogAppsScriptClient 공통 함수 사용, fetchLogRecords export
 * 20261203 수정: fetchLogRecords export 삭제
 *               - logRoutes.js가 캐시를 거치지 않고 직접 조회하던 문제 수정 → 외부에서는 getLogRecords 사용
 */

const DataCache = require("../Utils/DataCache.js");
const { requestLogAppsScript } = require("../Utils/LogAppsScriptClient.js"); // 20261130 추가
const {
    getRowsByDate,
    getRowsByDateRange,
} = require("./SheetService.js");


// =============================================================
// 1. 설정 및 캐시 키
// =============================================================
const CACHE_KEYS = {
    education: (type) => `education:${type}:`,
    educationRange: (type, startDate, endDate) => `education:${type}:range:${startDate}:${endDate}`,
    educationDate: (type, date) => `education:${type}:date:${date}`,
    logs: "logs",
};

const LOG_PREFIX = "[DataQueryService]";
const LOG_REQUEST_TIMEOUT_MS = 120000;


// =============================================================
// 2. 교육 일정 날짜 범위 조회
// 반환: { value: 교육 데이터 배열, fetchedAt, cached }
// =============================================================
function getEducationRange(businessType, startDate, endDate, { refresh = false } = {}) {

    return DataCache.getOrFetch(
        CACHE_KEYS.educationRange(businessType, startDate, endDate),
        () => getRowsByDateRange(startDate, endDate, businessType),
        { refresh }
    );
}


// =============================================================
// 3. 교육 일정 특정 날짜 조회
// =============================================================
function getEducationDate(businessType, date, { refresh = false } = {}) {

    return DataCache.getOrFetch(
        CACHE_KEYS.educationDate(businessType, date),
        () => getRowsByDate(date, businessType),
        { refresh }
    );
}


// =============================================================
// 4. 발송 로그 Apps Script 조회 (캐시 사용 안 함)
// 기존 logRoutes.js GET 처리를 이동
// 20261130 수정: 요청 처리 → LogAppsScriptClient 공통 함수 사용
// =============================================================
async function fetchLogRecords() {

    try {
        console.log(`${LOG_PREFIX} 발송 로그 조회 시작`);

        const payload = await requestLogAppsScript({ action: "read" }, {
            timeoutMs: LOG_REQUEST_TIMEOUT_MS,
            logPrefix: LOG_PREFIX,
            invalidJsonMessage: "Apps Script 로그 응답이 JSON 형식이 아닙니다",
            failureMessage: "Apps Script 로그 조회 실패",
        });

        if (!Array.isArray(payload.data)) {
            throw new Error("Apps Script 응답의 data가 배열 형태가 아닙니다.");
        }

        console.log(`${LOG_PREFIX} 발송 로그 조회 완료: ${payload.data.length}건`);

        return payload.data;

    } catch (error) {

        if (error.name === "AbortError") {
            const timeoutError = new Error("발송 로그 조회 시간이 초과되었습니다.");
            timeoutError.isTimeout = true;
            throw timeoutError;
        }

        throw error;
    }
}


// =============================================================
// 5. 발송 로그 조회 (캐시)
// =============================================================
function getLogRecords({ refresh = false } = {}) {

    return DataCache.getOrFetch(
        CACHE_KEYS.logs,
        fetchLogRecords,
        { refresh }
    );
}


// =============================================================
// 6. 발송 로그 캐시 비우고 다시 불러오기
// 발송 로그가 추가된 뒤 호출 (실패해도 발송 결과에는 영향 없음)
// =============================================================
function invalidateLogRecords() {

    DataCache.invalidate(CACHE_KEYS.logs);

    // 다음 화면 조회가 빠르도록 뒤에서 다시 불러오기
    getLogRecords({ refresh: true }).catch((error) => {
        console.warn(`${LOG_PREFIX} 발송 로그 다시 불러오기 실패: ${error.message}`);
    });
}


// =============================================================
// 7. 캐시된 발송 로그의 수동 발송 확인 상태 수정
// =============================================================
function updateCachedManualConfirmation(updatedRecord) {

    return DataCache.update(CACHE_KEYS.logs, (records) =>
        records.map((record) =>
            String(record.ID) === String(updatedRecord.ID)
                ? {
                    ...record,
                    수동발송확인: updatedRecord.수동발송확인,
                    수동확인일시: updatedRecord.수동확인일시,
                }
                : record
        )
    );
}


module.exports = {
    CACHE_KEYS,
    getEducationRange,
    getEducationDate,
    getLogRecords,
    invalidateLogRecords,
    updateCachedManualConfirmation,
};
