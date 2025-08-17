package com.example.pumpvisualization.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.pumpvisualization.entity.PumpInfo;
import com.example.pumpvisualization.mapper.PumpInfoMapper;
import com.example.pumpvisualization.service.PumpInfoService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 泵组信息服务实现类
 */
@Service
public class PumpInfoServiceImpl extends ServiceImpl<PumpInfoMapper, PumpInfo> implements PumpInfoService {
    
    @Override
    public List<PumpInfo> getAllPumpInfo() {
        LambdaQueryWrapper<PumpInfo> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByAsc(PumpInfo::getId);
        return list(wrapper);
    }
    
    @Override
    public PumpInfo getPumpInfoById(Integer id) {
        return getById(id);
    }
    
    @Override
    public boolean updatePumpStatus(Integer id, String status) {
        PumpInfo pumpInfo = getById(id);
        if (pumpInfo == null) {
            return false;
        }
        pumpInfo.setStatus(status);
        return updateById(pumpInfo);
    }
} 