package com.example.pumpvisualization.service;

import com.example.pumpvisualization.entity.RealtimeData;

import java.util.List;
import java.util.Map;

/**
 * 数据采集服务接口
 */
public interface DataCollectService {
    
    /**
     * 启动数据采集
     */
    void startCollect();
    
    /**
     * 停止数据采集
     */
    void stopCollect();
    
    /**
     * 获取数据采集状态
     * @return 是否正在采集
     */
    boolean isCollecting();
    
    /**
     * 手动采集数据
     * @param pumpId 泵组ID
     * @return 采集的数据
     */
    List<RealtimeData> collectData(Integer pumpId);
    
    /**
     * 获取设备连接状态
     * @return 连接状态
     */
    Map<String, Object> getDeviceStatus();
} 