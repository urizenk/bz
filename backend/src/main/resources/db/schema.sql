-- 创建数据库
CREATE DATABASE IF NOT EXISTS pump_visualization DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE pump_visualization;

-- 泵组基本信息表
CREATE TABLE IF NOT EXISTS pump_info (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '泵组ID',
    name VARCHAR(50) NOT NULL COMMENT '泵组名称',
    model VARCHAR(50) COMMENT '泵组型号',
    manufacturer VARCHAR(100) COMMENT '制造商',
    install_date DATE COMMENT '安装日期',
    last_maintenance_date DATE COMMENT '最近维护日期',
    status VARCHAR(20) DEFAULT 'normal' COMMENT '状态: normal, warning, error',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0未删除, 1已删除'
) COMMENT='泵组基本信息表';

-- 信道配置表
CREATE TABLE IF NOT EXISTS channel_config (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '信道ID',
    pump_id INT NOT NULL COMMENT '泵组ID',
    name VARCHAR(50) NOT NULL COMMENT '信道名称',
    type VARCHAR(20) NOT NULL COMMENT '信道类型: temperature, vibration, pressure, etc',
    unit VARCHAR(10) COMMENT '单位',
    address VARCHAR(50) COMMENT '设备地址',
    register_address INT COMMENT '寄存器地址',
    warning_threshold DECIMAL(10, 2) COMMENT '警告阈值',
    error_threshold DECIMAL(10, 2) COMMENT '错误阈值',
    enabled TINYINT DEFAULT 1 COMMENT '是否启用: 0禁用, 1启用',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0未删除, 1已删除',
    INDEX idx_pump_id (pump_id)
) COMMENT='信道配置表';

-- 实时数据表(1号泵组)
CREATE TABLE IF NOT EXISTS realtime_data_pump1 (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '数据ID',
    pump_id INT NOT NULL COMMENT '泵组ID',
    channel_id INT NOT NULL COMMENT '信道ID',
    value DECIMAL(10, 2) NOT NULL COMMENT '数值',
    status VARCHAR(20) DEFAULT 'normal' COMMENT '状态: normal, warning, error',
    collect_time DATETIME(3) NOT NULL COMMENT '采集时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_pump_channel (pump_id, channel_id),
    INDEX idx_collect_time (collect_time)
) COMMENT='1号泵组实时数据表';

-- 实时数据表(2号泵组)
CREATE TABLE IF NOT EXISTS realtime_data_pump2 (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '数据ID',
    pump_id INT NOT NULL COMMENT '泵组ID',
    channel_id INT NOT NULL COMMENT '信道ID',
    value DECIMAL(10, 2) NOT NULL COMMENT '数值',
    status VARCHAR(20) DEFAULT 'normal' COMMENT '状态: normal, warning, error',
    collect_time DATETIME(3) NOT NULL COMMENT '采集时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_pump_channel (pump_id, channel_id),
    INDEX idx_collect_time (collect_time)
) COMMENT='2号泵组实时数据表';

-- 历史数据表(按天分区)
CREATE TABLE IF NOT EXISTS history_data (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '数据ID',
    pump_id INT NOT NULL COMMENT '泵组ID',
    channel_id INT NOT NULL COMMENT '信道ID',
    value DECIMAL(10, 2) NOT NULL COMMENT '数值',
    status VARCHAR(20) DEFAULT 'normal' COMMENT '状态: normal, warning, error',
    collect_time DATETIME(3) NOT NULL COMMENT '采集时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_pump_channel (pump_id, channel_id),
    INDEX idx_collect_time (collect_time)
) COMMENT='历史数据表'
PARTITION BY RANGE (TO_DAYS(collect_time)) (
    PARTITION p20230101 VALUES LESS THAN (TO_DAYS('2023-01-02')),
    PARTITION p20230102 VALUES LESS THAN (TO_DAYS('2023-01-03')),
    PARTITION p20230103 VALUES LESS THAN (TO_DAYS('2023-01-04')),
    PARTITION pmax VALUES LESS THAN MAXVALUE
);

-- 告警记录表
CREATE TABLE IF NOT EXISTS alarm_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '告警ID',
    pump_id INT NOT NULL COMMENT '泵组ID',
    channel_id INT NOT NULL COMMENT '信道ID',
    alarm_type VARCHAR(20) NOT NULL COMMENT '告警类型: warning, error',
    alarm_value DECIMAL(10, 2) NOT NULL COMMENT '告警值',
    threshold_value DECIMAL(10, 2) NOT NULL COMMENT '阈值',
    message VARCHAR(200) COMMENT '告警消息',
    status VARCHAR(20) DEFAULT 'unprocessed' COMMENT '处理状态: unprocessed, processed, ignored',
    alarm_time DATETIME(3) NOT NULL COMMENT '告警时间',
    process_time DATETIME(3) COMMENT '处理时间',
    process_user VARCHAR(50) COMMENT '处理人',
    process_note VARCHAR(200) COMMENT '处理说明',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_pump_channel (pump_id, channel_id),
    INDEX idx_alarm_time (alarm_time),
    INDEX idx_status (status)
) COMMENT='告警记录表';

-- 系统配置表
CREATE TABLE IF NOT EXISTS system_config (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '配置ID',
    config_key VARCHAR(50) NOT NULL COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    description VARCHAR(200) COMMENT '描述',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_config_key (config_key)
) COMMENT='系统配置表';

-- 用户表
CREATE TABLE IF NOT EXISTS sys_user (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
    username VARCHAR(50) NOT NULL COMMENT '用户名',
    password VARCHAR(100) NOT NULL COMMENT '密码',
    name VARCHAR(50) COMMENT '姓名',
    role VARCHAR(20) NOT NULL COMMENT '角色: admin, operator, viewer',
    email VARCHAR(100) COMMENT '邮箱',
    phone VARCHAR(20) COMMENT '手机号',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用, 1启用',
    last_login_time DATETIME COMMENT '最后登录时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted TINYINT DEFAULT 0 COMMENT '是否删除: 0未删除, 1已删除',
    UNIQUE KEY uk_username (username)
) COMMENT='用户表';

-- 初始化数据
INSERT INTO sys_user (username, password, name, role, email, phone)
VALUES ('admin', '$2a$10$7JB720yubVSZvUI0rEqK/.VqGOZTH.ulu33dHOiBE8ByOhJIrdAu2', '管理员', 'admin', 'admin@example.com', '13800138000');

INSERT INTO pump_info (name, model, manufacturer, install_date, last_maintenance_date)
VALUES 
('1号泵组', 'ZW-100-200', '某某泵业有限公司', '2022-05-15', '2023-06-20'),
('2号泵组', 'ZW-100-200', '某某泵业有限公司', '2022-05-15', '2023-05-10');

INSERT INTO channel_config (pump_id, name, type, unit, warning_threshold, error_threshold)
VALUES 
(1, '轴承温度', 'temperature', '°C', 60, 70),
(1, '振动位移', 'vibration', 'mm/s', 2.5, 3.5),
(1, '轴向位移', 'displacement', 'mm', 1.0, 1.5),
(1, '出口压力', 'pressure', 'MPa', 7.0, 8.0),
(1, '电机电流', 'current', 'A', 90, 100),
(1, '轴功率', 'power', 'kW', 100, 110),
(2, '轴承温度', 'temperature', '°C', 65, 75),
(2, '振动位移', 'vibration', 'mm/s', 2.8, 3.8),
(2, '轴向位移', 'displacement', 'mm', 1.2, 1.8),
(2, '出口压力', 'pressure', 'MPa', 7.0, 8.0),
(2, '电机电流', 'current', 'A', 90, 100),
(2, '轴功率', 'power', 'kW', 100, 110); 