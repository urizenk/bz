-- 创建告警记录表
CREATE TABLE IF NOT EXISTS alarm_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '告警ID',
    pump_id VARCHAR(50) NOT NULL COMMENT '泵组ID',
    alarm_type VARCHAR(50) NOT NULL COMMENT '告警类型',
    alarm_level VARCHAR(20) NOT NULL COMMENT '告警级别',
    description VARCHAR(500) NOT NULL COMMENT '告警描述',
    current_value DOUBLE COMMENT '当前值',
    threshold_value DOUBLE COMMENT '阈值',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '告警状态',
    alarm_time DATETIME NOT NULL COMMENT '告警时间',
    ack_time DATETIME COMMENT '确认时间',
    ack_operator VARCHAR(50) COMMENT '确认操作人',
    clear_time DATETIME COMMENT '清除时间',
    clear_operator VARCHAR(50) COMMENT '清除操作人',
    remark VARCHAR(500) COMMENT '备注',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_pump_id (pump_id),
    INDEX idx_alarm_type (alarm_type),
    INDEX idx_alarm_level (alarm_level),
    INDEX idx_status (status),
    INDEX idx_alarm_time (alarm_time),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警记录表';

-- 插入示例数据
INSERT INTO alarm_record (pump_id, alarm_type, alarm_level, description, current_value, threshold_value, status, alarm_time) VALUES
('pump1', 'VIBRATION_WARNING', 'WARNING', '电机X下支承点振动预警', 3.2, 3.0, 'ACTIVE', NOW() - INTERVAL 1 HOUR),
('pump1', 'TEMPERATURE_HIGH', 'HIGH', '温度高报', 85.5, 80.0, 'ACKNOWLEDGED', NOW() - INTERVAL 2 HOUR),
('pump2', 'PRESSURE_WARNING', 'WARNING', '泵出口压力脉动预警', 1.3, 1.2, 'CLEARED', NOW() - INTERVAL 3 HOUR);
