package com.example.pumpvisualization.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.pumpvisualization.entity.ChannelConfig;
import com.example.pumpvisualization.mapper.ChannelConfigMapper;
import com.example.pumpvisualization.service.ChannelConfigService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

/**
 * 信道配置服务实现类
 */
@Service
public class ChannelConfigServiceImpl extends ServiceImpl<ChannelConfigMapper, ChannelConfig> implements ChannelConfigService {
    
    @Override
    public List<ChannelConfig> getChannelsByPumpId(Integer pumpId) {
        LambdaQueryWrapper<ChannelConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ChannelConfig::getPumpId, pumpId);
        wrapper.eq(ChannelConfig::getEnabled, 1);
        wrapper.orderByAsc(ChannelConfig::getId);
        return list(wrapper);
    }
    
    @Override
    public ChannelConfig getChannelById(Integer pumpId, Integer channelId) {
        LambdaQueryWrapper<ChannelConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ChannelConfig::getPumpId, pumpId);
        wrapper.eq(ChannelConfig::getId, channelId);
        return getOne(wrapper);
    }
    
    @Override
    public boolean updateChannelThreshold(Integer id, BigDecimal warningThreshold, BigDecimal errorThreshold) {
        ChannelConfig channelConfig = getById(id);
        if (channelConfig == null) {
            return false;
        }
        channelConfig.setWarningThreshold(warningThreshold);
        channelConfig.setErrorThreshold(errorThreshold);
        return updateById(channelConfig);
    }
    
    @Override
    public boolean updateChannelEnabled(Integer id, boolean enabled) {
        ChannelConfig channelConfig = getById(id);
        if (channelConfig == null) {
            return false;
        }
        channelConfig.setEnabled(enabled ? 1 : 0);
        return updateById(channelConfig);
    }
} 