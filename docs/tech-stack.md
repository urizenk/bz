# 泵组可视化网站技术栈文档

## 1. 前端技术栈

### 1.1 核心框架与语言

- **React 18**: 用于构建用户界面的JavaScript库
- **TypeScript 5.2+**: JavaScript的超集，添加了静态类型定义
- **Vite**: 现代前端构建工具，提供更快的开发服务器和构建性能

### 1.2 UI组件库

- **Ant Design 5.x**: 企业级UI设计语言和React组件库
- **@ant-design/icons**: Ant Design官方图标库
- **ECharts 5.x**: 功能强大的交互式图表库
- **echarts-for-react**: ECharts的React封装组件

### 1.3 状态管理与路由

- **React Router 6.x**: React应用的声明式路由
- **React Hooks**: 使用React内置的状态管理钩子函数

### 1.4 网络请求

- **Axios**: 基于Promise的HTTP客户端
- **WebSocket**: 用于实时数据传输
- **EventSource**: 用于服务器发送事件(SSE)

### 1.5 工具库

- **Dayjs**: 轻量级的处理时间和日期的JavaScript库
- **Lodash**: 提供模块化、性能和额外功能的JavaScript实用工具库

### 1.6 开发工具

- **ESLint**: JavaScript和TypeScript代码检查工具
- **Sass/SCSS**: CSS预处理器
- **TypeScript**: 静态类型检查

### 1.7 构建与部署

- **Vite**: 现代前端构建工具
- **npm/yarn**: 包管理工具
- **Nginx**: Web服务器，用于部署静态资源

## 2. 后端技术栈

### 2.1 核心框架与语言

- **Java 17**: 编程语言
- **Spring Boot 3.x**: 简化Spring应用开发的框架
- **Spring MVC**: Web框架
- **Spring WebSocket**: WebSocket支持

### 2.2 数据访问

- **MySQL 8.0**: 关系型数据库
- **MyBatis Plus 3.5.x**: MyBatis的增强工具
- **Druid**: 数据库连接池
- **Redis**: 缓存和消息队列

### 2.3 安全框架

- **Spring Security**: 认证和授权框架
- **JWT**: JSON Web Token，用于无状态认证

### 2.4 通信协议

- **Modbus**: 工业自动化设备通信协议
- **TCP/IP**: 网络通信协议
- **WebSocket**: 全双工通信协议
- **SSE**: 服务器发送事件

### 2.5 工具库

- **Lombok**: 简化Java代码的库
- **Hutool**: Java工具类库
- **Fastjson2**: JSON处理库

### 2.6 监控与日志

- **Spring Boot Actuator**: 应用监控和管理
- **Logback**: 日志框架
- **Prometheus**: 监控系统和时间序列数据库
- **Grafana**: 可视化监控数据

### 2.7 构建与部署

- **Maven**: 项目管理和构建工具
- **Docker**: 容器化部署
- **Jenkins**: 持续集成/持续部署

## 3. 系统架构

### 3.1 前端架构

```
├── public/               # 静态资源
├── src/
│   ├── assets/           # 图片、字体等资源
│   ├── components/       # 可复用组件
│   │   ├── layouts/      # 布局组件
│   │   └── visualization/ # 可视化组件
│   ├── pages/            # 页面组件
│   ├── services/         # API服务
│   ├── utils/            # 工具函数
│   ├── App.tsx           # 应用入口组件
│   └── main.tsx          # 应用入口文件
├── package.json          # 项目依赖配置
└── vite.config.ts        # Vite配置
```

### 3.2 后端架构

```
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/example/pumpvisualization/
│   │   │       ├── common/       # 通用工具类
│   │   │       ├── config/       # 配置类
│   │   │       ├── controller/   # 控制器
│   │   │       ├── entity/       # 实体类
│   │   │       ├── mapper/       # MyBatis映射接口
│   │   │       ├── service/      # 服务接口和实现
│   │   │       │   └── impl/     # 服务实现类
│   │   │       ├── task/         # 定时任务
│   │   │       ├── util/         # 工具类
│   │   │       └── PumpVisualizationApplication.java # 应用入口
│   │   └── resources/
│   │       ├── mapper/           # MyBatis XML映射文件
│   │       ├── application.yml   # 应用配置
│   │       └── logback-spring.xml # 日志配置
│   └── test/                     # 测试代码
├── pom.xml                       # Maven配置
```

## 4. 数据流图

### 4.1 前端数据流

```
用户界面 → React组件 → API服务 → HTTP请求 → 后端API
                     ↑
                     ↓
                  状态管理
                     ↑
                     ↓
WebSocket/SSE ← 实时数据订阅 ← 后端推送服务
```

### 4.2 后端数据流

```
设备数据 → 数据采集服务 → 数据处理服务 → 数据存储服务 → 数据库
                           ↓
                        告警检测
                           ↓
                        告警服务
                           ↓
                        告警通知
                           ↓
                     WebSocket/SSE推送
                           ↓
                        前端展示
```

## 5. 关键技术实现

### 5.1 实时数据采集与推送

- 通过Modbus或TCP协议从设备采集数据
- 使用数据缓冲池进行数据暂存和处理
- 通过WebSocket或SSE向前端推送实时数据
- 前端使用ECharts进行实时数据可视化

### 5.2 告警机制

- 后端实时监控数据，与阈值比较
- 触发告警时，生成告警记录并存储
- 通过WebSocket向前端推送告警信息
- 前端展示告警信息，支持声音、弹窗等提醒方式

### 5.3 断连重试机制

- 心跳检测机制，定期检查设备连接状态
- 检测到断连时，启动重连机制
- 使用退避算法计算重试间隔时间
- 达到最大重试次数后，生成严重告警通知管理员

### 5.4 历史数据查询与展示

- 数据按时间分区存储，提高查询效率
- 支持按小时、天、月等时间粒度聚合数据
- 使用ECharts展示历史趋势图表
- 支持数据导出功能 