/**
 * @file performanceRoutes.js
 * @author 배민경
 * @created 2026-11-25
 * @updated 2026-11-30
 * @description
 * 교육 실적 현황(수료실적_RAW) 조회 API 라우터
 *
 * GET /api/performance           : 수료 실적 전체 조회 (서버 캐시, CacheConfig.TTL_MINUTES)
 *                                  20261126 수정: 1분 → 공통 캐시 시간
 * GET /api/performance?refresh=1 : 캐시 무시 후 다시 조회
 *
 * @history
 * 20261130 리팩터링: createResponse / 새로고침 판별 → Utils/RouteHelper 공통 함수 사용
 */

const express = require("express");
const router = express.Router();

const { createResponse, isRefreshRequest } = require("../src/Utils/RouteHelper.js"); // 20261130 추가: 공통 응답·새로고침 판별

const {
    getPerformanceRecords,
} = require("../src/Services/PerformanceService.js");


// =============================================================
// 1. 수료 실적 조회 API
// =============================================================
router.get("/", async (req, res) => {

    try {
        const refresh = isRefreshRequest(req.query);

        const result = await getPerformanceRecords({ refresh });

        return res.json(createResponse(true, result));

    } catch (error) {

        console.error(`[performanceRoutes.js] 수료 실적 조회 실패: ${error.message}`);

        return res.status(500).json(
            createResponse(false, null, error.message || "수료 실적 조회에 실패했습니다.")
        );
    }
});


module.exports = router;
