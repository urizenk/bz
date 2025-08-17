# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个泵组实时监控与数据可视化系统，通过设备数据采集、时序数据库存储和前端动态展示，为设备运维人员提供直观的设备状态监控界面。

## 常用开发命令

### 前端开发 (frontend/)
```bash
# 安装依赖
npm install

# 启动开发服务器 (端口: 3000)
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

### 后端开发 (backend/)
```bash
# 编译项目
mvn clean compile

# 运行测试
mvn test

# 打包应用
mvn clean package

# 启动应用 (开发环境)
mvn spring-boot:run

# 启动应用 (生产环境)
./scripts/start.sh start

# 查看应用状态
./scripts/start.sh status

# 查看实时日志
./scripts/start.sh logs

# 检查健康状态
./scripts/start.sh health
```

## 项目架构

### 技术栈
- **前端**: React 18 + TypeScript + Ant Design 5.x + ECharts 5.x + Vite
- **后端**: Spring Boot 3.x + Java 17 + MySQL 8.0 + MyBatis Plus + Redis
- **通信**: WebSocket/SSE + Modbus + TCP/IP
- **时序数据**: InfluxDB
- **监控**: Spring Boot Actuator + Prometheus

### 前端架构
```
frontend/src/
├── components/           # 可复用组件
│   ├── layouts/         # 布局组件 (MainLayout)
│   ├── visualization/   # 可视化组件 (图表、波形、频谱等)
│   └── charts/          # 图表组件
├── pages/               # 页面组件 (仪表板、告警页、配置页等)
├── services/            # API服务层
├── utils/               # 工具函数 (FFT变换等)
└── assets/              # 静态资源
```

### 后端架构
```
backend/src/main/java/com/example/pumpvisualization/
├── controller/          # REST API控制器
├── service/             # 业务逻辑层
│   └── impl/           # 服务实现 (Modbus/TCP通信等)
├── entity/              # 数据库实体类
├── mapper/              # MyBatis映射接口
├── config/              # 配置类 (数据库、WebSocket、设备等)
├── netty/               # 高吞吐量网络通信
├── common/              # 通用工具类
└── dto/                 # 数据传输对象
```

## 核心功能模块

### 数据采集与通信
- **设备连接**: 支持Modbus和TCP协议连接设备
- **数据缓冲**: 使用`DataBufferService`进行数据缓存和批处理
- **实时推送**: 通过WebSocket向前端推送实时数据

### 数据可视化
- **实时监控**: 泵组运行状态、关键参数实时展示
- **波形分析**: 各信道波形、频谱分析 (`SpectrumChart`, `WaveformChart`)
- **轴心轨迹**: 轴心运动轨迹监测 (`OrbitChart`, `AxisTrajectory`)
- **历史数据**: 历史趋势分析 (`HistorySpeedChart`, `HistoryWaveformChart`)

### 告警管理
- **阈值监控**: 配置振动、温度、压力等告警阈值
- **实时告警**: 异常数据自动触发告警通知
- **告警记录**: 告警历史记录管理

## 重要配置

### 数据库配置
- **MySQL**: 端口3306，数据库名`pump_visualization`
- **Redis**: 端口6379，用于数据缓存
- **InfluxDB**: 端口8086，存储时序数据

### 设备连接配置 (application.yml)
```yaml
pump:
  device:
    type: modbus  # modbus 或 tcp
    modbus:
      host: 192.168.1.100
      port: 502
      timeout: 5000
      retry-count: 3
    tcp:
      host: 192.168.1.100
      port: 8888
      timeout: 5000
```

### 服务端口
- **后端API**: http://localhost:8080/api
- **前端开发服务器**: http://localhost:3000
- **健康检查**: http://localhost:8080/api/actuator/health

## 开发规范

### 代码风格要求
1. **遵循原型图样式**: 严格按照提供的原型图进行UI开发
2. **中文文档**: 所有文档和注释使用中文
3. **组件复用**: 优先使用已有组件，保持设计一致性
4. **TypeScript**: 前端代码必须使用TypeScript并添加完整类型定义

### 文件命名规范
- **React组件**: PascalCase (如 `PumpRealTimeMonitor.tsx`)
- **样式文件**: 与组件同名 (如 `PumpRealTimeMonitor.scss`)
- **Java类**: PascalCase (如 `RealtimeDataController.java`)
- **配置文件**: kebab-case (如 `application.yml`)

### 数据处理重点
- **实时性**: 数据采集间隔1秒，确保实时性
- **缓冲机制**: 数据缓冲池大小1000条，防止数据丢失
- **告警阈值**: 振动高警5.0/预警3.0，温度高警80°C/预警70°C
- **数据保留**: 历史数据保留90天

### 通信协议
- **WebSocket**: 用于实时数据推送和告警通知
- **Modbus TCP**: 设备数据采集的主要协议
- **HTTP API**: RESTful风格的数据查询和配置接口