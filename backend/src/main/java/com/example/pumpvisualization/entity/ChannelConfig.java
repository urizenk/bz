package com.example.pumpvisualization.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 信道配置实体类
 */
@Data
@TableName("channel_config")
public class ChannelConfig {
    
    /**
     * 信道ID
     */
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    /**
     * 泵组ID
     */
    private Integer pumpId;
    
    /**
     * 信道名称
     */
    private String name;
    
    /**
     * 信道类型: temperature, vibration, pressure, etc
     */
    private String type;
    
    /**
     * 单位
     */
    private String unit;
    
    /**
     * 设备地址
     */
    private String address;
    
    /**
     * 寄存器地址
     */
    private Integer registerAddress;
    
    /**
     * 警告阈值
     */
    private BigDecimal warningThreshold;
    
    /**
     * 错误阈值
     */
    private BigDecimal errorThreshold;
    
    /**
     * 是否启用: 0禁用, 1启用
     */
    private Integer enabled;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
    
    /**
     * 是否删除: 0未删除, 1已删除
     */
    @TableLogic
    private Integer deleted;
} 