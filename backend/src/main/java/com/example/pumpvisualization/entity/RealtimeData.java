package com.example.pumpvisualization.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 实时数据实体类
 */
@Data
public class RealtimeData {
    
    /**
     * 数据ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /**
     * 泵组ID
     */
    private Integer pumpId;
    
    /**
     * 信道ID
     */
    private Integer channelId;
    
    /**
     * 数值
     */
    private BigDecimal value;
    
    /**
     * 状态: normal, warning, error
     */
    private String status;
    
    /**
     * 采集时间
     */
    private LocalDateTime collectTime;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
} 