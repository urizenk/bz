# 泵组可视化网站数据库设计文档

## 1. 数据库概述

本系统采用MySQL 8.0作为数据库管理系统，主要存储泵组基本信息、信道配置、实时数据、历史数据、告警记录等内容。

## 2. 数据库表结构设计

### 2.1 泵组基本信息表(pump_info)

存储泵组的基本信息。

| 字段名                | 类型         | 允许空 | 默认值            | 主键 | 说明                         |
| --------------------- | ------------ | ------ | ----------------- | ---- | ---------------------------- |
| id                    | INT          | 否     | 自增              | 是   | 泵组ID                       |
| name                  | VARCHAR(50)  | 否     |                   |      | 泵组名称                     |
| model                 | VARCHAR(50)  | 是     |                   |      | 泵组型号                     |
| manufacturer          | VARCHAR(100) | 是     |                   |      | 制造商                       |
| install_date          | DATE         | 是     |                   |      | 安装日期                     |
| last_maintenance_date | DATE         | 是     |                   |      | 最近维护日期                 |
| status                | VARCHAR(20)  | 是     | normal            |      | 状态: normal, warning, error |
| create_time           | DATETIME     | 是     | CURRENT_TIMESTAMP |      | 创建时间                     |
| update_time           | DATETIME     | 是     | CURRENT_TIMESTAMP |      | 更新时间                     |
| deleted               | TINYINT      | 是     | 0                 |      | 是否删除: 0未删除, 1已删除   |

### 2.2 信道配置表(channel_config)

存储各泵组的信道配置信息。

| 字段名            | 类型           | 允许空 | 默认值            | 主键 | 说明                                            |
| ----------------- | -------------- | ------ | ----------------- | ---- | ----------------------------------------------- |
| id                | INT            | 否     | 自增              | 是   | 信道ID                                          |
| pump_id           | INT            | 否     |                   |      | 泵组ID                                          |
| name              | VARCHAR(50)    | 否     |                   |      | 信道名称                                        |
| type              | VARCHAR(20)    | 否     |                   |      | 信道类型: temperature, vibration, pressure, etc |
| unit              | VARCHAR(10)    | 是     |                   |      | 单位                                            |
| address           | VARCHAR(50)    | 是     |                   |      | 设备地址                                        |
| register_address  | INT            | 是     |                   |      | 寄存器地址                                      |
| warning_threshold | DECIMAL(10, 2) | 是     |                   |      | 警告阈值                                        |
| error_threshold   | DECIMAL(10, 2) | 是     |                   |      | 错误阈值                                        |
| enabled           | TINYINT        | 是     | 1                 |      | 是否启用: 0禁用, 1启用                          |
| create_time       | DATETIME       | 是     | CURRENT_TIMESTAMP |      | 创建时间                                        |
| update_time       | DATETIME       | 是     | CURRENT_TIMESTAMP |      | 更新时间                                        |
| deleted           | TINYINT        | 是     | 0                 |      | 是否删除: 0未删除, 1已删除                      |

**索引:**
- idx_pump_id: 泵组ID

### 2.3 实时数据表(1号泵组)(realtime_data_pump1)

存储1号泵组的实时数据。

| 字段名       | 类型           | 允许空 | 默认值            | 主键 | 说明                         |
| ------------ | -------------- | ------ | ----------------- | ---- | ---------------------------- |
| id           | BIGINT         | 否     | 自增              | 是   | 数据ID                       |
| pump_id      | INT            | 否     |                   |      | 泵组ID                       |
| channel_id   | INT            | 否     |                   |      | 信道ID                       |
| value        | DECIMAL(10, 2) | 否     |                   |      | 数值                         |
| status       | VARCHAR(20)    | 是     | normal            |      | 状态: normal, warning, error |
| collect_time | DATETIME(3)    | 否     |                   |      | 采集时间                     |
| create_time  | DATETIME       | 是     | CURRENT_TIMESTAMP |      | 创建时间                     |

**索引:**
- idx_pump_channel: 泵组ID, 信道ID
- idx_collect_time: 采集时间

### 2.4 实时数据表(2号泵组)(realtime_data_pump2)

存储2号泵组的实时数据。

| 字段名       | 类型           | 允许空 | 默认值            | 主键 | 说明                         |
| ------------ | -------------- | ------ | ----------------- | ---- | ---------------------------- |
| id           | BIGINT         | 否     | 自增              | 是   | 数据ID                       |
| pump_id      | INT            | 否     |                   |      | 泵组ID                       |
| channel_id   | INT            | 否     |                   |      | 信道ID                       |
| value        | DECIMAL(10, 2) | 否     |                   |      | 数值                         |
| status       | VARCHAR(20)    | 是     | normal            |      | 状态: normal, warning, error |
| collect_time | DATETIME(3)    | 否     |                   |      | 采集时间                     |
| create_time  | DATETIME       | 是     | CURRENT_TIMESTAMP |      | 创建时间                     |

**索引:**
- idx_pump_channel: 泵组ID, 信道ID
- idx_collect_time: 采集时间

### 2.5 历史数据表(history_data)

存储所有泵组的历史数据，按天分区。

| 字段名       | 类型           | 允许空 | 默认值            | 主键 | 说明                         |
| ------------ | -------------- | ------ | ----------------- | ---- | ---------------------------- |
| id           | BIGINT         | 否     | 自增              | 是   | 数据ID                       |
| pump_id      | INT            | 否     |                   |      | 泵组ID                       |
| channel_id   | INT            | 否     |                   |      | 信道ID                       |
| value        | DECIMAL(10, 2) | 否     |                   |      | 数值                         |
| status       | VARCHAR(20)    | 是     | normal            |      | 状态: normal, warning, error |
| collect_time | DATETIME(3)    | 否     |                   |      | 采集时间                     |
| create_time  | DATETIME       | 是     | CURRENT_TIMESTAMP |      | 创建时间                     |

**索引:**
- idx_pump_channel: 泵组ID, 信道ID
- idx_collect_time: 采集时间

**分区:**
按照采集时间按天分区

### 2.6 告警记录表(alarm_record)

存储告警记录。

| 字段名          | 类型           | 允许空 | 默认值            | 主键 | 说明                                      |
| --------------- | -------------- | ------ | ----------------- | ---- | ----------------------------------------- |
| id              | BIGINT         | 否     | 自增              | 是   | 告警ID                                    |
| pump_id         | INT            | 否     |                   |      | 泵组ID                                    |
| channel_id      | INT            | 否     |                   |      | 信道ID                                    |
| alarm_type      | VARCHAR(20)    | 否     |                   |      | 告警类型: warning, error                  |
| alarm_value     | DECIMAL(10, 2) | 否     |                   |      | 告警值                                    |
| threshold_value | DECIMAL(10, 2) | 否     |                   |      | 阈值                                      |
| message         | VARCHAR(200)   | 是     |                   |      | 告警消息                                  |
| status          | VARCHAR(20)    | 是     | unprocessed       |      | 处理状态: unprocessed, processed, ignored |
| alarm_time      | DATETIME(3)    | 否     |                   |      | 告警时间                                  |
| process_time    | DATETIME(3)    | 是     |                   |      | 处理时间                                  |
| process_user    | VARCHAR(50)    | 是     |                   |      | 处理人                                    |
| process_note    | VARCHAR(200)   | 是     |                   |      | 处理说明                                  |
| create_time     | DATETIME       | 是     | CURRENT_TIMESTAMP |      | 创建时间                                  |
| update_time     | DATETIME       | 是     | CURRENT_TIMESTAMP |      | 更新时间                                  |

**索引:**
- idx_pump_channel: 泵组ID, 信道ID
- idx_alarm_time: 告警时间
- idx_status: 处理状态

### 2.7 系统配置表(system_config)

存储系统配置信息。

| 字段名       | 类型         | 允许空 | 默认值            | 主键 | 说明     |
| ------------ | ------------ | ------ | ----------------- | ---- | -------- |
| id           | INT          | 否     | 自增              | 是   | 配置ID   |
| config_key   | VARCHAR(50)  | 否     |                   |      | 配置键   |
| config_value | TEXT         | 是     |                   |      | 配置值   |
| description  | VARCHAR(200) | 是     |                   |      | 描述     |
| create_time  | DATETIME     | 是     | CURRENT_TIMESTAMP |      | 创建时间 |
| update_time  | DATETIME     | 是     | CURRENT_TIMESTAMP |      | 更新时间 |

**索引:**
- uk_config_key: 配置键(唯一索引)

### 2.8 用户表(sys_user)

存储用户信息。

| 字段名          | 类型         | 允许空 | 默认值            | 主键 | 说明                          |
| --------------- | ------------ | ------ | ----------------- | ---- | ----------------------------- |
| id              | INT          | 否     | 自增              | 是   | 用户ID                        |
| username        | VARCHAR(50)  | 否     |                   |      | 用户名                        |
| password        | VARCHAR(100) | 否     |                   |      | 密码                          |
| name            | VARCHAR(50)  | 是     |                   |      | 姓名                          |
| role            | VARCHAR(20)  | 否     |                   |      | 角色: admin, operator, viewer |
| email           | VARCHAR(100) | 是     |                   |      | 邮箱                          |
| phone           | VARCHAR(20)  | 是     |                   |      | 手机号                        |
| status          | TINYINT      | 是     | 1                 |      | 状态: 0禁用, 1启用            |
| last_login_time | DATETIME     | 是     |                   |      | 最后登录时间                  |
| create_time     | DATETIME     | 是     | CURRENT_TIMESTAMP |      | 创建时间                      |
| update_time     | DATETIME     | 是     | CURRENT_TIMESTAMP |      | 更新时间                      |
| deleted         | TINYINT      | 是     | 0                 |      | 是否删除: 0未删除, 1已删除    |

**索引:**
- uk_username: 用户名(唯一索引)

## 3. 数据库关系图

```
+-------------+       +----------------+
| pump_info   |<----->| channel_config |
+-------------+       +----------------+
      ^                      ^
      |                      |
      v                      v
+------------------+   +-------------+
| realtime_data_* |   | alarm_record |
+------------------+   +-------------+
      |
      v
+-------------+
| history_data |
+-------------+
```

## 4. 数据库维护策略

### 4.1 数据归档策略

1. 实时数据表保留最近7天的数据
2. 历史数据表按照系统配置的数据保留天数保留数据(默认90天)
3. 告警记录表保留最近1年的数据

### 4.2 备份策略

1. 每天凌晨进行一次全量备份
2. 每小时进行一次增量备份
3. 备份文件保留最近30天

### 4.3 性能优化策略

1. 对于实时数据表，定期执行OPTIMIZE TABLE语句优化表结构
2. 对于历史数据表，使用分区表提高查询性能
3. 根据业务需求，适当调整索引
4. 定期分析慢查询日志，优化SQL语句 