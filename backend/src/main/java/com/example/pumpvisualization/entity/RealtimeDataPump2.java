package com.example.pumpvisualization.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 2号泵组实时数据实体类
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("realtime_data_pump2")
public class RealtimeDataPump2 extends RealtimeData {
    // 继承自RealtimeData
} 