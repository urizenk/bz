package com.example.pumpvisualization.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.pumpvisualization.entity.PumpInfo;
import org.apache.ibatis.annotations.Mapper;

/**
 * 泵组信息Mapper接口
 */
@Mapper
public interface PumpInfoMapper extends BaseMapper<PumpInfo> {
    // 继承BaseMapper，拥有基本的CRUD方法
} 