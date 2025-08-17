package com.example.pumpvisualization.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 告警记录实体类
 */
@Data
@TableName("alarm_record")
public class AlarmRecord {
    
    /**
     * 告警ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /**
     * 泵组ID
     */
    private String pumpId;

    /**
     * 告警类型: VIBRATION_HIGH, VIBRATION_WARNING, TEMPERATURE_HIGH, etc.
     */
    private String alarmType;

    /**
     * 告警级别: HIGH, WARNING, INFO
     */
    private String alarmLevel;

    /**
     * 告警描述
     */
    private String description;

    /**
     * 当前值
     */
    private Double currentValue;

    /**
     * 阈值
     */
    private Double thresholdValue;

    /**
     * 告警状态: ACTIVE, ACKNOWLEDGED, CLEARED
     */
    private String status;

    /**
     * 告警时间
     */
    private LocalDateTime alarmTime;

    /**
     * 确认时间
     */
    private LocalDateTime ackTime;

    /**
     * 确认操作人
     */
    private String ackOperator;

    /**
     * 清除时间
     */
    private LocalDateTime clearTime;

    /**
     * 清除操作人
     */
    private String clearOperator;

    /**
     * 备注
     */
    private String remark;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
} 