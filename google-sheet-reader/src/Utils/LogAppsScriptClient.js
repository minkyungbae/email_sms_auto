/**
 * @file LogAppsScriptClient.js
 * @author 배민경
 * @created 2026-11-30
 * @updated 2026-11-30
 * @description
 * LOG Apps Script(발송 로그 스프레드시트) POST 요청 공통 처리
 *
 * 주요 기능:
 * - LOG Apps Script URL / 인증키 / 스프레드시트 ID 설정 확인
 * - 요청 시간 제한(AbortController) 및 JSON 응답 파싱
 * - HTTP 상태와 응답의 success 값 확인
 *
 * 오류 구분:
 * - 설정 누락: error.isConfigError = true
 * - 시간 초과: error.name === "AbortError" (fetch 오류 그대로 전달)
 * - JSON 아님: error.isInvalidJson = true
 * - 처리 실패: error.appsScriptMessage (Apps Script가 보낸 message)
 * 
 * @history
 * 20261130 추가: logRoutes / LogService / DataQueryService / OperationService 에 각각 있던 Apps Script 요청 코드를 공통화
*/

const SHEET_CONFIG = require("../Configs/SheetConfig.js");


// =============================================================
// 1. 설정
// =============================================================
const DEFAULT_TIMEOUT_MS = 120000; // 120초
const RESPONSE_PREVIEW_LENGTH = 500;


// =============================================================
// 2. 설정 누락 오류 생성
// =============================================================
function createConfigError(message) {

    const error = new Error(message);
    error.isConfigError = true;

    return error;
}


// =============================================================
// 3. LOG Apps Script 연결 설정 확인
// 반환: { url, token, spreadsheetId }
// =============================================================
function getLogAppsScriptSettings() {

    const LOG_CONFIG = SHEET_CONFIG.LOG;

    const url = LOG_CONFIG?.APPS_SCRIPT_URL;
    const token = LOG_CONFIG?.TOKEN;
    const spreadsheetId = LOG_CONFIG?.SPREADSHEET?.ID;

    if (!url) throw createConfigError("로그 Apps Script URL이 설정되지 않았습니다.");
    if (!token) throw createConfigError("로그 API 인증키가 설정되지 않았습니다.");
    if (!spreadsheetId) throw createConfigError("로그 스프레드시트 ID가 설정되지 않았습니다.");

    if (typeof fetch !== "function") {
        throw createConfigError("현재 Node.js 환경에서 fetch를 사용할 수 없습니다.");
    }

    return { url, token, spreadsheetId };
}


// =============================================================
// 4. 응답 본문 JSON 파싱
// =============================================================
function parseJsonText(responseText, response, { logPrefix, invalidJsonMessage }) {

    try {
        return JSON.parse(responseText);

    } catch (parseError) {

        const contentType = response.headers.get("content-type") || "Content-Type 없음";

        console.error(`${logPrefix} 응답 JSON 파싱 실패 (HTTP ${response.status}, ${contentType})`);
        console.error(`${logPrefix} 응답 내용: ${responseText.slice(0, RESPONSE_PREVIEW_LENGTH)}`);

        const error = new Error(`${invalidJsonMessage}: HTTP ${response.status}`);
        error.isInvalidJson = true;

        throw error;
    }
}


// =============================================================
// 5. LOG Apps Script POST 요청
//
// body: action 등 요청 데이터 (token, spreadsheetId는 자동 추가)
// options:
// - timeoutMs          : 요청 제한 시간 (기본 120초)
// - logPrefix          : 콘솔 로그 앞에 붙일 이름
// - invalidJsonMessage : JSON 파싱 실패 시 오류 문구
// - failureMessage     : 처리 실패 시 Apps Script message가 없을 때 쓸 문구
//
// 반환: Apps Script 응답 JSON (success: true)
// =============================================================
async function requestLogAppsScript(body, {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    logPrefix = "[LogAppsScriptClient]",
    invalidJsonMessage = "Apps Script 응답이 JSON 형식이 아닙니다",
    failureMessage = "Apps Script 요청 실패",
} = {}) {

    const { url, token, spreadsheetId } = getLogAppsScriptSettings();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            body: JSON.stringify({
                ...body,
                token,
                spreadsheetId,
            }),
            redirect: "follow",
            signal: controller.signal,
        });

        const responseText = await response.text();
        const payload = parseJsonText(responseText, response, { logPrefix, invalidJsonMessage });

        if (!response.ok || !payload?.success) {
            const error = new Error(payload?.message || `${failureMessage}: HTTP ${response.status}`);
            error.appsScriptMessage = String(payload?.message ?? "");

            throw error;
        }

        return payload;

    } finally {
        clearTimeout(timeoutId);
    }
}


module.exports = {
    getLogAppsScriptSettings,
    requestLogAppsScript,
};
