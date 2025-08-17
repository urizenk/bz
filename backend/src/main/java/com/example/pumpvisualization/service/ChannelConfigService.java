package com.example.pumpvisualization.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.pumpvisualization.entity.ChannelConfig;

import java.math.BigDecimal;
import java.util.List;

/**
 * 信道配置服务接口
 */
public interface ChannelConfigService extends IService<ChannelConfig> {
    
    /**
     * 根据泵组ID获取信道配置列表
     * @param pumpId 泵组ID
     * @return 信道配置列表
     */
    List<ChannelConfig> getChannelsByPumpId(Integer pumpId);
    
    /**
     * 根据泵组ID和信道ID获取信道配置
     * @param pumpId 泵组ID
     * @param channelId 信道ID
     * @return 信道配置
     */
    ChannelConfig getChannelById(Integer pumpId, Integer channelId);
    
    /**
     * 更新信道阈值
     * @param id 信道ID
     * @param warningThreshold 警告阈值
     * @param errorThreshold 错误阈值
     * @return 是否更新成功
     */
    boolean updateChannelThreshold(Integer id, BigDecimal warningThreshold, BigDecimal errorThreshold);
    
    /**
     * 启用或禁用信道
     * @param id 信道ID
     * @param enabled 是否启用
     * @return 是否更新成功
     */
    boolean updateChannelEnabled(Integer id, boolean enabled);
} 