package com.example.pumpvisualization.controller;

import com.example.pumpvisualization.common.Result;
import com.example.pumpvisualization.service.DataBufferService;
import com.example.pumpvisualization.service.DataCollectionScheduler;
import com.example.pumpvisualization.service.DeviceCommunicationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 系统监控控制器
 * 提供系统状态监控和管理接口
 */
@Slf4j
@RestController
@RequestMapping("/system")
@CrossOrigin(origins = "*")
public class SystemController {

    @Autowired
    private DataCollectionScheduler dataCollectionScheduler;

    @Autowired
    private DeviceCommunicationService deviceCommunicationService;

    @Autowired
    private DataBufferService dataBufferService;

    /**
     * 获取系统状态
     * @return 系统状态信息
     */
    @GetMapping("/status")
    public Result<Map<String, Object>> getSystemStatus() {
        try {
            Map<String, Object> status = new HashMap<>();
            
            // 数据采集状态
            status.put("dataCollectionRunning", dataCollectionScheduler.isRunning());
            
            // 设备连接状态
            status.put("deviceConnected", deviceCommunicationService.isConnected());
            status.put("deviceStatus", deviceCommunicationService.getConnectionStatus());
            
            // 缓冲池状态
            DataBufferService.BufferStatistics bufferStats = dataBufferService.getStatistics();
            status.put("bufferStatistics", bufferStats);
            
            // 系统运行时间
            status.put("systemUptime", getSystemUptime());
            
            // JVM信息
            status.put("jvmInfo", getJvmInfo());
            
            return Result.success(status);
        } catch (Exception e) {
            log.error("获取系统状态失败", e);
            return Result.error("获取系统状态失败: " + e.getMessage());
        }
    }

    /**
     * 启动数据采集
     * @return 启动结果
     */
    @PostMapping("/collection/start")
    public Result<String> startDataCollection() {
        try {
            dataCollectionScheduler.startDataCollection();
            return Result.success("数据采集启动成功");
        } catch (Exception e) {
            log.error("启动数据采集失败", e);
            return Result.error("启动数据采集失败: " + e.getMessage());
        }
    }

    /**
     * 停止数据采集
     * @return 停止结果
     */
    @PostMapping("/collection/stop")
    public Result<String> stopDataCollection() {
        try {
            dataCollectionScheduler.stopDataCollection();
            return Result.success("数据采集停止成功");
        } catch (Exception e) {
            log.error("停止数据采集失败", e);
            return Result.error("停止数据采集失败: " + e.getMessage());
        }
    }

    /**
     * 重启数据采集
     * @return 重启结果
     */
    @PostMapping("/collection/restart")
    public Result<String> restartDataCollection() {
        try {
            dataCollectionScheduler.stopDataCollection();
            Thread.sleep(2000); // 等待2秒
            dataCollectionScheduler.startDataCollection();
            return Result.success("数据采集重启成功");
        } catch (Exception e) {
            log.error("重启数据采集失败", e);
            return Result.error("重启数据采集失败: " + e.getMessage());
        }
    }

    /**
     * 获取系统健康检查
     * @return 健康检查结果
     */
    @GetMapping("/health")
    public Result<Map<String, Object>> getHealthCheck() {
        try {
            Map<String, Object> health = new HashMap<>();
            
            // 检查各个组件状态
            boolean dataCollectionHealthy = dataCollectionScheduler.isRunning();
            boolean deviceHealthy = deviceCommunicationService.isConnected();
            
            DataBufferService.BufferStatistics bufferStats = dataBufferService.getStatistics();
            boolean bufferHealthy = bufferStats.getUsagePercentage() < 90; // 使用率小于90%认为健康
            
            // 整体健康状态
            boolean overallHealthy = dataCollectionHealthy && deviceHealthy && bufferHealthy;
            
            health.put("status", overallHealthy ? "UP" : "DOWN");
            health.put("dataCollection", dataCollectionHealthy ? "UP" : "DOWN");
            health.put("device", deviceHealthy ? "UP" : "DOWN");
            health.put("buffer", bufferHealthy ? "UP" : "DOWN");
            
            // 详细信息
            Map<String, Object> details = new HashMap<>();
            details.put("bufferUsage", String.format("%.2f%%", bufferStats.getUsagePercentage()));
            details.put("bufferSize", bufferStats.getCurrentSize() + "/" + bufferStats.getMaxSize());
            health.put("details", details);
            
            return Result.success(health);
        } catch (Exception e) {
            log.error("获取健康检查失败", e);
            return Result.error("获取健康检查失败: " + e.getMessage());
        }
    }

    /**
     * 获取系统指标
     * @return 系统指标
     */
    @GetMapping("/metrics")
    public Result<Map<String, Object>> getSystemMetrics() {
        try {
            Map<String, Object> metrics = new HashMap<>();
            
            // JVM指标
            Runtime runtime = Runtime.getRuntime();
            long totalMemory = runtime.totalMemory();
            long freeMemory = runtime.freeMemory();
            long usedMemory = totalMemory - freeMemory;
            long maxMemory = runtime.maxMemory();
            
            Map<String, Object> jvmMetrics = new HashMap<>();
            jvmMetrics.put("totalMemory", totalMemory);
            jvmMetrics.put("freeMemory", freeMemory);
            jvmMetrics.put("usedMemory", usedMemory);
            jvmMetrics.put("maxMemory", maxMemory);
            jvmMetrics.put("memoryUsagePercentage", (double) usedMemory / maxMemory * 100);
            
            metrics.put("jvm", jvmMetrics);
            
            // 缓冲池指标
            DataBufferService.BufferStatistics bufferStats = dataBufferService.getStatistics();
            metrics.put("buffer", bufferStats);
            
            // 系统指标
            Map<String, Object> systemMetrics = new HashMap<>();
            systemMetrics.put("availableProcessors", runtime.availableProcessors());
            systemMetrics.put("systemUptime", getSystemUptime());
            
            metrics.put("system", systemMetrics);
            
            return Result.success(metrics);
        } catch (Exception e) {
            log.error("获取系统指标失败", e);
            return Result.error("获取系统指标失败: " + e.getMessage());
        }
    }

    /**
     * 执行垃圾回收
     * @return 执行结果
     */
    @PostMapping("/gc")
    public Result<Map<String, Object>> performGarbageCollection() {
        try {
            Runtime runtime = Runtime.getRuntime();
            
            // 记录GC前的内存状态
            long beforeTotal = runtime.totalMemory();
            long beforeFree = runtime.freeMemory();
            long beforeUsed = beforeTotal - beforeFree;
            
            // 执行GC
            System.gc();
            
            // 等待一下让GC完成
            Thread.sleep(1000);
            
            // 记录GC后的内存状态
            long afterTotal = runtime.totalMemory();
            long afterFree = runtime.freeMemory();
            long afterUsed = afterTotal - afterFree;
            
            Map<String, Object> result = new HashMap<>();
            result.put("beforeUsed", beforeUsed);
            result.put("afterUsed", afterUsed);
            result.put("freed", beforeUsed - afterUsed);
            result.put("message", "垃圾回收执行完成");
            
            return Result.success(result);
        } catch (Exception e) {
            log.error("执行垃圾回收失败", e);
            return Result.error("执行垃圾回收失败: " + e.getMessage());
        }
    }

    /**
     * 获取系统运行时间
     */
    private long getSystemUptime() {
        return System.currentTimeMillis() - getStartTime();
    }

    /**
     * 获取系统启动时间（简化实现）
     */
    private long getStartTime() {
        // 这里可以在应用启动时记录启动时间
        // 简化实现，返回当前时间减去JVM运行时间
        return System.currentTimeMillis() - 
               java.lang.management.ManagementFactory.getRuntimeMXBean().getUptime();
    }

    /**
     * 获取JVM信息
     */
    private Map<String, Object> getJvmInfo() {
        Map<String, Object> jvmInfo = new HashMap<>();
        
        jvmInfo.put("javaVersion", System.getProperty("java.version"));
        jvmInfo.put("javaVendor", System.getProperty("java.vendor"));
        jvmInfo.put("jvmName", System.getProperty("java.vm.name"));
        jvmInfo.put("jvmVersion", System.getProperty("java.vm.version"));
        jvmInfo.put("osName", System.getProperty("os.name"));
        jvmInfo.put("osVersion", System.getProperty("os.version"));
        jvmInfo.put("osArch", System.getProperty("os.arch"));
        
        return jvmInfo;
    }
}
