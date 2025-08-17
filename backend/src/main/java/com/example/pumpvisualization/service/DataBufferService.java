package com.example.pumpvisualization.service;

import com.example.pumpvisualization.config.DataConfig;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/**
 * 数据缓冲池服务
 * 用于缓存实时数据，支持告警回溯和数据聚合
 */
@Slf4j
@Service
public class DataBufferService {

    @Autowired
    private DataConfig dataConfig;

    // 数据缓冲池 - 使用线程安全的队列
    private final ConcurrentLinkedQueue<RealtimeDataDTO> dataBuffer = new ConcurrentLinkedQueue<>();
    
    // 读写锁，保证数据一致性
    private final ReentrantReadWriteLock lock = new ReentrantReadWriteLock();
    
    // 缓冲池统计信息
    private volatile int currentSize = 0;
    private volatile LocalDateTime lastCleanupTime = LocalDateTime.now();

    @PostConstruct
    public void init() {
        log.info("数据缓冲池服务初始化完成，缓冲池大小: {}", dataConfig.getBufferSize());
    }

    /**
     * 添加数据到缓冲池
     * @param data 实时数据
     */
    public void addData(RealtimeDataDTO data) {
        lock.writeLock().lock();
        try {
            // 检查缓冲池是否已满
            if (currentSize >= dataConfig.getBufferSize()) {
                // 移除最旧的数据
                RealtimeDataDTO removed = dataBuffer.poll();
                if (removed != null) {
                    currentSize--;
                    log.debug("缓冲池已满，移除最旧数据: {}", removed.getTimestamp());
                }
            }

            // 添加新数据
            dataBuffer.offer(data);
            currentSize++;
            
            log.debug("添加数据到缓冲池: pumpId={}, timestamp={}, 当前大小: {}", 
                    data.getPumpId(), data.getTimestamp(), currentSize);

            // 检查是否需要自动扩容
            checkAutoExpansion();
            
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 获取最新的N条数据
     * @param count 数据条数
     * @return 数据列表
     */
    public List<RealtimeDataDTO> getLatestData(int count) {
        lock.readLock().lock();
        try {
            List<RealtimeDataDTO> result = new ArrayList<>();
            Iterator<RealtimeDataDTO> iterator = dataBuffer.iterator();
            
            // 跳过前面的数据，只取最新的count条
            int skipCount = Math.max(0, currentSize - count);
            for (int i = 0; i < skipCount && iterator.hasNext(); i++) {
                iterator.next();
            }
            
            // 收集最新的数据
            while (iterator.hasNext() && result.size() < count) {
                result.add(iterator.next());
            }
            
            return result;
        } finally {
            lock.readLock().unlock();
        }
    }

    /**
     * 获取指定时间范围内的数据
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 数据列表
     */
    public List<RealtimeDataDTO> getDataByTimeRange(LocalDateTime startTime, LocalDateTime endTime) {
        lock.readLock().lock();
        try {
            List<RealtimeDataDTO> result = new ArrayList<>();
            
            for (RealtimeDataDTO data : dataBuffer) {
                LocalDateTime timestamp = data.getTimestamp();
                if (timestamp.isAfter(startTime) && timestamp.isBefore(endTime)) {
                    result.add(data);
                }
            }
            
            return result;
        } finally {
            lock.readLock().unlock();
        }
    }

    /**
     * 获取告警回溯数据
     * @param alarmTime 告警时间
     * @return 回溯数据列表
     */
    public List<RealtimeDataDTO> getAlarmLookbackData(LocalDateTime alarmTime) {
        int lookbackCount = dataConfig.getAlarm().getLookbackCount();
        
        lock.readLock().lock();
        try {
            List<RealtimeDataDTO> result = new ArrayList<>();
            List<RealtimeDataDTO> allData = new ArrayList<>(dataBuffer);
            
            // 找到告警时间点之前的数据
            for (int i = allData.size() - 1; i >= 0; i--) {
                RealtimeDataDTO data = allData.get(i);
                if (data.getTimestamp().isBefore(alarmTime)) {
                    result.add(0, data); // 插入到列表开头，保持时间顺序
                    if (result.size() >= lookbackCount) {
                        break;
                    }
                }
            }
            
            log.info("获取告警回溯数据: 告警时间={}, 回溯数量={}", alarmTime, result.size());
            return result;
        } finally {
            lock.readLock().unlock();
        }
    }

    /**
     * 获取缓冲池统计信息
     * @return 统计信息
     */
    public BufferStatistics getStatistics() {
        lock.readLock().lock();
        try {
            BufferStatistics stats = new BufferStatistics();
            stats.setCurrentSize(currentSize);
            stats.setMaxSize(dataConfig.getBufferSize());
            stats.setUsagePercentage((double) currentSize / dataConfig.getBufferSize() * 100);
            stats.setLastCleanupTime(lastCleanupTime);
            
            if (!dataBuffer.isEmpty()) {
                RealtimeDataDTO oldest = dataBuffer.peek();
                RealtimeDataDTO newest = null;
                for (RealtimeDataDTO data : dataBuffer) {
                    newest = data; // 最后一个就是最新的
                }
                
                if (oldest != null) {
                    stats.setOldestDataTime(oldest.getTimestamp());
                }
                if (newest != null) {
                    stats.setNewestDataTime(newest.getTimestamp());
                }
            }
            
            return stats;
        } finally {
            lock.readLock().unlock();
        }
    }

    /**
     * 清理过期数据
     */
    public void cleanupExpiredData() {
        lock.writeLock().lock();
        try {
            LocalDateTime cutoffTime = LocalDateTime.now().minusDays(dataConfig.getRetentionDays());
            int removedCount = 0;
            
            Iterator<RealtimeDataDTO> iterator = dataBuffer.iterator();
            while (iterator.hasNext()) {
                RealtimeDataDTO data = iterator.next();
                if (data.getTimestamp().isBefore(cutoffTime)) {
                    iterator.remove();
                    currentSize--;
                    removedCount++;
                } else {
                    // 由于数据是按时间顺序添加的，后面的数据都不会过期
                    break;
                }
            }
            
            lastCleanupTime = LocalDateTime.now();
            
            if (removedCount > 0) {
                log.info("清理过期数据完成: 移除{}条数据, 当前缓冲池大小: {}", removedCount, currentSize);
            }
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 清空缓冲池
     */
    public void clear() {
        lock.writeLock().lock();
        try {
            dataBuffer.clear();
            currentSize = 0;
            log.info("缓冲池已清空");
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 检查自动扩容
     */
    private void checkAutoExpansion() {
        double usagePercentage = (double) currentSize / dataConfig.getBufferSize() * 100;
        
        if (usagePercentage >= dataConfig.getAutoExpandThreshold()) {
            log.warn("缓冲池使用率达到{}%，建议考虑扩容或增加数据清理频率", usagePercentage);
            // 这里可以触发告警或自动扩容逻辑
        }
    }

    /**
     * 缓冲池统计信息
     */
    public static class BufferStatistics {
        private int currentSize;
        private int maxSize;
        private double usagePercentage;
        private LocalDateTime oldestDataTime;
        private LocalDateTime newestDataTime;
        private LocalDateTime lastCleanupTime;

        // Getters and Setters
        public int getCurrentSize() { return currentSize; }
        public void setCurrentSize(int currentSize) { this.currentSize = currentSize; }
        
        public int getMaxSize() { return maxSize; }
        public void setMaxSize(int maxSize) { this.maxSize = maxSize; }
        
        public double getUsagePercentage() { return usagePercentage; }
        public void setUsagePercentage(double usagePercentage) { this.usagePercentage = usagePercentage; }
        
        public LocalDateTime getOldestDataTime() { return oldestDataTime; }
        public void setOldestDataTime(LocalDateTime oldestDataTime) { this.oldestDataTime = oldestDataTime; }
        
        public LocalDateTime getNewestDataTime() { return newestDataTime; }
        public void setNewestDataTime(LocalDateTime newestDataTime) { this.newestDataTime = newestDataTime; }
        
        public LocalDateTime getLastCleanupTime() { return lastCleanupTime; }
        public void setLastCleanupTime(LocalDateTime lastCleanupTime) { this.lastCleanupTime = lastCleanupTime; }
    }
}
