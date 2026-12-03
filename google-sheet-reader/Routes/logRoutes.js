/**
 * @file logRoutes.js
 * @author 배민경
 * @created 2026-11-19
 * @updated 2026-12-03
 * @description
 * Google Sheets 발송 로그 조회 및 수동 확인 상태 수정 API 라우터
 *
 * 주요 기능:
 * - Apps Script 발송 로그 조회 요청 (서버 캐시 적용)
 * - 서버 설정의 인증 토큰 및 스프레드시트 ID 사용
 * - API 응답 형식 통일
 * - 요청 시간 초과 및 오류 처리
 *
 * @history
 * 20261124 수정: 발송 로그의 수동 확인 상태 수정 요청
 * 20261130 리팩터링:
 * - Apps Script 요청 → LogAppsScriptClient / DataQueryService.fetchLogRecords 사용
 * - createResponse → RouteHelper 공통 함수 사용
 * 20261203 수정: 발송 로그 조회에 서버 캐시 다시 적용
 * - 11/30 리팩터링에서 캐시 없는 fetchLogRecords를 직접 호출하던 문제 수정 → getLogRecords 사용
 * - ?refresh=1 이면 캐시를 무시하고 시트를 다시 조회
 * - 응답에 meta.fetchedAt(데이터 조회 시각), meta.cached(캐시 사용 여부) 추가
 * - 수동 발송 확인 상태 저장 후 캐시에 있는 로그도 함께 수정
 */

const express = require("express");
const router = express.Router();

const { createResponse, isRefreshRequest } = require("../src/Utils/RouteHelper.js"); // 20261203 수정: 새로고침 판별 추가
const { requestLogAppsScript } = require("../src/Utils/LogAppsScriptClient.js");
// 20261203 수정: fetchLogRecords → 캐시 조회(getLogRecords) / 캐시 수정(updateCachedManualConfirmation)
const {
    getLogRecords,
    updateCachedManualConfirmation,
} = require("../src/Services/DataQueryService.js");


// =============================================================
// 1. 로그 API 설정
// =============================================================
const LOG_PREFIX = "[logRoutes.js]";
const REQUEST_TIMEOUT_MS = 120000;


// =============================================================
// 2. 발송 로그 조회 API
//
// GET /api/logs
// GET /api/logs?refresh=1 : 캐시 무시 후 다시 조회 (20261203 추가)
// =============================================================
router.get("/", async (req, res) => {

    try {
        console.log("");

        // 20261203 수정: 서버 캐시 사용 (새로고침 요청이면 캐시 무시)
        const refresh = isRefreshRequest(req.query);
        const result = await getLogRecords({ refresh });
        const records = result.value;

        console.log(`${LOG_PREFIX} 발송 로그 조회 완료: ${records.length}건${result.cached ? " (캐시)" : ""}`);

        return res.status(200).json({
            ...createResponse(
                true,
                records,
                "발송 로그 조회가 완료되었습니다.",
                records.length
            ),
            meta: { fetchedAt: result.fetchedAt, cached: result.cached }, // 20261203 추가
        });

    } catch (error) {

        console.error("");
        console.error(`${LOG_PREFIX} 발송 로그 조회 실패`);
        console.error("오류 내용:", error.message);

        // 서버 설정 누락
        if (error.isConfigError) {
            return res.status(500).json(
                createResponse(false, null, error.message)
            );
        }

        // 요청 시간 초과
        if (error.isTimeout) {
            return res.status(504).json(
                createResponse(false, null, "발송 로그 조회 시간이 초과되었습니다.")
            );
        }

        return res.status(502).json(
            createResponse(
                false,
                null,
                error.message || "발송 로그 조회 중 오류가 발생했습니다."
            )
        );
    }
});


// =============================================================
// 3. 수동 발송 확인 상태 수정 API (20261124 추가)
//
// PATCH /api/logs/:id/manual-confirmation
// =============================================================
router.patch("/:id/manual-confirmation", async (req, res) => {

    const id = String(req.params.id || "").trim();
    const { confirmed } = req.body || {};

    // ---------------------------------------------------------
    // 3-1. 요청 데이터 검증
    // ---------------------------------------------------------
    if (!id) {
        return res.status(400).json(
            createResponse(false, null, "발송 로그 ID가 필요합니다.")
        );
    }

    if (typeof confirmed !== "boolean") {
        return res.status(400).json(
            createResponse(false, null, "confirmed 값은 true 또는 false여야 합니다.")
        );
    }


    try {
        // -----------------------------------------------------
        // 3-2. Apps Script 수정 요청
        // -----------------------------------------------------
        console.log("");
        console.log(`${LOG_PREFIX} 수동 발송 확인 상태 수정 시작: ${id}`);

        const responseData = await requestLogAppsScript(
            {
                action: "updateManualConfirmation",
                id,
                confirmed,
            },
            {
                timeoutMs: REQUEST_TIMEOUT_MS,
                logPrefix: LOG_PREFIX,
                failureMessage: "수동 확인 상태 수정 실패",
            }
        );


        // -----------------------------------------------------
        // 3-3. Apps Script 수정 결과 검증
        // -----------------------------------------------------
        const updatedRecord = responseData.data;

        if (
            !updatedRecord ||
            String(updatedRecord.ID || "") !== id ||
            String(updatedRecord.수동발송확인).toLowerCase() !== String(confirmed) ||
            typeof updatedRecord.수동확인일시 !== "string"
        ) {
            throw new Error("Apps Script 수정 응답에 필수 로그 정보가 없습니다.");
        }

        console.log(`${LOG_PREFIX} 수동 발송 확인 상태 수정 완료: ${id}`);

        // 20261203 추가: 캐시에 있는 발송 로그도 같은 값으로 수정
        // (다음 조회 때 캐시에서 이전 확인 상태가 보이지 않도록)
        updateCachedManualConfirmation(updatedRecord);


        // -----------------------------------------------------
        // 3-4. 수정 완료 응답
        // -----------------------------------------------------
        return res.status(200).json(
            createResponse(
                true,
                updatedRecord,
                responseData.message || "수동 발송 확인 상태가 저장되었습니다."
            )
        );

    } catch (error) {

        console.error("");
        console.error(`${LOG_PREFIX} 수동 발송 확인 상태 수정 실패`);
        console.error("오류 내용:", error.message);

        // 서버 설정 누락
        if (error.isConfigError) {
            return res.status(500).json(
                createResponse(false, null, error.message)
            );
        }

        // 요청 시간 초과
        if (error.name === "AbortError") {
            return res.status(504).json(
                createResponse(false, null, "수동 확인 상태 저장 시간이 초과되었습니다.")
            );
        }

        return res.status(502).json(
            createResponse(
                false,
                null,
                error.message || "수동 확인 상태 저장 중 오류가 발생했습니다."
            )
        );
    }
});


module.exports = router;
