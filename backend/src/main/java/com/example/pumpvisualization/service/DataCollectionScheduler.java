package com.example.pumpvisualization.service;

import com.example.pumpvisualization.config.DataConfig;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Service;

import javax.annotation.PreDestroy;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 数据采集调度服务
 * 负责定时采集设备数据并进行处理
 */
@Slf4j
@Service
public class DataCollectionScheduler implements ApplicationRunner {

    @Autowired
    private DeviceCommunicationService deviceCommunicationService;

    @Autowired
    private DataBufferService dataBufferService;

    @Autowired
    private TimeSeriesDataService timeSeriesDataService;

    @Autowired
    private AlarmService alarmService;

    @Autowired
    private DataConfig dataConfig;

    @Autowired
    private WebSocketService webSocketService;

    private ScheduledExecutorService dataCollectionExecutor;
    private ScheduledExecutorService maintenanceExecutor;
    private final AtomicBoolean running = new AtomicBoolean(false);

    @Override
    public void run(ApplicationArguments args) throws Exception {
        startDataCollection();
    }

    /**
     * 启动数据采集
     */
    public void startDataCollection() {
        if (running.get()) {
            log.warn("数据采集已经在运行中");
            return;
        }

        try {
            // 初始化线程池
            dataCollectionExecutor = Executors.newScheduledThreadPool(2);
            maintenanceExecutor = Executors.newScheduledThreadPool(1);

            // 启动设备连接
            if (!deviceCommunicationService.start()) {
                log.error("设备连接失败，无法启动数据采集");
                return;
            }

            // 设置数据回调
            deviceCommunicationService.setDataCallback(new DeviceDataCallback());

            // 启动数据采集任务
            startDataCollectionTask();

            // 启动维护任务
            startMaintenanceTasks();

            running.set(true);
            log.info("数据采集服务启动成功");

        } catch (Exception e) {
            log.error("启动数据采集服务失败", e);
            throw new RuntimeException("启动数据采集服务失败", e);
        }
    }

    /**
     * 停止数据采集
     */
    public void stopDataCollection() {
        running.set(false);

        // 停止设备连接
        if (deviceCommunicationService != null) {
            deviceCommunicationService.stop();
        }

        // 关闭线程池
        if (dataCollectionExecutor != null) {
            dataCollectionExecutor.shutdown();
            try {
                if (!dataCollectionExecutor.awaitTermination(10, TimeUnit.SECONDS)) {
                    dataCollectionExecutor.shutdownNow();
                }
            } catch (InterruptedException e) {
                dataCollectionExecutor.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }

        if (maintenanceExecutor != null) {
            maintenanceExecutor.shutdown();
            try {
                if (!maintenanceExecutor.awaitTermination(10, TimeUnit.SECONDS)) {
                    maintenanceExecutor.shutdownNow();
                }
            } catch (InterruptedException e) {
                maintenanceExecutor.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }

        log.info("数据采集服务已停止");
    }

    /**
     * 启动数据采集任务
     */
    private void startDataCollectionTask() {
        int collectInterval = dataConfig.getCollectInterval();
        
        dataCollectionExecutor.scheduleWithFixedDelay(() -> {
            if (!running.get()) {
                return;
            }

            try {
                // 采集泵组1数据
                collectPumpData("pump1");
                
                // 采集泵组2数据
                collectPumpData("pump2");
                
            } catch (Exception e) {
                log.error("数据采集任务执行失败", e);
            }
        }, 0, collectInterval, TimeUnit.MILLISECONDS);

        log.info("数据采集任务已启动，采集间隔: {}ms", collectInterval);
    }

    /**
     * 采集单个泵组数据
     */
    private void collectPumpData(String pumpId) {
        try {
            // 从设备读取数据
            RealtimeDataDTO data = deviceCommunicationService.readRealtimeData(pumpId);
            if (data != null) {
                // 处理采集到的数据
                processCollectedData(data);
            }
        } catch (Exception e) {
            log.error("采集泵组数据失败: pumpId={}", pumpId, e);
        }
    }

    /**
     * 处理采集到的数据
     */
    private void processCollectedData(RealtimeDataDTO data) {
        try {
            // 1. 添加到缓冲池
            dataBufferService.addData(data);

            // 2. 写入时序数据库
            timeSeriesDataService.writeRealtimeData(data);

            // 3. 检查告警
            alarmService.checkAlarms(data);

            // 4. 推送实时数据到前端
            webSocketService.pushRealtimeData(data);

            log.debug("数据处理完成: pumpId={}, timestamp={}",
                     data.getPumpId(), data.getTimestamp());

        } catch (Exception e) {
            log.error("处理采集数据失败", e);
        }
    }

    /**
     * 启动维护任务
     */
    private void startMaintenanceTasks() {
        // 数据清理任务 - 每小时执行一次
        maintenanceExecutor.scheduleWithFixedDelay(() -> {
            try {
                log.debug("开始执行数据清理任务");
                
                // 清理缓冲池过期数据
                dataBufferService.cleanupExpiredData();
                
                // 清理时序数据库过期数据
                timeSeriesDataService.deleteExpiredData(dataConfig.getRetentionDays());
                
                // 清理告警状态缓存
                alarmService.cleanupAlarmCache();
                
                log.debug("数据清理任务执行完成");
                
            } catch (Exception e) {
                log.error("数据清理任务执行失败", e);
            }
        }, 1, 1, TimeUnit.HOURS);

        // 数据聚合任务 - 根据配置的聚合间隔执行
        int aggregationInterval = dataConfig.getAggregationInterval();
        maintenanceExecutor.scheduleWithFixedDelay(() -> {
            try {
                log.debug("开始执行数据聚合任务");
                
                // 执行数据聚合逻辑
                performDataAggregation();
                
                log.debug("数据聚合任务执行完成");
                
            } catch (Exception e) {
                log.error("数据聚合任务执行失败", e);
            }
        }, aggregationInterval, aggregationInterval, TimeUnit.SECONDS);

        // 系统监控任务 - 每5分钟执行一次
        maintenanceExecutor.scheduleWithFixedDelay(() -> {
            try {
                performSystemMonitoring();
            } catch (Exception e) {
                log.error("系统监控任务执行失败", e);
            }
        }, 5, 5, TimeUnit.MINUTES);

        log.info("维护任务已启动");
    }

    /**
     * 执行数据聚合
     */
    private void performDataAggregation() {
        // TODO: 实现数据聚合逻辑
        // 1. 计算平均值、最大值、最小值等统计数据
        // 2. 生成趋势数据
        // 3. 存储聚合结果
        
        log.debug("数据聚合逻辑待实现");
    }

    /**
     * 执行系统监控
     */
    private void performSystemMonitoring() {
        try {
            // 检查设备连接状态
            boolean connected = deviceCommunicationService.isConnected();
            log.debug("设备连接状态: {}", connected ? "已连接" : "未连接");

            // 检查缓冲池状态
            DataBufferService.BufferStatistics bufferStats = dataBufferService.getStatistics();
            log.debug("缓冲池状态: 使用率={}%, 当前大小={}/{}", 
                     String.format("%.2f", bufferStats.getUsagePercentage()),
                     bufferStats.getCurrentSize(), bufferStats.getMaxSize());

            // 检查自动扩容
            if (bufferStats.getUsagePercentage() >= dataConfig.getAutoExpandThreshold()) {
                log.warn("缓冲池使用率过高: {}%, 建议扩容", 
                        String.format("%.2f", bufferStats.getUsagePercentage()));
            }

        } catch (Exception e) {
            log.error("系统监控执行失败", e);
        }
    }

    /**
     * 获取运行状态
     */
    public boolean isRunning() {
        return running.get();
    }

    /**
     * 设备数据回调实现
     */
    private class DeviceDataCallback implements DeviceCommunicationService.DataCallback {
        
        @Override
        public void onDataReceived(RealtimeDataDTO data) {
            // 异步处理数据，避免阻塞设备通信
            dataCollectionExecutor.submit(() -> processCollectedData(data));
        }

        @Override
        public void onConnectionChanged(boolean connected) {
            if (connected) {
                log.info("设备连接已建立");
            } else {
                log.warn("设备连接已断开");
            }

            // 推送设备连接状态到前端
            webSocketService.pushDeviceStatus("all", connected);
        }

        @Override
        public void onError(String error) {
            log.error("设备通信错误: {}", error);
        }
    }

    @PreDestroy
    public void cleanup() {
        stopDataCollection();
        log.info("数据采集调度服务已清理");
    }
}
