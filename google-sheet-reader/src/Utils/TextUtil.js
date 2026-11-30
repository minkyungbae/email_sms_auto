/**
 * @file TextUtil.js
 * @author 배민경
 * @created 2026-11-30
 * @updated 2026-11-30
 * @description
 * 서버 공통 문자열 정규화 함수
 *
 * 주요 기능:
 * - 전화번호 숫자만 남기기 (010-1234-5678 → 01012345678)
 * - 비교용 문자열 만들기 (앞뒤·내부 공백 제거)
 *
 * @history
 * 20261130 추가: GroupService / NotificationTargetService / SmsService 에 각각 있던 정규화 함수를 공통화
 */


// =============================================================
// 1. 전화번호 정규화: 숫자 이외의 문자 제거
// =============================================================
function normalizePhone(phone) {

    return String(phone ?? "").replace(/\D/g, "");
}


// =============================================================
// 2. 비교용 문자열 정규화: 문자열 변환, 앞뒤 공백 제거, 내부 공백 제거
// =============================================================
function removeSpaces(value) {

    return String(value ?? "")
        .trim()
        .replace(/\s+/g, "");
}


module.exports = {
    normalizePhone,
    removeSpaces,
};
