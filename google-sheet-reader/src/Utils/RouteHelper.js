/**
 * @file RouteHelper.js
 * @author 배민경
 * @created 2026-11-30
 * @updated 2026-11-30
 * @description
 * API 라우터 공통 함수
 *
 * 주요 기능:
 * - API 응답 형식 통일 ({ success, data, message, count? })
 * - 새로고침(캐시 무시) 요청 여부 확인 (?refresh=1 / ?refresh=true)
 *
 * @history
 * 20261130 추가: 각 라우터에 복사되어 있던 createResponse / refresh 판별 코드를 공통화
 */


// =============================================================
// 1. 공통 API 응답 생성
// count는 값이 있을 때만 응답에 포함
// =============================================================
function createResponse(
    success,
    data = null,
    message = null,
    count = null
) {
    return {
        success,
        data,
        message,
        ...(count !== null ? { count } : {}),
    };
}


// =============================================================
// 2. 새로고침 요청 여부 확인
// =============================================================
function isRefreshRequest(query = {}) {

    return ["1", "true"].includes(String(query.refresh ?? ""));
}


module.exports = {
    createResponse,
    isRefreshRequest,
};
