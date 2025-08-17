package com.example.pumpvisualization.controller;

import com.example.pumpvisualization.common.Result;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import com.example.pumpvisualization.service.DataBufferService;
import com.example.pumpvisualization.service.DeviceCommunicationService;
import com.example.pumpvisualization.service.TimeSeriesDataService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 实时数据控制器
 * 提供实时数据查询和管理接口
 */
@Slf4j
@RestController
@RequestMapping("/realtime")
@CrossOrigin(origins = "*")
public class RealtimeDataController {

    @Autowired
    private DeviceCommunicationService deviceCommunicationService;

    @Autowired
    private DataBufferService dataBufferService;

    @Autowired
    private TimeSeriesDataService timeSeriesDataService;

    /**
     * 获取实时数据
     * @param pumpId 泵组ID
     * @return 实时数据
     */
    @GetMapping("/current/{pumpId}")
    public Result<RealtimeDataDTO> getCurrentData(@PathVariable String pumpId) {
        try {
            RealtimeDataDTO data = deviceCommunicationService.readRealtimeData(pumpId);
            if (data != null) {
                return Result.success(data);
            } else {
                return Result.error("获取实时数据失败");
            }
        } catch (Exception e) {
            log.error("获取实时数据失败: pumpId={}", pumpId, e);
            return Result.error("获取实时数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取最新的N条缓存数据
     * @param count 数据条数
     * @return 数据列表
     */
    @GetMapping("/latest")
    public Result<List<RealtimeDataDTO>> getLatestData(@RequestParam(defaultValue = "10") int count) {
        try {
            List<RealtimeDataDTO> data = dataBufferService.getLatestData(count);
            return Result.success(data);
        } catch (Exception e) {
            log.error("获取最新数据失败: count={}", count, e);
            return Result.error("获取最新数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取指定时间范围的缓存数据
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 数据列表
     */
    @GetMapping("/range")
    public Result<List<RealtimeDataDTO>> getDataByTimeRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        try {
            List<RealtimeDataDTO> data = dataBufferService.getDataByTimeRange(startTime, endTime);
            return Result.success(data);
        } catch (Exception e) {
            log.error("获取时间范围数据失败: startTime={}, endTime={}", startTime, endTime, e);
            return Result.error("获取时间范围数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取历史数据
     * @param measurement 测量名称
     * @param pumpId 泵组ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 历史数据
     */
    @GetMapping("/history")
    public Result<List<Map<String, Object>>> getHistoryData(
            @RequestParam String measurement,
            @RequestParam String pumpId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        try {
            List<Map<String, Object>> data = timeSeriesDataService.queryHistoryData(
                    measurement, pumpId, startTime, endTime);
            return Result.success(data);
        } catch (Exception e) {
            log.error("获取历史数据失败: measurement={}, pumpId={}", measurement, pumpId, e);
            return Result.error("获取历史数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取聚合数据
     * @param measurement 测量名称
     * @param pumpId 泵组ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param window 聚合窗口
     * @param aggregateFunction 聚合函数
     * @return 聚合数据
     */
    @GetMapping("/aggregated")
    public Result<List<Map<String, Object>>> getAggregatedData(
            @RequestParam String measurement,
            @RequestParam String pumpId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @RequestParam(defaultValue = "1m") String window,
            @RequestParam(defaultValue = "mean") String aggregateFunction) {
        try {
            List<Map<String, Object>> data = timeSeriesDataService.queryAggregatedData(
                    measurement, pumpId, startTime, endTime, window, aggregateFunction);
            return Result.success(data);
        } catch (Exception e) {
            log.error("获取聚合数据失败: measurement={}, pumpId={}", measurement, pumpId, e);
            return Result.error("获取聚合数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取设备连接状态
     * @return 连接状态
     */
    @GetMapping("/connection/status")
    public Result<Map<String, Object>> getConnectionStatus() {
        try {
            Map<String, Object> status = new HashMap<>();
            status.put("connected", deviceCommunicationService.isConnected());
            status.put("status", deviceCommunicationService.getConnectionStatus());
            return Result.success(status);
        } catch (Exception e) {
            log.error("获取连接状态失败", e);
            return Result.error("获取连接状态失败: " + e.getMessage());
        }
    }

    /**
     * 重连设备
     * @return 重连结果
     */
    @PostMapping("/connection/reconnect")
    public Result<Boolean> reconnectDevice() {
        try {
            boolean success = deviceCommunicationService.reconnect();
            if (success) {
                return Result.success(true, "设备重连成功");
            } else {
                return Result.error("设备重连失败");
            }
        } catch (Exception e) {
            log.error("设备重连失败", e);
            return Result.error("设备重连失败: " + e.getMessage());
        }
    }

    /**
     * 获取缓冲池统计信息
     * @return 统计信息
     */
    @GetMapping("/buffer/statistics")
    public Result<DataBufferService.BufferStatistics> getBufferStatistics() {
        try {
            DataBufferService.BufferStatistics statistics = dataBufferService.getStatistics();
            return Result.success(statistics);
        } catch (Exception e) {
            log.error("获取缓冲池统计信息失败", e);
            return Result.error("获取缓冲池统计信息失败: " + e.getMessage());
        }
    }

    /**
     * 清理缓冲池过期数据
     * @return 清理结果
     */
    @PostMapping("/buffer/cleanup")
    public Result<String> cleanupBufferData() {
        try {
            dataBufferService.cleanupExpiredData();
            return Result.success("缓冲池数据清理完成");
        } catch (Exception e) {
            log.error("清理缓冲池数据失败", e);
            return Result.error("清理缓冲池数据失败: " + e.getMessage());
        }
    }

    /**
     * 清空缓冲池
     * @return 清空结果
     */
    @PostMapping("/buffer/clear")
    public Result<String> clearBuffer() {
        try {
            dataBufferService.clear();
            return Result.success("缓冲池已清空");
        } catch (Exception e) {
            log.error("清空缓冲池失败", e);
            return Result.error("清空缓冲池失败: " + e.getMessage());
        }
    }

    /**
     * 获取测点数据
     * @param pumpId 泵组ID
     * @param pointId 测点ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 测点数据
     */
    @GetMapping("/point/{pumpId}/{pointId}")
    public Result<List<Map<String, Object>>> getPointData(
            @PathVariable String pumpId,
            @PathVariable String pointId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        try {
            // 根据测点类型查询不同的测量数据
            String measurement = determinePointMeasurement(pointId);
            List<Map<String, Object>> data = timeSeriesDataService.queryHistoryData(
                    measurement, pumpId, startTime, endTime);
            return Result.success(data);
        } catch (Exception e) {
            log.error("获取测点数据失败: pumpId={}, pointId={}", pumpId, pointId, e);
            return Result.error("获取测点数据失败: " + e.getMessage());
        }
    }

    /**
     * 根据测点ID确定测量类型
     */
    private String determinePointMeasurement(String pointId) {
        if (pointId.contains("vibration") || pointId.contains("motor") || pointId.contains("pump")) {
            return "vibration";
        } else if (pointId.contains("pressure")) {
            return "pressure";
        } else if (pointId.contains("temperature")) {
            return "temperature";
        } else if (pointId.contains("power")) {
            return "power";
        } else if (pointId.contains("speed")) {
            return "speed";
        } else {
            return "vibration"; // 默认为振动数据
        }
    }
}
