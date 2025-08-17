package com.example.pumpvisualization.service;

import com.example.pumpvisualization.config.DataConfig;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import com.example.pumpvisualization.entity.AlarmRecord;
import com.example.pumpvisualization.mapper.AlarmRecordMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * 告警服务
 * 用于监控数据异常并触发告警
 */
@Slf4j
@Service
public class AlarmService {

    @Autowired
    private DataConfig dataConfig;

    @Autowired
    private AlarmRecordMapper alarmRecordMapper;

    @Autowired
    private DataBufferService dataBufferService;

    @Autowired
    private WebSocketService webSocketService;

    // 告警状态缓存，避免重复告警
    private final ConcurrentMap<String, LocalDateTime> alarmStatusCache = new ConcurrentHashMap<>();

    // 告警抑制时间（分钟）
    private static final int ALARM_SUPPRESS_MINUTES = 5;

    /**
     * 检查数据是否触发告警
     * @param data 实时数据
     */
    public void checkAlarms(RealtimeDataDTO data) {
        if (!dataConfig.getAlarm().isEnabled()) {
            return;
        }

        List<AlarmRecord> alarms = new ArrayList<>();

        // 检查振动告警
        if (data.getVibrations() != null) {
            for (RealtimeDataDTO.VibrationData vibration : data.getVibrations()) {
                alarms.addAll(checkVibrationAlarms(data, vibration));
            }
        }

        // 检查温度告警
        if (data.getTemperature() != null) {
            alarms.addAll(checkTemperatureAlarms(data));
        }

        // 检查压力告警
        if (data.getPressures() != null) {
            for (RealtimeDataDTO.PressureData pressure : data.getPressures()) {
                alarms.addAll(checkPressureAlarms(data, pressure));
            }
        }

        // 处理告警
        for (AlarmRecord alarm : alarms) {
            processAlarm(alarm);
        }
    }

    /**
     * 检查振动告警
     */
    private List<AlarmRecord> checkVibrationAlarms(RealtimeDataDTO data, RealtimeDataDTO.VibrationData vibration) {
        List<AlarmRecord> alarms = new ArrayList<>();
        DataConfig.ThresholdConfig thresholds = dataConfig.getAlarm().getThresholds();

        // 检查X方向振动
        if (vibration.getXValue() != null) {
            if (vibration.getXValue() >= thresholds.getVibrationHigh()) {
                alarms.add(createAlarmRecord(data, "VIBRATION_HIGH", 
                    vibration.getPointName() + " X方向振动高报", 
                    vibration.getXValue(), thresholds.getVibrationHigh(), "HIGH"));
            } else if (vibration.getXValue() >= thresholds.getVibrationWarning()) {
                alarms.add(createAlarmRecord(data, "VIBRATION_WARNING", 
                    vibration.getPointName() + " X方向振动预警", 
                    vibration.getXValue(), thresholds.getVibrationWarning(), "WARNING"));
            }
        }

        // 检查Y方向振动
        if (vibration.getYValue() != null) {
            if (vibration.getYValue() >= thresholds.getVibrationHigh()) {
                alarms.add(createAlarmRecord(data, "VIBRATION_HIGH", 
                    vibration.getPointName() + " Y方向振动高报", 
                    vibration.getYValue(), thresholds.getVibrationHigh(), "HIGH"));
            } else if (vibration.getYValue() >= thresholds.getVibrationWarning()) {
                alarms.add(createAlarmRecord(data, "VIBRATION_WARNING", 
                    vibration.getPointName() + " Y方向振动预警", 
                    vibration.getYValue(), thresholds.getVibrationWarning(), "WARNING"));
            }
        }

        return alarms;
    }

    /**
     * 检查温度告警
     */
    private List<AlarmRecord> checkTemperatureAlarms(RealtimeDataDTO data) {
        List<AlarmRecord> alarms = new ArrayList<>();
        DataConfig.ThresholdConfig thresholds = dataConfig.getAlarm().getThresholds();

        if (data.getTemperature().getValue() != null) {
            double temperature = data.getTemperature().getValue();
            
            if (temperature >= thresholds.getTemperatureHigh()) {
                alarms.add(createAlarmRecord(data, "TEMPERATURE_HIGH", 
                    "温度高报", temperature, thresholds.getTemperatureHigh(), "HIGH"));
            } else if (temperature >= thresholds.getTemperatureWarning()) {
                alarms.add(createAlarmRecord(data, "TEMPERATURE_WARNING", 
                    "温度预警", temperature, thresholds.getTemperatureWarning(), "WARNING"));
            }
        }

        return alarms;
    }

    /**
     * 检查压力告警
     */
    private List<AlarmRecord> checkPressureAlarms(RealtimeDataDTO data, RealtimeDataDTO.PressureData pressure) {
        List<AlarmRecord> alarms = new ArrayList<>();
        DataConfig.ThresholdConfig thresholds = dataConfig.getAlarm().getThresholds();

        if (pressure.getValue() != null) {
            double pressureValue = pressure.getValue();
            
            if (pressureValue >= thresholds.getPressureHigh()) {
                alarms.add(createAlarmRecord(data, "PRESSURE_HIGH", 
                    pressure.getPointName() + " 压力高报", 
                    pressureValue, thresholds.getPressureHigh(), "HIGH"));
            } else if (pressureValue >= thresholds.getPressureWarning()) {
                alarms.add(createAlarmRecord(data, "PRESSURE_WARNING", 
                    pressure.getPointName() + " 压力预警", 
                    pressureValue, thresholds.getPressureWarning(), "WARNING"));
            }
        }

        return alarms;
    }

    /**
     * 创建告警记录
     */
    private AlarmRecord createAlarmRecord(RealtimeDataDTO data, String alarmType, String description, 
                                        double currentValue, double threshold, String level) {
        AlarmRecord alarm = new AlarmRecord();
        alarm.setPumpId(data.getPumpId());
        alarm.setAlarmType(alarmType);
        alarm.setAlarmLevel(level);
        alarm.setDescription(description);
        alarm.setCurrentValue(currentValue);
        alarm.setThresholdValue(threshold);
        alarm.setAlarmTime(data.getTimestamp());
        alarm.setStatus("ACTIVE");
        alarm.setCreateTime(LocalDateTime.now());
        
        return alarm;
    }

    /**
     * 处理告警
     */
    private void processAlarm(AlarmRecord alarm) {
        String alarmKey = generateAlarmKey(alarm);
        
        // 检查告警抑制
        LocalDateTime lastAlarmTime = alarmStatusCache.get(alarmKey);
        if (lastAlarmTime != null && 
            lastAlarmTime.plusMinutes(ALARM_SUPPRESS_MINUTES).isAfter(LocalDateTime.now())) {
            log.debug("告警被抑制: {}", alarm.getDescription());
            return;
        }

        try {
            // 保存告警记录到数据库
            alarmRecordMapper.insert(alarm);
            
            // 更新告警状态缓存
            alarmStatusCache.put(alarmKey, alarm.getAlarmTime());
            
            // 获取告警回溯数据
            List<RealtimeDataDTO> lookbackData = dataBufferService.getAlarmLookbackData(alarm.getAlarmTime());
            
            // 发送告警通知
            sendAlarmNotification(alarm, lookbackData);
            
            log.warn("触发告警: {} - {} (当前值: {}, 阈值: {})", 
                    alarm.getAlarmLevel(), alarm.getDescription(), 
                    alarm.getCurrentValue(), alarm.getThresholdValue());
            
        } catch (Exception e) {
            log.error("处理告警失败", e);
        }
    }

    /**
     * 生成告警键
     */
    private String generateAlarmKey(AlarmRecord alarm) {
        return String.format("%s_%s_%s", 
                alarm.getPumpId(), alarm.getAlarmType(), alarm.getAlarmLevel());
    }

    /**
     * 发送告警通知
     */
    private void sendAlarmNotification(AlarmRecord alarm, List<RealtimeDataDTO> lookbackData) {
        // 1. WebSocket推送到前端
        webSocketService.pushAlarm(alarm);

        // 2. 这里可以实现其他告警通知方式：
        // - 邮件通知
        // - 短信通知
        // - 钉钉/企业微信通知
        // - 写入消息队列

        log.info("发送告警通知: {} - {}, 回溯数据量: {}",
                alarm.getAlarmLevel(), alarm.getDescription(), lookbackData.size());

        // TODO: 实现其他通知逻辑
    }

    /**
     * 确认告警
     * @param alarmId 告警ID
     * @param operator 操作人
     * @param remark 备注
     */
    public void acknowledgeAlarm(Long alarmId, String operator, String remark) {
        try {
            AlarmRecord alarm = alarmRecordMapper.selectById(alarmId);
            if (alarm != null && "ACTIVE".equals(alarm.getStatus())) {
                alarm.setStatus("ACKNOWLEDGED");
                alarm.setAckOperator(operator);
                alarm.setAckTime(LocalDateTime.now());
                alarm.setRemark(remark);
                alarm.setUpdateTime(LocalDateTime.now());
                
                alarmRecordMapper.updateById(alarm);
                
                log.info("告警已确认: ID={}, 操作人={}", alarmId, operator);
            }
        } catch (Exception e) {
            log.error("确认告警失败: ID={}", alarmId, e);
            throw new RuntimeException("确认告警失败", e);
        }
    }

    /**
     * 清除告警
     * @param alarmId 告警ID
     * @param operator 操作人
     * @param remark 备注
     */
    public void clearAlarm(Long alarmId, String operator, String remark) {
        try {
            AlarmRecord alarm = alarmRecordMapper.selectById(alarmId);
            if (alarm != null && !"CLEARED".equals(alarm.getStatus())) {
                alarm.setStatus("CLEARED");
                alarm.setClearOperator(operator);
                alarm.setClearTime(LocalDateTime.now());
                alarm.setRemark(remark);
                alarm.setUpdateTime(LocalDateTime.now());
                
                alarmRecordMapper.updateById(alarm);
                
                // 从缓存中移除
                String alarmKey = generateAlarmKey(alarm);
                alarmStatusCache.remove(alarmKey);
                
                log.info("告警已清除: ID={}, 操作人={}", alarmId, operator);
            }
        } catch (Exception e) {
            log.error("清除告警失败: ID={}", alarmId, e);
            throw new RuntimeException("清除告警失败", e);
        }
    }

    /**
     * 获取活跃告警列表
     * @param pumpId 泵组ID
     * @return 活跃告警列表
     */
    public List<AlarmRecord> getActiveAlarms(String pumpId) {
        try {
            return alarmRecordMapper.selectActiveAlarms(pumpId);
        } catch (Exception e) {
            log.error("获取活跃告警失败: pumpId={}", pumpId, e);
            throw new RuntimeException("获取活跃告警失败", e);
        }
    }

    /**
     * 清理告警状态缓存
     */
    public void cleanupAlarmCache() {
        LocalDateTime cutoffTime = LocalDateTime.now().minusMinutes(ALARM_SUPPRESS_MINUTES * 2);
        
        alarmStatusCache.entrySet().removeIf(entry -> entry.getValue().isBefore(cutoffTime));
        
        log.debug("清理告警状态缓存完成，当前缓存大小: {}", alarmStatusCache.size());
    }
}
