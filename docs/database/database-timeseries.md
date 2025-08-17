# 泵组可视化网站时序数据库设计文档

## 1. 数据库概述

本系统采用时序数据库作为数据存储方案，专为处理泵组的时间序列数据优化。时序数据库能够高效存储和查询带时间戳的数据，非常适合泵组监控场景中的高频数据采集和分析需求。

**推荐使用的时序数据库**：InfluxDB 2.x 或 TimescaleDB

## 2. 数据模型设计

### 2.1 核心概念

时序数据库的核心概念与关系型数据库有所不同：
- **测量(Measurement)**：类似于关系型数据库的表
- **标签(Tag)**：用于数据过滤的索引字段，如泵组ID、信道ID
- **字段(Field)**：存储实际测量值，如温度、压力
- **时间戳(Timestamp)**：数据采集时间

### 2.2 数据结构设计

#### 2.2.1 泵组基本信息(非时序数据)

可以存储在关系型数据库中或时序数据库的非时序表/桶中：

| 字段名                | 类型         | 说明                         |
| --------------------- | ------------ | ---------------------------- |
| id                    | INT          | 泵组ID(主键)                 |
| name                  | VARCHAR(50)  | 泵组名称                     |
| model                 | VARCHAR(50)  | 泵组型号                     |
| manufacturer          | VARCHAR(100) | 制造商                       |
| install_date          | DATE         | 安装日期                     |
| last_maintenance_date | DATE         | 最近维护日期                 |
| status                | VARCHAR(20)  | 状态: normal, warning, error |
| create_time           | DATETIME     | 创建时间                     |
| update_time           | DATETIME     | 更新时间                     |
| deleted               | TINYINT      | 是否删除: 0未删除, 1已删除   |

#### 2.2.2 信道配置(非时序数据)

| 字段名            | 类型           | 说明                                            |
| ----------------- | -------------- | ----------------------------------------------- |
| id                | INT            | 信道ID(主键)                                    |
| pump_id           | INT            | 泵组ID                                          |
| name              | VARCHAR(50)    | 信道名称                                        |
| type              | VARCHAR(20)    | 信道类型: temperature, vibration, pressure, etc |
| unit              | VARCHAR(10)    | 单位                                            |
| address           | VARCHAR(50)    | 设备地址                                        |
| register_address  | INT            | 寄存器地址                                      |
| warning_threshold | DECIMAL(10, 2) | 警告阈值                                        |
| error_threshold   | DECIMAL(10, 2) | 错误阈值                                        |
| enabled           | TINYINT        | 是否启用: 0禁用, 1启用                          |
| create_time       | DATETIME       | 创建时间                                        |
| update_time       | DATETIME       | 更新时间                                        |
| deleted           | TINYINT        | 是否删除: 0未删除, 1已删除                      |

#### 2.2.3 泵组数据(时序数据)

**Measurement名称**: `pump_data`

| 元素类型 | 名称         | 类型           | 说明                         |
| -------- | ------------ | -------------- | ---------------------------- |
| 标签     | pump_id      | INT            | 泵组ID                       |
| 标签     | channel_id   | INT            | 信道ID                       |
| 字段     | value        | DECIMAL(10, 2) | 测量数值                     |
| 字段     | status       | VARCHAR(20)    | 状态: normal, warning, error |
| 时间戳   | time         | TIMESTAMP      | 采集时间                     |

#### 2.2.4 告警记录(时序数据)

**Measurement名称**: `alarm_record`

| 元素类型 | 名称          | 类型           | 说明                                      |
| -------- | ------------ | -------------- | ----------------------------------------- |
| 标签     | pump_id      | INT            | 泵组ID                                    |
| 标签     | channel_id   | INT            | 信道ID                                    |
| 字段     | alarm_type   | VARCHAR(20)    | 告警类型: warning, error                  |
| 字段     | alarm_value  | DECIMAL(10, 2) | 告警值                                    |
| 字段     | threshold    | DECIMAL(10, 2) | 阈值                                      |
| 字段     | message      | VARCHAR(200)   | 告警消息                                  |
| 字段     | status       | VARCHAR(20)    | 处理状态: unprocessed, processed, ignored |
| 字段     | process_time | DATETIME       | 处理时间                                  |
| 字段     | process_user | VARCHAR(50)    | 处理人                                    |
| 字段     | process_note | VARCHAR(200)   | 处理说明                                  |
| 时间戳   | time         | TIMESTAMP      | 告警时间                                  |

#### 2.2.5 系统配置和用户表

系统配置表(`system_config`)和用户表(`sys_user`)可以保留原设计，存储在关系型数据库中。

## 3. 数据保留策略

时序数据库通常提供自动数据保留策略配置：

1. **泵组数据(`pump_data`)**: 保留最近1年数据
2. **告警记录(`alarm_record`)**: 保留最近3年数据

## 4. 数据查询优化

1. **使用标签进行过滤**: 时序数据库对标签查询进行了优化，查询时尽量使用`pump_id`和`channel_id`等标签进行过滤
2. **时间范围限制**: 总是指定时间范围以减少查询的数据量
3. **降采样查询**: 对于大范围时间查询，使用降采样函数(如`mean()`, `max()`, `min()`)减少返回数据量

## 5. 与应用程序集成

1. **数据写入**: 使用时序数据库提供的SDK或API进行数据写入
2. **数据查询**: 使用时序数据库的查询语言(如InfluxQL、Flux或SQL)进行数据查询
3. **实时监控**: 利用时序数据库的连续查询功能实现实时监控和告警

## 6. 备份与恢复

配置定期备份策略，具体取决于所选的时序数据库产品：
- InfluxDB: 使用`influx backup`命令
- TimescaleDB: 使用PostgreSQL的备份工具

## 7. 迁移建议

从MySQL迁移到时序数据库的步骤：
1. 保留非时序数据在MySQL中或迁移到其他关系型数据库
2. 创建时序数据库架构
3. 开发数据导入脚本，将历史数据导入时序数据库
4. 修改应用程序以使用新的时序数据库接口