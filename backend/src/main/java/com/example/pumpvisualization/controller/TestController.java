package com.example.pumpvisualization.controller;

import com.example.pumpvisualization.common.Result;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import com.example.pumpvisualization.entity.AlarmRecord;
import com.example.pumpvisualization.service.AlarmService;
import com.example.pumpvisualization.service.DataBufferService;
import com.example.pumpvisualization.service.TimeSeriesDataService;
import com.example.pumpvisualization.service.WebSocketService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 测试控制器
 * 用于测试后端功能
 */
@Slf4j
@RestController
@RequestMapping("/test")
@CrossOrigin(origins = "*")
public class TestController {

    @Autowired
    private DataBufferService dataBufferService;

    @Autowired
    private TimeSeriesDataService timeSeriesDataService;

    @Autowired
    private AlarmService alarmService;

    @Autowired
    private WebSocketService webSocketService;

    /**
     * 生成测试数据
     * @param count 数据条数
     * @return 生成结果
     */
    @PostMapping("/generate-data/{count}")
    public Result<String> generateTestData(@PathVariable int count) {
        try {
            for (int i = 0; i < count; i++) {
                RealtimeDataDTO data = generateMockRealtimeData("pump1");
                
                // 添加到缓冲池
                dataBufferService.addData(data);
                
                // 写入时序数据库
                timeSeriesDataService.writeRealtimeData(data);
                
                // 检查告警
                alarmService.checkAlarms(data);
                
                // 推送到前端
                webSocketService.pushRealtimeData(data);
                
                Thread.sleep(100); // 间隔100ms
            }
            
            return Result.success("成功生成" + count + "条测试数据");
        } catch (Exception e) {
            log.error("生成测试数据失败", e);
            return Result.error("生成测试数据失败: " + e.getMessage());
        }
    }

    /**
     * 生成测试告警
     * @return 生成结果
     */
    @PostMapping("/generate-alarm")
    public Result<String> generateTestAlarm() {
        try {
            // 生成高振动数据触发告警
            RealtimeDataDTO data = generateHighVibrationData("pump1");
            
            // 检查告警
            alarmService.checkAlarms(data);
            
            return Result.success("成功生成测试告警");
        } catch (Exception e) {
            log.error("生成测试告警失败", e);
            return Result.error("生成测试告警失败: " + e.getMessage());
        }
    }

    /**
     * 测试WebSocket推送
     * @return 推送结果
     */
    @PostMapping("/websocket-push")
    public Result<String> testWebSocketPush() {
        try {
            // 推送测试数据
            RealtimeDataDTO data = generateMockRealtimeData("pump1");
            webSocketService.pushRealtimeData(data);
            
            // 推送测试告警
            AlarmRecord alarm = new AlarmRecord();
            alarm.setPumpId("pump1");
            alarm.setAlarmType("TEST_ALARM");
            alarm.setAlarmLevel("WARNING");
            alarm.setDescription("测试告警");
            alarm.setCurrentValue(3.5);
            alarm.setThresholdValue(3.0);
            alarm.setStatus("ACTIVE");
            alarm.setAlarmTime(LocalDateTime.now());
            
            webSocketService.pushAlarm(alarm);
            
            // 推送系统状态
            Map<String, Object> status = new HashMap<>();
            status.put("test", true);
            status.put("timestamp", System.currentTimeMillis());
            webSocketService.pushSystemStatus(status);
            
            return Result.success("WebSocket推送测试完成");
        } catch (Exception e) {
            log.error("WebSocket推送测试失败", e);
            return Result.error("WebSocket推送测试失败: " + e.getMessage());
        }
    }

    /**
     * 清理测试数据
     * @return 清理结果
     */
    @PostMapping("/cleanup")
    public Result<String> cleanupTestData() {
        try {
            // 清空缓冲池
            dataBufferService.clear();
            
            return Result.success("测试数据清理完成");
        } catch (Exception e) {
            log.error("清理测试数据失败", e);
            return Result.error("清理测试数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取测试统计信息
     * @return 统计信息
     */
    @GetMapping("/statistics")
    public Result<Map<String, Object>> getTestStatistics() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // 缓冲池统计
            DataBufferService.BufferStatistics bufferStats = dataBufferService.getStatistics();
            stats.put("bufferStatistics", bufferStats);
            
            // 活跃告警统计
            List<AlarmRecord> activeAlarms = alarmService.getActiveAlarms(null);
            stats.put("activeAlarmCount", activeAlarms.size());
            
            return Result.success(stats);
        } catch (Exception e) {
            log.error("获取测试统计信息失败", e);
            return Result.error("获取测试统计信息失败: " + e.getMessage());
        }
    }

    /**
     * 生成模拟实时数据
     */
    private RealtimeDataDTO generateMockRealtimeData(String pumpId) {
        return RealtimeDataDTO.builder()
                .pumpId(pumpId)
                .timestamp(LocalDateTime.now())
                .power(RealtimeDataDTO.PowerData.builder()
                        .value(86.45 + (Math.random() - 0.5) * 2)
                        .unit("kW")
                        .status("正常")
                        .build())
                .speed(RealtimeDataDTO.SpeedData.builder()
                        .value(301.51 + (Math.random() - 0.5) * 10)
                        .unit("rpm")
                        .status("正常")
                        .build())
                .vibrations(generateMockVibrations())
                .temperature(RealtimeDataDTO.TemperatureData.builder()
                        .value(25.0 + (Math.random() - 0.5) * 5)
                        .unit("°C")
                        .status("正常")
                        .build())
                .pressures(generateMockPressures())
                .orbits(generateMockOrbits())
                .build();
    }

    /**
     * 生成高振动数据（用于触发告警）
     */
    private RealtimeDataDTO generateHighVibrationData(String pumpId) {
        List<RealtimeDataDTO.VibrationData> vibrations = new ArrayList<>();
        
        vibrations.add(RealtimeDataDTO.VibrationData.builder()
                .pointId("motor_x")
                .pointName("电机X下支承点")
                .xValue(5.5) // 超过高报阈值5.0
                .yValue(3.2) // 超过预警阈值3.0
                .unit("mm/s")
                .status("异常")
                .waveform(generateMockWaveform())
                .spectrum(generateMockSpectrum())
                .build());
        
        return RealtimeDataDTO.builder()
                .pumpId(pumpId)
                .timestamp(LocalDateTime.now())
                .power(RealtimeDataDTO.PowerData.builder()
                        .value(86.45)
                        .unit("kW")
                        .status("正常")
                        .build())
                .speed(RealtimeDataDTO.SpeedData.builder()
                        .value(301.51)
                        .unit("rpm")
                        .status("正常")
                        .build())
                .vibrations(vibrations)
                .temperature(RealtimeDataDTO.TemperatureData.builder()
                        .value(25.0)
                        .unit("°C")
                        .status("正常")
                        .build())
                .build();
    }

    private List<RealtimeDataDTO.VibrationData> generateMockVibrations() {
        List<RealtimeDataDTO.VibrationData> vibrations = new ArrayList<>();
        
        vibrations.add(RealtimeDataDTO.VibrationData.builder()
                .pointId("motor_x")
                .pointName("电机X下支承点")
                .xValue(1.2 + (Math.random() - 0.5) * 0.4)
                .yValue(1.2 + (Math.random() - 0.5) * 0.4)
                .unit("mm/s")
                .status("正常")
                .waveform(generateMockWaveform())
                .spectrum(generateMockSpectrum())
                .build());
        
        return vibrations;
    }

    private List<RealtimeDataDTO.PressureData> generateMockPressures() {
        List<RealtimeDataDTO.PressureData> pressures = new ArrayList<>();
        
        pressures.add(RealtimeDataDTO.PressureData.builder()
                .pointId("outlet_pressure")
                .pointName("泵出口压力脉动")
                .value(300.0 + (Math.random() - 0.5) * 50)
                .unit("kPa")
                .status("正常")
                .waveform(generateMockWaveform())
                .build());
        
        return pressures;
    }

    private List<RealtimeDataDTO.OrbitData> generateMockOrbits() {
        List<RealtimeDataDTO.OrbitData> orbits = new ArrayList<>();
        
        orbits.add(RealtimeDataDTO.OrbitData.builder()
                .pointId("lower_guide")
                .pointName("下导轴心轨迹")
                .points(generateMockOrbitPoints())
                .build());
        
        return orbits;
    }

    private List<Double> generateMockWaveform() {
        List<Double> waveform = new ArrayList<>();
        for (int i = 0; i < 100; i++) {
            waveform.add(Math.sin(i * 0.1) * 30 + Math.random() * 10);
        }
        return waveform;
    }

    private List<RealtimeDataDTO.SpectrumPoint> generateMockSpectrum() {
        List<RealtimeDataDTO.SpectrumPoint> spectrum = new ArrayList<>();
        for (int i = 0; i < 50; i++) {
            spectrum.add(RealtimeDataDTO.SpectrumPoint.builder()
                    .frequency(i * 20.0)
                    .amplitude(Math.random() * 50)
                    .build());
        }
        return spectrum;
    }

    private List<RealtimeDataDTO.OrbitPoint> generateMockOrbitPoints() {
        List<RealtimeDataDTO.OrbitPoint> points = new ArrayList<>();
        for (int i = 0; i < 100; i++) {
            double angle = i * 2 * Math.PI / 100;
            points.add(RealtimeDataDTO.OrbitPoint.builder()
                    .x(50 * Math.cos(angle) + Math.random() * 5)
                    .y(50 * Math.sin(angle) + Math.random() * 5)
                    .build());
        }
        return points;
    }
}
