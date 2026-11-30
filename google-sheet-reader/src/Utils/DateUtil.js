/**
 * @file DateUtil.js
 * @author 배민경
 * @created 2026-11-30
 * @updated 2026-11-30
 * @description
 * 서버 공통 날짜 함수 (서버 시간대와 관계없이 한국 시간 기준)
 *
 * 주요 기능:
 * - 한국 시간 기준 현재 연/월/일/시 조회
 * - 연/월/일 → YYYY-MM-DD 변환 (일수 초과·음수도 자동 보정)
 *
 * @history
 * 20261130 추가: 01_Main.js / PrefetchService.js 에 각각 있던 한국 날짜 계산을 공통화
 */


// =============================================================
// 1. 한국 시간 기준 현재 날짜·시각
// 반환: { year, month(1~12), day, hour(0~23) }
// =============================================================
function getKoreaDateParts(date = new Date()) {

    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        hourCycle: "h23",
    }).formatToParts(date);

    const value = {};

    parts.forEach((part) => {
        if (part.type !== "literal") {
            value[part.type] = Number(part.value);
        }
    });

    return value;
}


// =============================================================
// 2. 연/월/일 → YYYY-MM-DD
// monthIndex는 0부터 시작 (Date.UTC와 동일)
// 예: (2026, 10, 0) → 2026-10-31 (11월 0일 = 10월 말일)
// =============================================================
function formatUtcIsoDate(year, monthIndex, day) {

    const date = new Date(Date.UTC(year, monthIndex, day));

    return date.toISOString().slice(0, 10);
}


module.exports = {
    getKoreaDateParts,
    formatUtcIsoDate,
};
