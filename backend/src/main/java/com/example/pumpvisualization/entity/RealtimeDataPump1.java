package com.example.pumpvisualization.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 1号泵组实时数据实体类
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("realtime_data_pump1")
public class RealtimeDataPump1 extends RealtimeData {
    // 继承自RealtimeData
} 