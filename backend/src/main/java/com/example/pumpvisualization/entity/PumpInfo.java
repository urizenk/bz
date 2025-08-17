package com.example.pumpvisualization.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 泵组基本信息实体类
 */
@Data
@TableName("pump_info")
public class PumpInfo {
    
    /**
     * 泵组ID
     */
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    /**
     * 泵组名称
     */
    private String name;
    
    /**
     * 泵组型号
     */
    private String model;
    
    /**
     * 制造商
     */
    private String manufacturer;
    
    /**
     * 安装日期
     */
    private LocalDate installDate;
    
    /**
     * 最近维护日期
     */
    private LocalDate lastMaintenanceDate;
    
    /**
     * 状态: normal, warning, error
     */
    private String status;
    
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