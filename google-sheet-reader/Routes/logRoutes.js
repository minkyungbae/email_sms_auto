/**
 * @file logRoutes.js
 * @author 배민경
 * @created 2026-11-19
 * @updated 2026-11-30
 * @description
 * Google Sheets 발송 로그 조회 및 수동 확인 상태 수정 API 라우터
 *
 * 주요 기능:
 * - Apps Script 발송 로그 조회 요청
 * - 서버 설정의 인증 토큰 및 스프레드시트 ID 사용
 * - API 응답 형식 통일
 * - 요청 시간 초과 및 오류 처리
 *
 * @history
 * 20261124 수정: 발송 로그의 수동 확인 상태 수정 요청
 * 20261130 리팩터링:
 * - Apps Script 요청 → LogAppsScriptClient / DataQueryService.fetchLogRecords 사용
 * - createResponse → RouteHelper 공통 함수 사용
 */

const express = require("express");
const router = express.Router();

const { createResponse } = require("../src/Utils/RouteHelper.js");
const { requestLogAppsScript } = require("../src/Utils/LogAppsScriptClient.js");
const { fetchLogRecords } = require("../src/Services/DataQueryService.js");


// =============================================================
// 1. 로그 API 설정
// =============================================================
const LOG_PREFIX = "[logRoutes.js]";
const REQUEST_TIMEOUT_MS = 120000;


// =============================================================
// 2. 발송 로그 조회 API
//
// GET /api/logs
// =============================================================
router.get("/", async (req, res) => {

    try {
        console.log("");

        const records = await fetchLogRecords();

        return res.status(200).json(
            createResponse(
                true,
                records,
                "발송 로그 조회가 완료되었습니다.",
                records.length
            )
        );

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
