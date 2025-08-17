package com.example.pumpvisualization.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.pumpvisualization.entity.PumpInfo;

import java.util.List;

/**
 * 泵组信息服务接口
 */
public interface PumpInfoService extends IService<PumpInfo> {
    
    /**
     * 获取所有泵组信息
     * @return 泵组信息列表
     */
    List<PumpInfo> getAllPumpInfo();
    
    /**
     * 根据ID获取泵组信息
     * @param id 泵组ID
     * @return 泵组信息
     */
    PumpInfo getPumpInfoById(Integer id);
    
    /**
     * 更新泵组状态
     * @param id 泵组ID
     * @param status 状态
     * @return 是否更新成功
     */
    boolean updatePumpStatus(Integer id, String status);
} 