package com.example.pumpvisualization.service;

import com.example.pumpvisualization.config.DataConfig;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

/**
 * 数据缓冲池服务测试
 */
@ExtendWith(MockitoExtension.class)
class DataBufferServiceTest {

    @Mock
    private DataConfig dataConfig;

    @InjectMocks
    private DataBufferService dataBufferService;

    @BeforeEach
    void setUp() {
        when(dataConfig.getBufferSize()).thenReturn(100);
        when(dataConfig.getRetentionDays()).thenReturn(7);
        when(dataConfig.getAutoExpandThreshold()).thenReturn(80);
        
        DataConfig.AlarmConfig alarmConfig = new DataConfig.AlarmConfig();
        alarmConfig.setLookbackCount(10);
        when(dataConfig.getAlarm()).thenReturn(alarmConfig);
    }

    @Test
    void testAddData() {
        // 创建测试数据
        RealtimeDataDTO data = createTestData("pump1");
        
        // 添加数据
        dataBufferService.addData(data);
        
        // 验证数据已添加
        DataBufferService.BufferStatistics stats = dataBufferService.getStatistics();
        assertEquals(1, stats.getCurrentSize());
    }

    @Test
    void testGetLatestData() {
        // 添加多条测试数据
        for (int i = 0; i < 5; i++) {
            RealtimeDataDTO data = createTestData("pump1");
            dataBufferService.addData(data);
        }
        
        // 获取最新的3条数据
        List<RealtimeDataDTO> latestData = dataBufferService.getLatestData(3);
        
        // 验证结果
        assertEquals(3, latestData.size());
    }

    @Test
    void testGetDataByTimeRange() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startTime = now.minusHours(1);
        LocalDateTime endTime = now.plusHours(1);
        
        // 添加测试数据
        RealtimeDataDTO data = createTestData("pump1");
        dataBufferService.addData(data);
        
        // 查询时间范围内的数据
        List<RealtimeDataDTO> rangeData = dataBufferService.getDataByTimeRange(startTime, endTime);
        
        // 验证结果
        assertEquals(1, rangeData.size());
    }

    @Test
    void testGetAlarmLookbackData() {
        LocalDateTime alarmTime = LocalDateTime.now();
        
        // 添加告警前的数据
        for (int i = 0; i < 15; i++) {
            RealtimeDataDTO data = createTestData("pump1");
            data.setTimestamp(alarmTime.minusMinutes(i + 1));
            dataBufferService.addData(data);
        }
        
        // 获取告警回溯数据
        List<RealtimeDataDTO> lookbackData = dataBufferService.getAlarmLookbackData(alarmTime);
        
        // 验证结果（应该返回10条数据，因为lookbackCount=10）
        assertEquals(10, lookbackData.size());
    }

    @Test
    void testBufferOverflow() {
        // 添加超过缓冲池大小的数据
        for (int i = 0; i < 150; i++) {
            RealtimeDataDTO data = createTestData("pump1");
            dataBufferService.addData(data);
        }
        
        // 验证缓冲池大小不超过限制
        DataBufferService.BufferStatistics stats = dataBufferService.getStatistics();
        assertEquals(100, stats.getCurrentSize());
    }

    @Test
    void testClear() {
        // 添加测试数据
        for (int i = 0; i < 5; i++) {
            RealtimeDataDTO data = createTestData("pump1");
            dataBufferService.addData(data);
        }
        
        // 清空缓冲池
        dataBufferService.clear();
        
        // 验证缓冲池已清空
        DataBufferService.BufferStatistics stats = dataBufferService.getStatistics();
        assertEquals(0, stats.getCurrentSize());
    }

    @Test
    void testStatistics() {
        // 添加测试数据
        for (int i = 0; i < 50; i++) {
            RealtimeDataDTO data = createTestData("pump1");
            dataBufferService.addData(data);
        }
        
        // 获取统计信息
        DataBufferService.BufferStatistics stats = dataBufferService.getStatistics();
        
        // 验证统计信息
        assertEquals(50, stats.getCurrentSize());
        assertEquals(100, stats.getMaxSize());
        assertEquals(50.0, stats.getUsagePercentage(), 0.01);
        assertNotNull(stats.getNewestDataTime());
        assertNotNull(stats.getOldestDataTime());
    }

    /**
     * 创建测试数据
     */
    private RealtimeDataDTO createTestData(String pumpId) {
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
                .temperature(RealtimeDataDTO.TemperatureData.builder()
                        .value(25.0)
                        .unit("°C")
                        .status("正常")
                        .build())
                .build();
    }
}
