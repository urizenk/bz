package com.example.pumpvisualization.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.pumpvisualization.entity.ChannelConfig;
import org.apache.ibatis.annotations.Mapper;

/**
 * 信道配置Mapper接口
 */
@Mapper
public interface ChannelConfigMapper extends BaseMapper<ChannelConfig> {
    // 继承BaseMapper，拥有基本的CRUD方法
} 