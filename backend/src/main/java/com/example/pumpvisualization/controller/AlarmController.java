package com.example.pumpvisualization.controller;

import com.example.pumpvisualization.common.Result;
import com.example.pumpvisualization.entity.AlarmRecord;
import com.example.pumpvisualization.service.AlarmService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 告警控制器
 * 提供告警管理接口
 */
@Slf4j
@RestController
@RequestMapping("/alarm")
@CrossOrigin(origins = "*")
public class AlarmController {

    @Autowired
    private AlarmService alarmService;

    /**
     * 获取活跃告警列表
     * @param pumpId 泵组ID
     * @return 活跃告警列表
     */
    @GetMapping("/active")
    public Result<List<AlarmRecord>> getActiveAlarms(@RequestParam(required = false) String pumpId) {
        try {
            List<AlarmRecord> alarms = alarmService.getActiveAlarms(pumpId);
            return Result.success(alarms);
        } catch (Exception e) {
            log.error("获取活跃告警失败: pumpId={}", pumpId, e);
            return Result.error("获取活跃告警失败: " + e.getMessage());
        }
    }

    /**
     * 确认告警
     * @param alarmId 告警ID
     * @param operator 操作人
     * @param remark 备注
     * @return 确认结果
     */
    @PostMapping("/acknowledge/{alarmId}")
    public Result<String> acknowledgeAlarm(
            @PathVariable Long alarmId,
            @RequestParam String operator,
            @RequestParam(required = false) String remark) {
        try {
            alarmService.acknowledgeAlarm(alarmId, operator, remark);
            return Result.success("告警确认成功");
        } catch (Exception e) {
            log.error("确认告警失败: alarmId={}", alarmId, e);
            return Result.error("确认告警失败: " + e.getMessage());
        }
    }

    /**
     * 清除告警
     * @param alarmId 告警ID
     * @param operator 操作人
     * @param remark 备注
     * @return 清除结果
     */
    @PostMapping("/clear/{alarmId}")
    public Result<String> clearAlarm(
            @PathVariable Long alarmId,
            @RequestParam String operator,
            @RequestParam(required = false) String remark) {
        try {
            alarmService.clearAlarm(alarmId, operator, remark);
            return Result.success("告警清除成功");
        } catch (Exception e) {
            log.error("清除告警失败: alarmId={}", alarmId, e);
            return Result.error("清除告警失败: " + e.getMessage());
        }
    }

    /**
     * 清理告警缓存
     * @return 清理结果
     */
    @PostMapping("/cache/cleanup")
    public Result<String> cleanupAlarmCache() {
        try {
            alarmService.cleanupAlarmCache();
            return Result.success("告警缓存清理完成");
        } catch (Exception e) {
            log.error("清理告警缓存失败", e);
            return Result.error("清理告警缓存失败: " + e.getMessage());
        }
    }
}
